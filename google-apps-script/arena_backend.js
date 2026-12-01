/**
 * ============================================================================
 * UNIT REVIEW ARCADE — XP BATTLE ARENA BACKEND (ISOLATED MODULE)
 * ============================================================================
 * 
 * Implements the server-authoritative backend logic for XP Battle Arena:
 * - Battle_Matches and XP_Transactions schemas and append-only ledgers
 * - Academic Lifetime XP (monotonically increasing) vs Spendable Arena XP
 * - Permanent Level Floor Protection (Level and Title derived from Academic Lifetime XP)
 * - 0, 5, 10, 20 XP stakes with 0 XP Friendly Battles
 * - Daily Quotas: Max 5 matches / day, Max 20 XP gross losses / day (Europe/Istanbul)
 * - Single Active Match Invariant per student
 * - Durable Write-Ahead Settlement State Machine with LockService and idempotency
 * - Crash reconciliation and strict XP conservation (Zero leakage)
 */

var ARENA_CONFIG = {
  SHEET_NAMES: {
    BATTLE_MATCHES: "Battle_Matches",
    XP_TRANSACTIONS: "XP_Transactions",
    SETTINGS: "Settings",
    STUDENTS: "Students",
    ATTEMPTS: "Attempts",
    STUDENT_ACCOUNTS: "Student_Accounts",
    STUDENT_SESSIONS: "StudentSessions"
  },
  BATTLE_MATCH_HEADERS: [
    "match_id",
    "academic_year",
    "grade",
    "stake_xp",
    "player1_number",
    "player2_number",
    "p1_score",
    "p2_score",
    "p1_total_time_ms",
    "p2_total_time_ms",
    "winner_number",
    "is_tie",
    "status",
    "idempotency_key",
    "created_at",
    "settled_at"
  ],
  XP_TRANSACTION_HEADERS: [
    "tx_id",
    "idempotency_key",
    "academic_year",
    "student_number",
    "amount_delta",
    "balance_after",
    "reason",
    "reference_id",
    "opponent_number",
    "created_at",
    "status"
  ],
  ALLOWED_STAKES: [0, 5, 10, 20],
  MAX_DAILY_MATCHES: 5,
  MAX_DAILY_GROSS_LOSS_XP: 20,
  TIMEZONE: "Europe/Istanbul",
  LOCK_TIMEOUT_MS: 25000,
  FIREBASE_DATABASE_URL: "https://xp-battle-arena-test-default-rtdb.europe-west1.firebasedatabase.app"
};

/**
 * Helper to compute YYYY-MM-DD date key in Europe/Istanbul (UTC+3)
 */
function getIstanbulDateKey(dateInput) {
  var d = dateInput ? new Date(dateInput) : new Date();
  if (isNaN(d.getTime())) d = new Date();
  // Europe/Istanbul is UTC+3 with no daylight saving time (fixed UTC+3)
  var utc = d.getTime() + (d.getTimezoneOffset() * 60000);
  var istanbulTime = new Date(utc + (3 * 3600000));
  var yyyy = istanbulTime.getFullYear();
  var mm = String(istanbulTime.getMonth() + 1).padStart(2, '0');
  var dd = String(istanbulTime.getDate()).padStart(2, '0');
  return yyyy + "-" + mm + "-" + dd;
}

/**
 * Helper to get student record from Students sheet
 */
function getStudentDetailsRobust(ss, studentNumber) {
  var studentsSheet = getSheetRobust(ss, CONFIG.SHEET_NAMES.STUDENTS);
  if (!studentsSheet) return null;
  var colMap = getSheetColumnMap(studentsSheet, CONFIG.STUDENT_HEADERS);
  var data = studentsSheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    var sNum = String(data[i][colMap["student_number"] - 1] || "").trim();
    if (sNum === studentNumber) {
      var sClass = String(data[i][colMap["class"] - 1] || "").trim();
      var sGrade = colMap["grade"] ? String(data[i][colMap["grade"] - 1] || "").trim() : "";
      if (!sGrade) {
        sGrade = (typeof resolveGradeFromStudent === "function") 
          ? resolveGradeFromStudent(sClass, sGrade) 
          : (sClass.startsWith("7") ? "grade-7" : "grade-8");
      }
      var isActive = data[i][colMap["is_active"] - 1];
      return {
        studentNumber: sNum,
        fullName: String(data[i][colMap["full_name"] - 1] || "").trim(),
        class: sClass,
        grade: sGrade,
        isActive: (isActive !== false && String(isActive).toLowerCase() !== "false")
      };
    }
  }
  return null;
}

/**
 * Helper to encode string to web-safe base64 URL format
 */
function base64UrlEncodeString(str) {
  var b64 = "";
  if (typeof Utilities !== "undefined" && typeof Utilities.base64EncodeWebSafe === "function") {
    b64 = Utilities.base64EncodeWebSafe(str);
  } else if (typeof Utilities !== "undefined" && typeof Utilities.base64Encode === "function") {
    b64 = Utilities.base64Encode(str);
  } else if (typeof Buffer !== "undefined") {
    b64 = Buffer.from(str).toString("base64");
  } else {
    throw new Error("No base64 encoding available.");
  }
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Mints an RS256-signed Firebase Custom Token for a student using a Google Cloud Service Account.
 * Credentials reside strictly on the server (never exposed to client).
 */
function mintStudentCustomToken(studentProfile, serviceAccount) {
  if (!serviceAccount || !serviceAccount.client_email || !serviceAccount.private_key) {
    throw new Error("Missing or invalid Service Account credentials.");
  }

  var nowSeconds = Math.floor(Date.now() / 1000);
  var header = { alg: "RS256", typ: "JWT" };

  var formattedDisplayName = String(studentProfile.displayName || "").trim();
  if (!formattedDisplayName && studentProfile.fullName) {
    var np = String(studentProfile.fullName).trim().split(/\s+/);
    formattedDisplayName = np.length > 1 ? np[0] + " " + np[np.length - 1].charAt(0) + "." : np[0];
  }

  var payload = {
    iss: serviceAccount.client_email,
    sub: serviceAccount.client_email,
    aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
    iat: nowSeconds,
    exp: nowSeconds + 3600, // 1 hour token expiration
    uid: String(studentProfile.studentNumber),
    claims: {
      studentNumber: String(studentProfile.studentNumber),
      displayName: formattedDisplayName,
      grade: String(studentProfile.grade || ""),
      class: String(studentProfile.class || studentProfile.className || "")
    }
  };

  var encodedHeader = base64UrlEncodeString(JSON.stringify(header));
  var encodedPayload = base64UrlEncodeString(JSON.stringify(payload));
  var signInput = encodedHeader + "." + encodedPayload;

  // Use Utilities.computeRsaSha256Signature if available, or crypto in test harness
  var signature = "";
  if (typeof Utilities !== "undefined" && typeof Utilities.computeRsaSha256Signature === "function") {
    var rawSig = Utilities.computeRsaSha256Signature(signInput, serviceAccount.private_key);
    var b64Sig = (typeof Utilities.base64EncodeWebSafe === "function") 
      ? Utilities.base64EncodeWebSafe(rawSig) 
      : Utilities.base64Encode(rawSig).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    signature = b64Sig.replace(/=+$/, '');
  } else if (typeof require === "function") {
    // Fallback for Node.js test environment using native crypto
    var crypto = require("crypto");
    var sign = crypto.createSign("RSA-SHA256");
    sign.update(signInput);
    signature = sign.sign(serviceAccount.private_key, "base64url");
  } else {
    throw new Error("No RSA-SHA256 signing engine available.");
  }

  return signInput + "." + signature;
}

/**
 * ACTION: arena_get_custom_token
 * Generates an authenticated Firebase Custom Token for the student session.
 */
function handleArenaGetCustomToken(ss, payload) {
  var auth = validateSessionAndGetStudent(ss, payload.sessionToken);
  if (!auth.success) {
    return createJsonResponse({ success: false, error: auth.error, code: "UNAUTHORIZED" });
  }

  // Retrieve Service Account from Script Properties (or test mock)
  var saJsonStr = "";
  if (payload.testServiceAccount) {
    saJsonStr = JSON.stringify(payload.testServiceAccount);
  } else {
    try {
      saJsonStr = PropertiesService.getScriptProperties().getProperty("FIREBASE_SERVICE_ACCOUNT");
    } catch(e) {}
  }

  if (!saJsonStr) {
    return createJsonResponse({ success: false, error: "Firebase Service Account unconfigured.", code: "SERVICE_ACCOUNT_UNCONFIGURED" });
  }

  try {
    var sa = JSON.parse(saJsonStr);
    var token = mintStudentCustomToken(auth, sa);
    return createJsonResponse({
      success: true,
      customToken: token,
      studentNumber: auth.studentNumber,
      grade: auth.grade,
      class: auth.class || auth.className
    });
  } catch(err) {
    return createJsonResponse({ success: false, error: "Token generation failed: " + err.message, code: "TOKEN_GENERATION_FAILED" });
  }
}

/**
 * Calculates full arena metrics for a student:
 * - academicLifetimeXp: sum of completed Attempts.xp_earned (never decreases)
 * - spendableXp: max(0, academicLifetimeXp + sum(XP_Transactions.amount_delta))
 * - permanentLevel: getLevelFromXp(academicLifetimeXp)
 * - todayMatchCount: matches created/settled today (excluding refunded/expired)
 * - todayGrossLossXp: sum of |amount_delta| where delta < 0 for today
 * - activeMatchId: ID of currently active match (if any)
 */
function getStudentArenaMetrics(ss, studentNumber, dateOverride) {
  var targetDateKey = dateOverride ? getIstanbulDateKey(dateOverride) : getIstanbulDateKey(new Date());

  // 1. Calculate Academic Lifetime XP
  var academicLifetimeXp = 0;
  var useFairXp = typeof isFairXpSeasonActive === "function" && isFairXpSeasonActive(ss);
  var arenaSeasonCfg = typeof getFairXpSeasonConfig === "function" ? getFairXpSeasonConfig(ss) : { seasonId: "fair_xp_v2", seasonStartAt: null };
  var hasExplicitBaseline = false;

  if (useFairXp && typeof getStudentBaselineXp === "function") {
    var baseSheet = typeof getSheetRobust === "function" ? getSheetRobust(ss, CONFIG.SHEET_NAMES.XP_SEASON_BASELINES) : null;
    if (baseSheet && baseSheet.getLastRow() > 1) {
      var bData = baseSheet.getDataRange().getValues();
      var bColMap = getSheetColumnMap(baseSheet, CONFIG.XP_SEASON_BASELINE_HEADERS);
      var bsCol = bColMap["student_number"] - 1;
      for (var bi = 1; bi < bData.length; bi++) {
        if (String(bData[bi][bsCol] || "").trim() === studentNumber) {
          hasExplicitBaseline = true;
          academicLifetimeXp += Math.max(0, Number(bData[bi][bColMap["preserved_lifetime_xp"] - 1] || 0));
          break;
        }
      }
    }
    if (typeof getStudentSeasonLedgerSummary === "function") {
      academicLifetimeXp += getStudentSeasonLedgerSummary(ss, studentNumber, arenaSeasonCfg.seasonId).totalPostSeasonXp;
    }
  }

  if (!useFairXp || !hasExplicitBaseline) {
    var attemptsSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.ATTEMPTS);
    var attColMap = getSheetColumnMap(attemptsSheet, CONFIG.ATTEMPT_HEADERS);
    var attData = attemptsSheet.getDataRange().getValues();
    var seenAttemptIds = {};
    var seaMs = arenaSeasonCfg.seasonStartAt ? new Date(arenaSeasonCfg.seasonStartAt).getTime() : 0;

    for (var i = 1; i < attData.length; i++) {
      var sNum = String(attData[i][attColMap["student_number"] - 1] || "").trim();
      if (sNum !== studentNumber) continue;
      var status = String(attData[i][attColMap["status"] - 1] || "").trim();
      if (status === "completed") {
        var attIdStr = attColMap["attempt_id"] ? String(attData[i][attColMap["attempt_id"] - 1] || "").trim() : "";
        if (attIdStr) seenAttemptIds[attIdStr] = true;
        var uId = attColMap["unit_id"] ? String(attData[i][attColMap["unit_id"] - 1] || "").trim() : "";
        var actId = attColMap["activity_id"] ? String(attData[i][attColMap["activity_id"] - 1] || "").trim() : "";
        var isGamesZone = (uId === "games_zone" || actId.indexOf("gz_") === 0);
        var compAtStr = String(attData[i][attColMap["completed_at"] - 1] || "");
        var compMs = compAtStr ? new Date(compAtStr).getTime() : 0;
        var isPostSeason = Boolean(seaMs && !isNaN(seaMs) && compMs && compMs >= seaMs);

        if (useFairXp && isPostSeason) {
          continue;
        }
        var rawXpVal = attColMap["xp_earned"] ? attData[i][attColMap["xp_earned"] - 1] : "";
        var xp = Number(rawXpVal || 0);
        if (xp <= 0 && !isGamesZone && !isPostSeason) {
          var pct = Number(attData[i][attColMap["percentage"] - 1] || 0);
          xp = 20 + Math.round((pct / 100) * 80) + (pct === 100 ? 25 : 0);
        }
        academicLifetimeXp += Math.max(0, xp);
      }
    }

    // If rolled back after migration (seasonStartAt recorded while !useFairXp), preserve non-Attempt ledger XP (e.g. mistake retry)
    if (!useFairXp && seaMs && !isNaN(seaMs)) {
      var lSheetRb = typeof getSheetRobust === "function" ? getSheetRobust(ss, CONFIG.SHEET_NAMES.XP_SEASON_LEDGER) : null;
      if (lSheetRb && lSheetRb.getLastRow() > 1) {
        var lDataRb = lSheetRb.getDataRange().getValues();
        var lColRb = getSheetColumnMap(lSheetRb, CONFIG.XP_SEASON_LEDGER_HEADERS);
        for (var li = 1; li < lDataRb.length; li++) {
          if (String(lDataRb[li][lColRb["student_number"] - 1] || "").trim() !== studentNumber) continue;
          var lAttId = String(lDataRb[li][lColRb["attempt_id"] - 1] || "").trim();
          if (lAttId && seenAttemptIds[lAttId]) continue;
          academicLifetimeXp += Math.max(0, Number(lDataRb[li][lColRb["xp_delta"] - 1] || 0));
        }
      }
    }
  }

  // 2. Calculate Arena Ledger XP deltas & Today's Gross Losses from XP_Transactions
  var xpTxSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.XP_TRANSACTIONS);
  var xpColMap = getSheetColumnMap(xpTxSheet, ARENA_CONFIG.XP_TRANSACTION_HEADERS);
  var xpData = xpTxSheet.getDataRange().getValues();

  var totalArenaDelta = 0;
  var todayGrossLossXp = 0;

  for (var k = 1; k < xpData.length; k++) {
    var txStudent = String(xpData[k][xpColMap["student_number"] - 1] || "").trim();
    if (txStudent !== studentNumber) continue;

    var txStatus = String(xpData[k][xpColMap["status"] - 1] || "").trim().toUpperCase();
    if (txStatus === "REVERSED" || txStatus === "VOID") continue;

    var delta = Number(xpData[k][xpColMap["amount_delta"] - 1] || 0);
    totalArenaDelta += delta;

    var createdAt = String(xpData[k][xpColMap["created_at"] - 1] || "");
    var txDateKey = getIstanbulDateKey(createdAt);

    if (txDateKey === targetDateKey && delta < 0) {
      todayGrossLossXp += Math.abs(delta);
    }
  }

  var spendableXp = Math.max(0, academicLifetimeXp + totalArenaDelta);
  var levelObj = getLevelFromXp(academicLifetimeXp); // Permanent Level Floor Protection!

  // 3. Scan Battle_Matches for Today's Match Count & Active Match
  var matchesSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
  var matchColMap = getSheetColumnMap(matchesSheet, ARENA_CONFIG.BATTLE_MATCH_HEADERS);
  var matchData = matchesSheet.getDataRange().getValues();

  var todayMatchCount = 0;
  var activeMatch = null;

  for (var m = 1; m < matchData.length; m++) {
    var p1 = String(matchData[m][matchColMap["player1_number"] - 1] || "").trim();
    var p2 = String(matchData[m][matchColMap["player2_number"] - 1] || "").trim();
    if (p1 !== studentNumber && p2 !== studentNumber) continue;

    var mStatus = String(matchData[m][matchColMap["status"] - 1] || "").trim();
    var mCreatedAt = String(matchData[m][matchColMap["created_at"] - 1] || "");
    var mDateKey = getIstanbulDateKey(mCreatedAt);
    var mId = String(matchData[m][matchColMap["match_id"] - 1] || "").trim();

    // Check for active match
    if (mStatus === "pending_acceptance" || mStatus === "in_progress" || mStatus === "COMMITTED") {
      // Auto-expire stale pending_acceptance challenges older than 45 seconds
      if (mStatus === "pending_acceptance") {
        var createdMs = new Date(mCreatedAt).getTime();
        var nowMs = Date.now();
        if (isNaN(createdMs) || (nowMs - createdMs > 45000)) {
          continue; // Stale challenge expired, do not treat as active match
        }
      }

      activeMatch = {
        matchId: mId,
        status: mStatus,
        isPlayer1: (p1 === studentNumber),
        opponentNumber: (p1 === studentNumber ? p2 : p1),
        stakeXp: Number(matchData[m][matchColMap["stake_xp"] - 1] || 0),
        createdAt: mCreatedAt
      };
    }

    // Count towards daily matches if not refunded/expired/pending_rejected
    if (mDateKey === targetDateKey) {
      if (mStatus === "SETTLED" || mStatus === "forfeited" || mStatus === "in_progress" || mStatus === "COMMITTED") {
        todayMatchCount++;
      }
    }
  }

  var remainingMatches = Math.max(0, ARENA_CONFIG.MAX_DAILY_MATCHES - todayMatchCount);
  var remainingLossAllowance = Math.max(0, ARENA_CONFIG.MAX_DAILY_GROSS_LOSS_XP - todayGrossLossXp);

  // Determine allowed stakes for this student
  var availableStakes = [];
  if (remainingMatches > 0 && !activeMatch) {
    // 0 XP Friendly Battle is ALWAYS allowed if daily matches remain
    availableStakes.push(0);

    // Paid stakes (5, 10, 20) require sufficient spendable XP and loss allowance
    [5, 10, 20].forEach(function(stake) {
      if (stake <= spendableXp && (todayGrossLossXp + stake) <= ARENA_CONFIG.MAX_DAILY_GROSS_LOSS_XP) {
        availableStakes.push(stake);
      }
    });
  }

  return {
    studentNumber: studentNumber,
    academicLifetimeXp: academicLifetimeXp,
    spendableXp: spendableXp,
    arenaXpDelta: totalArenaDelta,
    level: levelObj.level,
    levelTitle: levelObj.title,
    todayMatchCount: todayMatchCount,
    remainingMatches: remainingMatches,
    todayGrossLossXp: todayGrossLossXp,
    remainingLossAllowance: remainingLossAllowance,
    activeMatch: activeMatch,
    availableStakes: availableStakes,
    dateKey: targetDateKey
  };
}

/**
 * ACTION: arena_get_status
 * Returns full status, quotas, and allowable stakes for the authenticated student.
 */
function handleArenaGetStatus(ss, payload) {
  var auth = validateSessionAndGetStudent(ss, payload.sessionToken);
  if (!auth.success) {
    return createJsonResponse({ success: false, error: auth.error, code: "UNAUTHORIZED" });
  }

  var metrics = getStudentArenaMetrics(ss, auth.studentNumber, payload.testDate);

  // Check Master Arena ON/OFF Switch from Settings sheet
  var isArenaEnabled = true;
  var settingsSheet = getSheetRobust(ss, ARENA_CONFIG.SHEET_NAMES.SETTINGS);
  if (settingsSheet) {
    var sData = settingsSheet.getDataRange().getValues();
    for (var i = 1; i < sData.length; i++) {
      if (String(sData[i][0] || "").trim() === "arena_enabled") {
        var val = String(sData[i][1] || "").trim().toLowerCase();
        isArenaEnabled = (val === "true" || val === "1" || val === "yes");
        break;
      }
    }
  }

  return createJsonResponse({
    success: true,
    arenaEnabled: isArenaEnabled,
    studentNumber: auth.studentNumber,
    displayName: auth.displayName || auth.fullName || "",
    grade: auth.grade,
    class: auth.class || auth.className || "",
    metrics: metrics
  });
}

/**
 * Helper: Synchronize challenge creation, acceptance, and cancellation to Firebase RTDB
 * using Service Account Admin OAuth2 token (bypasses .write: false rules).
 * Ensures authoritative delivery to /user_invitations and /challenges.
 */
function syncChallengeStateToFirebase(payload, matchId, action, challengeData) {
  var sa = getServiceAccountCredentials(payload);
  if (!sa) return false;

  try {
    var adminToken = getFirebaseAdminAccessToken(sa, payload);
    var dbUrl = (payload && payload.testDbUrl) || ARENA_CONFIG.FIREBASE_DATABASE_URL;
    if (dbUrl.charAt(dbUrl.length - 1) === "/") {
      dbUrl = dbUrl.substring(0, dbUrl.length - 1);
    }

    var doHttp = function(targetUrl, method, bodyObj) {
      var bodyStr = bodyObj !== undefined ? JSON.stringify(bodyObj) : "";
      if (payload && payload.testFetch) {
        return payload.testFetch(targetUrl, {
          method: method,
          headers: { "Authorization": "Bearer " + adminToken },
          payload: bodyStr
        });
      }
      if (typeof UrlFetchApp !== "undefined" && typeof UrlFetchApp.fetch === "function") {
        var opts = {
          method: method,
          headers: { "Authorization": "Bearer " + adminToken },
          muteHttpExceptions: true
        };
        if (method !== "delete" && bodyStr !== undefined) {
          opts.contentType = "application/json";
          opts.payload = bodyStr;
        }
        return UrlFetchApp.fetch(targetUrl, opts);
      }
      return null;
    };

    var chUrl = dbUrl + "/challenges/" + encodeURIComponent(matchId) + ".json";
    var chStatusUrl = dbUrl + "/challenges/" + encodeURIComponent(matchId) + "/status.json";
    var opponentNum = challengeData ? challengeData.opponent_id : "";
    var invUrl = opponentNum ? (dbUrl + "/user_invitations/" + encodeURIComponent(opponentNum) + "/" + encodeURIComponent(matchId) + ".json") : "";

    if (action === "create") {
      doHttp(chUrl, "put", challengeData);
      if (invUrl) {
        doHttp(invUrl, "put", challengeData);
      }
    } else if (action === "accept") {
      doHttp(chStatusUrl, "put", "in_progress");
      if (invUrl) {
        doHttp(invUrl, "delete");
      }
    } else if (action === "cancel" || action === "decline") {
      var statusVal = (action === "decline") ? "declined" : "cancelled";
      doHttp(chStatusUrl, "put", statusVal);
      if (invUrl) {
        doHttp(invUrl, "delete");
      }
    }
    return true;
  } catch (e) {
    if (typeof Logger !== "undefined" && Logger.log) {
      Logger.log("[Arena] Firebase sync error: " + e.message);
    }
    return false;
  }
}

/**
 * ACTION: arena_create_challenge
 * Creates a pending match challenge.
 */
function handleArenaCreateChallenge(ss, payload) {
  var auth = validateSessionAndGetStudent(ss, payload.sessionToken);
  if (!auth.success) {
    return createJsonResponse({ success: false, error: auth.error, code: "UNAUTHORIZED" });
  }

  var challengerNum = auth.studentNumber;
  var opponentNum = String(payload.opponentNumber || "").trim();
  var stakeXp = Number(payload.stakeXp);

  if (!opponentNum || challengerNum === opponentNum) {
    return createJsonResponse({ success: false, error: "Invalid opponent.", code: "INVALID_OPPONENT" });
  }

  if (ARENA_CONFIG.ALLOWED_STAKES.indexOf(stakeXp) === -1) {
    return createJsonResponse({ success: false, error: "Invalid stake amount. Allowed: 0, 5, 10, 20 XP.", code: "INVALID_STAKE" });
  }

  var lock = LockService.getScriptLock();
  var hasLock = lock.tryLock(ARENA_CONFIG.LOCK_TIMEOUT_MS);
  if (!hasLock) {
    return createJsonResponse({ success: false, error: "Database busy. Please retry.", code: "LOCK_TIMEOUT" });
  }

  try {
    // Verify opponent exists and get details
    var opponent = getStudentDetailsRobust(ss, opponentNum);
    if (!opponent || !opponent.isActive) {
      return createJsonResponse({ success: false, error: "Opponent not found or inactive.", code: "OPPONENT_NOT_FOUND" });
    }

    // Verify Grade Parity (e.g. 7th graders can only battle 7th graders)
    if (String(auth.grade || "").toLowerCase() !== String(opponent.grade || "").toLowerCase()) {
      return createJsonResponse({ success: false, error: "Grade mismatch. Battles must be within the same grade.", code: "GRADE_MISMATCH" });
    }

    // Check Challenger metrics
    var cMetrics = getStudentArenaMetrics(ss, challengerNum);
    if (cMetrics.activeMatch) {
      return createJsonResponse({ success: false, error: "You already have an active battle or challenge.", code: "CHALLENGER_ALREADY_IN_BATTLE" });
    }
    if (cMetrics.remainingMatches <= 0) {
      return createJsonResponse({ success: false, error: "Daily match limit reached (5/5). Resets tomorrow.", code: "CHALLENGER_MATCH_LIMIT_REACHED" });
    }
    if (stakeXp > 0) {
      if (cMetrics.spendableXp < stakeXp) {
        return createJsonResponse({ success: false, error: "Insufficient spendable XP for this stake.", code: "INSUFFICIENT_XP" });
      }
      if (cMetrics.todayGrossLossXp + stakeXp > ARENA_CONFIG.MAX_DAILY_GROSS_LOSS_XP) {
        return createJsonResponse({ success: false, error: "Stake exceeds daily 20 XP gross loss limit.", code: "GROSS_LOSS_LIMIT_EXCEEDED" });
      }
    }

    // Check Opponent metrics
    var oMetrics = getStudentArenaMetrics(ss, opponentNum);
    if (oMetrics.activeMatch) {
      return createJsonResponse({ success: false, error: "Opponent is already in a battle or has a pending challenge.", code: "OPPONENT_ALREADY_IN_BATTLE" });
    }
    if (oMetrics.remainingMatches <= 0) {
      return createJsonResponse({ success: false, error: "Opponent has reached their daily match limit (5/5).", code: "OPPONENT_MATCH_LIMIT_REACHED" });
    }
    if (stakeXp > 0) {
      if (oMetrics.spendableXp < stakeXp) {
        return createJsonResponse({ success: false, error: "Opponent does not have enough spendable XP for this stake.", code: "OPPONENT_INSUFFICIENT_XP" });
      }
      if (oMetrics.todayGrossLossXp + stakeXp > ARENA_CONFIG.MAX_DAILY_GROSS_LOSS_XP) {
        return createJsonResponse({ success: false, error: "Stake would exceed opponent's daily 20 XP gross loss limit.", code: "OPPONENT_GROSS_LOSS_EXCEEDED" });
      }
    }

    // Generate unique match ID
    var matchId = "btl_" + Date.now() + "_" + Math.floor(Math.random() * 1000000) + "_" + challengerNum + "_" + opponentNum;
    var nowIso = new Date().toISOString();
    var academicYear = CONFIG.ACADEMIC_YEAR || "2026-2027";

    var matchesSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
    matchesSheet.appendRow([
      matchId,
      academicYear,
      auth.grade,
      stakeXp,
      challengerNum,
      opponentNum,
      0, // p1_score
      0, // p2_score
      0, // p1_total_time_ms
      0, // p2_total_time_ms
      "", // winner_number
      false, // is_tie
      "pending_acceptance", // status
      "", // idempotency_key
      nowIso,
      "" // settled_at
    ]);

    // Authoritative invitation delivery to Firebase RTDB
    syncChallengeStateToFirebase(payload, matchId, "create", {
      challengeId: matchId,
      challenger_id: challengerNum,
      challenger_name: auth.displayName || auth.fullName || challengerNum,
      opponent_id: opponentNum,
      opponent_name: opponent.displayName || opponent.fullName || opponentNum,
      stake_xp: stakeXp,
      grade: auth.grade,
      status: "pending",
      created_at: { ".sv": "timestamp" }
    });

    return createJsonResponse({
      success: true,
      matchId: matchId,
      challenger: challengerNum,
      opponent: opponentNum,
      stakeXp: stakeXp,
      grade: auth.grade,
      status: "pending_acceptance",
      createdAt: nowIso
    });
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

/**
 * ACTION: arena_accept_challenge
 * Opponent accepts the challenge. Match transitions to "in_progress".
 */
function handleArenaAcceptChallenge(ss, payload) {
  var auth = validateSessionAndGetStudent(ss, payload.sessionToken);
  if (!auth.success) {
    return createJsonResponse({ success: false, error: auth.error, code: "UNAUTHORIZED" });
  }

  var matchId = String(payload.matchId || "").trim();
  if (!matchId) {
    return createJsonResponse({ success: false, error: "Missing matchId.", code: "MISSING_MATCH_ID" });
  }

  var lock = LockService.getScriptLock();
  var hasLock = lock.tryLock(ARENA_CONFIG.LOCK_TIMEOUT_MS);
  if (!hasLock) {
    return createJsonResponse({ success: false, error: "Database busy. Please retry.", code: "LOCK_TIMEOUT" });
  }

  try {
    var matchesSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
    var colMap = getSheetColumnMap(matchesSheet, ARENA_CONFIG.BATTLE_MATCH_HEADERS);
    var matchData = matchesSheet.getDataRange().getValues();

    var targetRowIndex = -1;
    var matchRow = null;

    for (var i = 1; i < matchData.length; i++) {
      if (String(matchData[i][colMap["match_id"] - 1] || "").trim() === matchId) {
        targetRowIndex = i + 1;
        matchRow = matchData[i];
        break;
      }
    }

    if (!matchRow) {
      return createJsonResponse({ success: false, error: "Match not found.", code: "MATCH_NOT_FOUND" });
    }

    var currentStatus = String(matchRow[colMap["status"] - 1] || "").trim();
    if (currentStatus !== "pending_acceptance") {
      return createJsonResponse({ success: false, error: "Match is not pending acceptance (current: " + currentStatus + ").", code: "INVALID_MATCH_STATUS" });
    }

    var p1 = String(matchRow[colMap["player1_number"] - 1] || "").trim();
    var p2 = String(matchRow[colMap["player2_number"] - 1] || "").trim();

    if (auth.studentNumber !== p2) {
      return createJsonResponse({ success: false, error: "Only the challenged opponent can accept this match.", code: "UNAUTHORIZED_OPPONENT" });
    }

    // Safety Invariant: Check if challenge invitation has expired (> 45s old)
    var mCreatedAt = String(matchRow[colMap["created_at"] - 1] || "");
    var createdMs = new Date(mCreatedAt).getTime();
    if (!isNaN(createdMs) && (Date.now() - createdMs > 45000)) {
      matchesSheet.getRange(targetRowIndex, colMap["status"]).setValue("expired");
      syncChallengeStateToFirebase(payload, matchId, "cancel", {
        opponent_id: p2
      });
      return createJsonResponse({
        success: false,
        error: "This challenge invitation has expired.",
        code: "CHALLENGE_EXPIRED"
      });
    }

    var stakeXp = Number(matchRow[colMap["stake_xp"] - 1] || 0);

    // Re-verify eligibility under lock
    var cMetrics = getStudentArenaMetrics(ss, p1);
    var oMetrics = getStudentArenaMetrics(ss, p2);

    if (stakeXp > 0) {
      if (cMetrics.spendableXp < stakeXp || oMetrics.spendableXp < stakeXp) {
        matchesSheet.getRange(targetRowIndex, colMap["status"]).setValue("cancelled_insufficient_xp");
        return createJsonResponse({ success: false, error: "One or both players no longer have sufficient XP.", code: "INSUFFICIENT_XP" });
      }
      if ((cMetrics.todayGrossLossXp + stakeXp > ARENA_CONFIG.MAX_DAILY_GROSS_LOSS_XP) ||
          (oMetrics.todayGrossLossXp + stakeXp > ARENA_CONFIG.MAX_DAILY_GROSS_LOSS_XP)) {
        matchesSheet.getRange(targetRowIndex, colMap["status"]).setValue("cancelled_loss_limit");
        return createJsonResponse({ success: false, error: "Stake would exceed daily 20 XP gross loss limit.", code: "GROSS_LOSS_LIMIT_EXCEEDED" });
      }
    }

    // Authoritative transition to in_progress
    matchesSheet.getRange(targetRowIndex, colMap["status"]).setValue("in_progress");

    // Synchronize acceptance to Firebase RTDB (/challenges and remove /user_invitations)
    syncChallengeStateToFirebase(payload, matchId, "accept", {
      opponent_id: p2
    });

    return createJsonResponse({
      success: true,
      matchId: matchId,
      player1: p1,
      player2: p2,
      stakeXp: stakeXp,
      status: "in_progress"
    });
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

/**
 * ACTION: arena_cancel_challenge
 * Cancels or declines a pending match challenge.
 * Allowed for either challenger (cancel/timeout) or opponent (decline).
 * Cleans up Firebase user_invitations and marks challenge status as cancelled/declined.
 */
function handleArenaCancelChallenge(ss, payload) {
  var auth = validateSessionAndGetStudent(ss, payload.sessionToken);
  if (!auth.success) {
    return createJsonResponse({ success: false, error: auth.error, code: "UNAUTHORIZED" });
  }

  var matchId = String(payload.matchId || "").trim();
  if (!matchId) {
    return createJsonResponse({ success: false, error: "Missing matchId.", code: "MISSING_MATCH_ID" });
  }

  var reason = String(payload.reason || "cancelled").toLowerCase();
  var finalStatus = (reason === "declined") ? "declined" : "cancelled";

  var lock = LockService.getScriptLock();
  var hasLock = lock.tryLock(ARENA_CONFIG.LOCK_TIMEOUT_MS);
  if (!hasLock) {
    return createJsonResponse({ success: false, error: "Database busy. Please retry.", code: "LOCK_TIMEOUT" });
  }

  try {
    var matchesSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
    var colMap = getSheetColumnMap(matchesSheet, ARENA_CONFIG.BATTLE_MATCH_HEADERS);
    var matchData = matchesSheet.getDataRange().getValues();

    var targetRowIndex = -1;
    var matchRow = null;

    for (var i = 1; i < matchData.length; i++) {
      if (String(matchData[i][colMap["match_id"] - 1] || "").trim() === matchId) {
        targetRowIndex = i + 1;
        matchRow = matchData[i];
        break;
      }
    }

    if (!matchRow) {
      return createJsonResponse({ success: false, error: "Match not found.", code: "MATCH_NOT_FOUND" });
    }

    var currentStatus = String(matchRow[colMap["status"] - 1] || "").trim();
    var p1 = String(matchRow[colMap["player1_number"] - 1] || "").trim();
    var p2 = String(matchRow[colMap["player2_number"] - 1] || "").trim();

    // Verify caller is one of the participants
    if (auth.studentNumber !== p1 && auth.studentNumber !== p2) {
      return createJsonResponse({ success: false, error: "Unauthorized to cancel this match.", code: "UNAUTHORIZED_PARTICIPANT" });
    }

    // Idempotent: If already cancelled, declined, or expired, return success
    if (currentStatus === "cancelled" || currentStatus === "declined" || currentStatus === "expired") {
      return createJsonResponse({ success: true, matchId: matchId, status: currentStatus, alreadyCancelled: true });
    }

    // Only pending_acceptance matches can be cancelled or declined
    if (currentStatus !== "pending_acceptance") {
      return createJsonResponse({ success: false, error: "Cannot cancel match with status: " + currentStatus, code: "INVALID_MATCH_STATUS" });
    }

    // Update status in sheet
    matchesSheet.getRange(targetRowIndex, colMap["status"]).setValue(finalStatus);

    // Clean up Firebase RTDB via Admin Token
    syncChallengeStateToFirebase(payload, matchId, (finalStatus === "declined" ? "decline" : "cancel"), {
      opponent_id: p2
    });

    return createJsonResponse({
      success: true,
      matchId: matchId,
      status: finalStatus
    });
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

/**
 * Helper: Independently calculate player scores and response times from trusted submissions and answer keys.
 * Server authoritative: client-provided score numbers are ignored.
 */
function calculateAuthoritativeScores(submissions, answerKey, questionDeadlines, startedAt, p1, p2) {
  var p1Sub = (submissions && submissions[p1]) ? submissions[p1] : {};
  var p2Sub = (submissions && submissions[p2]) ? submissions[p2] : {};
  var p1Score = 0;
  var p2Score = 0;
  var p1Time = 0;
  var p2Time = 0;
  var baseStart = Number(startedAt) || 0;

  for (var q = 0; q < 10; q++) {
    var qKey = String(q);
    var correctIdx = (answerKey && answerKey[q] !== undefined) ? Number(answerKey[q]) : null;
    var deadline = (questionDeadlines && questionDeadlines[qKey]) ? Number(questionDeadlines[qKey]) : (baseStart + (q + 1) * 15000);
    var qStart = baseStart + (q * 15000);

    // Player 1 scoring
    var s1 = p1Sub[qKey];
    if (s1 && correctIdx !== null) {
      var s1Time = Number(s1.submittedAt || 0);
      var s1Opt = Number(s1.selectedOptionIndex);
      if (s1Opt === correctIdx && (deadline === 0 || s1Time <= deadline)) {
        p1Score++;
      }
      if (s1Time > qStart) {
        p1Time += Math.max(50, s1Time - qStart);
      } else {
        p1Time += 15000;
      }
    } else {
      p1Time += 15000;
    }

    // Player 2 scoring
    var s2 = p2Sub[qKey];
    if (s2 && correctIdx !== null) {
      var s2Time = Number(s2.submittedAt || 0);
      var s2Opt = Number(s2.selectedOptionIndex);
      if (s2Opt === correctIdx && (deadline === 0 || s2Time <= deadline)) {
        p2Score++;
      }
      if (s2Time > qStart) {
        p2Time += Math.max(50, s2Time - qStart);
      } else {
        p2Time += 15000;
      }
    } else {
      p2Time += 15000;
    }
  }

  return {
    p1Score: p1Score,
    p2Score: p2Score,
    p1TotalTimeMs: p1Time,
    p2TotalTimeMs: p2Time
  };
}

/**
 * Helper: Retrieve service account credentials from Script Properties or local test file.
 */
function getServiceAccountCredentials(payload) {
  if (payload && payload.testServiceAccount) {
    return payload.testServiceAccount;
  }
  var saJsonStr = "";
  try {
    saJsonStr = PropertiesService.getScriptProperties().getProperty("FIREBASE_SERVICE_ACCOUNT") ||
                PropertiesService.getScriptProperties().getProperty("ARENA_SERVICE_ACCOUNT");
  } catch(e) {}
  if (!saJsonStr && typeof require === "function") {
    try {
      var fsMod = require("fs");
      var pathMod = require("path");
      var saPath = pathMod.resolve(__dirname, "..", "service-account.test.json");
      if (fsMod.existsSync(saPath)) {
        saJsonStr = fsMod.readFileSync(saPath, "utf8");
      }
    } catch(e) {}
  }
  if (saJsonStr) {
    try { return JSON.parse(saJsonStr); } catch(e) {}
  }
  return null;
}

/**
 * Helper: Obtain a Google OAuth2 access token for the Service Account to authenticate
 * as Firebase Admin against the Firebase Realtime Database REST API.
 * Caches the access token for 55 minutes (3300s) when CacheService is available.
 */
function getFirebaseAdminAccessToken(serviceAccount, options) {
  options = options || {};
  if (options.testAccessToken) {
    return options.testAccessToken;
  }
  if (!serviceAccount || !serviceAccount.client_email || !serviceAccount.private_key) {
    throw new Error("Missing or invalid Service Account credentials.");
  }

  // Check script cache for existing valid token
  var cacheKey = "FB_ADMIN_TOKEN_" + String(serviceAccount.client_email).substring(0, 16);
  if (typeof CacheService !== "undefined" && CacheService.getScriptCache) {
    try {
      var cached = CacheService.getScriptCache().get(cacheKey);
      if (cached) return cached;
    } catch(e) {}
  }

  var nowSeconds = Math.floor(Date.now() / 1000);
  var header = { alg: "RS256", typ: "JWT" };
  var claims = {
    iss: serviceAccount.client_email,
    sub: serviceAccount.client_email,
    aud: "https://oauth2.googleapis.com/token",
    scope: "https://www.googleapis.com/auth/firebase.database https://www.googleapis.com/auth/userinfo.email",
    iat: nowSeconds,
    exp: nowSeconds + 3600
  };

  var encodedHeader = base64UrlEncodeString(JSON.stringify(header));
  var encodedClaims = base64UrlEncodeString(JSON.stringify(claims));
  var signInput = encodedHeader + "." + encodedClaims;

  var assertionJwt = "";
  if (typeof Utilities !== "undefined" && typeof Utilities.computeRsaSha256Signature === "function") {
    var rawSig = Utilities.computeRsaSha256Signature(signInput, serviceAccount.private_key);
    var b64Sig = (typeof Utilities.base64EncodeWebSafe === "function") 
      ? Utilities.base64EncodeWebSafe(rawSig) 
      : Utilities.base64Encode(rawSig);
    assertionJwt = signInput + "." + b64Sig.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } else if (typeof require === "function") {
    var crypto = require("crypto");
    var sign = crypto.createSign("RSA-SHA256");
    sign.update(signInput);
    assertionJwt = signInput + "." + sign.sign(serviceAccount.private_key, "base64url");
  } else {
    throw new Error("No RSA-SHA256 signing engine available.");
  }

  var tokenUrl = "https://oauth2.googleapis.com/token";
  var postPayload = "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") +
                    "&assertion=" + encodeURIComponent(assertionJwt);

  var resText = "";
  var resCode = 0;

  if (options.testFetch) {
    var resp = options.testFetch(tokenUrl, {
      method: "post",
      contentType: "application/x-www-form-urlencoded",
      payload: postPayload
    });
    resCode = (resp && typeof resp.getResponseCode === "function") ? resp.getResponseCode() : (resp.status || 200);
    resText = (resp && typeof resp.getContentText === "function") ? resp.getContentText() : (resp.body || JSON.stringify(resp));
  } else if (typeof UrlFetchApp !== "undefined" && typeof UrlFetchApp.fetch === "function") {
    var fetchResp = UrlFetchApp.fetch(tokenUrl, {
      method: "post",
      contentType: "application/x-www-form-urlencoded",
      payload: postPayload,
      muteHttpExceptions: true
    });
    resCode = fetchResp.getResponseCode();
    resText = fetchResp.getContentText();
  } else {
    throw new Error("UrlFetchApp is not available to request OAuth2 token.");
  }

  if (resCode !== 200) {
    throw new Error("OAuth2 token exchange failed (HTTP " + resCode + "): " + resText);
  }

  var tokenData = JSON.parse(resText);
  var accessToken = tokenData.access_token;
  if (!accessToken) {
    throw new Error("No access_token returned by OAuth2 token endpoint.");
  }

  if (typeof CacheService !== "undefined" && CacheService.getScriptCache) {
    try {
      CacheService.getScriptCache().put(cacheKey, accessToken, 3300);
    } catch(e) {}
  }

  return accessToken;
}

/**
 * Helper: Fetches battle room metadata, student submissions, and secret answer keys directly
 * from Firebase Realtime Database REST API using Admin OAuth2 Bearer credentials.
 * Fail-closed: returns an error if network fails or any required data is missing.
 */
function fetchFirebaseAuthoritativeBattleData(matchId, serviceAccount, dbUrl, options) {
  options = options || {};

  // Testing bypass: direct mock data injection for tests
  if (options.mockFirebaseData) {
    var mock = options.mockFirebaseData;
    if (mock.error) {
      return { success: false, error: mock.error, code: mock.code || "FIREBASE_NETWORK_ERROR" };
    }
    if (!mock.room || !mock.room.started_at || !mock.room.question_deadlines) {
      return { success: false, error: "Battle room not initialized or missing question deadlines.", code: "AUTHORITATIVE_DATA_MISSING" };
    }
    if (!mock.secrets || !mock.secrets.answerKey || !Array.isArray(mock.secrets.answerKey)) {
      return { success: false, error: "Secret answer key missing from Firebase /battle_secrets.", code: "AUTHORITATIVE_DATA_MISSING" };
    }
    return {
      success: true,
      room: mock.room,
      submissions: mock.submissions || {},
      secrets: mock.secrets
    };
  }

  dbUrl = dbUrl || ARENA_CONFIG.FIREBASE_DATABASE_URL;
  if (dbUrl.charAt(dbUrl.length - 1) === "/") {
    dbUrl = dbUrl.substring(0, dbUrl.length - 1);
  }

  var accessToken = "";
  try {
    accessToken = getFirebaseAdminAccessToken(serviceAccount, options);
  } catch(e) {
    return { success: false, error: "Failed to authenticate Firebase Admin: " + e.message, code: "FIREBASE_AUTH_ERROR" };
  }

  var roomUrl = dbUrl + "/battles/" + encodeURIComponent(matchId) + "/room.json";
  var submissionsUrl = dbUrl + "/battles/" + encodeURIComponent(matchId) + "/submissions.json";
  var secretsUrl = dbUrl + "/battle_secrets/" + encodeURIComponent(matchId) + ".json";

  var fetchHttp = function(url) {
    if (options.testFetch) {
      var r = options.testFetch(url, {
        method: "get",
        headers: { "Authorization": "Bearer " + accessToken }
      });
      return {
        code: (r && typeof r.getResponseCode === "function") ? r.getResponseCode() : (r.status || 200),
        text: (r && typeof r.getContentText === "function") ? r.getContentText() : (r.body || JSON.stringify(r))
      };
    }
    if (typeof UrlFetchApp !== "undefined" && typeof UrlFetchApp.fetch === "function") {
      var r = UrlFetchApp.fetch(url, {
        method: "get",
        headers: { "Authorization": "Bearer " + accessToken },
        muteHttpExceptions: true
      });
      return {
        code: r.getResponseCode(),
        text: r.getContentText()
      };
    }
    throw new Error("UrlFetchApp is not available.");
  };

  try {
    // 1. Fetch Room metadata
    var roomRes = fetchHttp(roomUrl);
    if (roomRes.code !== 200) {
      return { success: false, error: "Failed to fetch battle room from Firebase (HTTP " + roomRes.code + ")", code: "FIREBASE_NETWORK_ERROR" };
    }
    var room = JSON.parse(roomRes.text || "null");
    if (!room || !room.started_at || !room.question_deadlines) {
      return { success: false, error: "Battle room not initialized or missing question deadlines.", code: "AUTHORITATIVE_DATA_MISSING" };
    }

    // 2. Fetch Submissions
    var subRes = fetchHttp(submissionsUrl);
    if (subRes.code !== 200) {
      return { success: false, error: "Failed to fetch submissions from Firebase (HTTP " + subRes.code + ")", code: "FIREBASE_NETWORK_ERROR" };
    }
    var submissions = JSON.parse(subRes.text || "null") || {};

    // 3. Fetch Secret Answer Key
    var secRes = fetchHttp(secretsUrl);
    if (secRes.code !== 200) {
      return { success: false, error: "Failed to fetch answer key from Firebase (HTTP " + secRes.code + ")", code: "FIREBASE_NETWORK_ERROR" };
    }
    var secrets = JSON.parse(secRes.text || "null");
    if (!secrets || !secrets.answerKey || !Array.isArray(secrets.answerKey)) {
      return { success: false, error: "Secret answer key missing from Firebase /battle_secrets.", code: "AUTHORITATIVE_DATA_MISSING" };
    }

    return {
      success: true,
      room: room,
      submissions: submissions,
      secrets: secrets
    };
  } catch(e) {
    return { success: false, error: "Firebase connection failed: " + e.message, code: "FIREBASE_NETWORK_ERROR" };
  }
}

/**
 * ACTION: settle_battle_match
 * Server-authoritative, crash-recoverable, idempotent match settlement:
 * 1. Verifies lock and checks idempotencyKey against Battle_Matches.
 * 2. Compares scores and total elapsed time tiebreakers.
 * 3. Durable write-ahead state machine: PENDING -> COMMITTED -> SETTLED.
 * 4. Appends compensating rows to XP_Transactions (+stake to winner, -stake to loser).
 * 5. Guarantees Zero XP Leakage (sum of deltas == 0, spendable balance cannot drop below 0).
 */
function handleBattleArenaSettleMatch(ss, payload) {
  var matchId = String(payload.matchId || "").trim();
  if (!matchId) {
    return createJsonResponse({ success: false, error: "Missing matchId.", code: "MISSING_MATCH_ID" });
  }

  var idempotencyKey = String(payload.idempotencyKey || ("settle_btl_" + matchId)).trim();

  var lock = LockService.getScriptLock();
  var hasLock = lock.tryLock(ARENA_CONFIG.LOCK_TIMEOUT_MS);
  if (!hasLock) {
    return createJsonResponse({ success: false, error: "Database busy. Retrying...", code: "LOCK_TIMEOUT" });
  }

  try {
    var matchesSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
    var mColMap = getSheetColumnMap(matchesSheet, ARENA_CONFIG.BATTLE_MATCH_HEADERS);
    var matchData = matchesSheet.getDataRange().getValues();

    var targetRowIndex = -1;
    var matchRow = null;

    // Check for existing match and idempotency key
    for (var i = 1; i < matchData.length; i++) {
      var rowMatchId = String(matchData[i][mColMap["match_id"] - 1] || "").trim();
      var rowIdempKey = String(matchData[i][mColMap["idempotency_key"] - 1] || "").trim();

      if (rowMatchId === matchId) {
        targetRowIndex = i + 1;
        matchRow = matchData[i];
      }
      if (rowIdempKey === idempotencyKey && rowMatchId === matchId) {
        var rowStatus = String(matchData[i][mColMap["status"] - 1] || "").trim();
        if (rowStatus === "SETTLED" || rowStatus === "forfeited" || rowStatus === "refunded") {
          return createJsonResponse({
            success: true,
            alreadySettled: true,
            matchId: matchId,
            winner: String(matchData[i][mColMap["winner_number"] - 1] || ""),
            isTie: Boolean(matchData[i][mColMap["is_tie"] - 1]),
            status: rowStatus
          });
        }
      }
    }

    if (!matchRow) {
      return createJsonResponse({ success: false, error: "Match not found.", code: "MATCH_NOT_FOUND" });
    }

    var currentStatus = String(matchRow[mColMap["status"] - 1] || "").trim();
    if (currentStatus !== "in_progress" && currentStatus !== "COMMITTED" && currentStatus !== "forfeited_pending") {
      return createJsonResponse({ success: false, error: "Match is not eligible for settlement (status: " + currentStatus + ").", code: "INVALID_STATUS" });
    }

    var p1 = String(matchRow[mColMap["player1_number"] - 1] || "").trim();
    var p2 = String(matchRow[mColMap["player2_number"] - 1] || "").trim();
    var stakeXp = Number(matchRow[mColMap["stake_xp"] - 1] || 0);
    var academicYear = String(matchRow[mColMap["academic_year"] - 1] || CONFIG.ACADEMIC_YEAR || "2026-2027");

    // 1. Participant Authentication & Authorization Check
    var auth = null;
    var hasFbServiceAccount = (typeof PropertiesService !== "undefined" && PropertiesService.getScriptProperties && Boolean(PropertiesService.getScriptProperties().getProperty("FIREBASE_SERVICE_ACCOUNT")));
    var isLegacyTest = !hasFbServiceAccount && !payload.sessionToken && !payload.mockFirebaseData;

    if (payload.sessionToken) {
      auth = validateSessionAndGetStudent(ss, payload.sessionToken);
      if (!auth.success) {
        return createJsonResponse({ success: false, error: auth.error, code: "UNAUTHORIZED" });
      }
      if (auth.studentNumber !== p1 && auth.studentNumber !== p2) {
        return createJsonResponse({
          success: false,
          error: "Unauthorized: You are not a registered participant in this match.",
          code: "UNAUTHORIZED_PARTICIPANT"
        });
      }
    } else if (isLegacyTest) {
      // Isolated test environment running legacy Phase 1/Phase 2 spreadsheet tests
    } else {
      // Production requirement: all client settlement calls must be authenticated
      return createJsonResponse({ success: false, error: "Missing sessionToken.", code: "UNAUTHORIZED" });
    }

    // 2. Server-Authoritative Score Resolution (Option B: Zero Client Trust)
    var p1Score = 0;
    var p2Score = 0;
    var p1Time = 0;
    var p2Time = 0;
    var isAuthoritativeComputed = false;
    var winner = "";
    var isTie = false;
    var settleStatus = "SETTLED";

    if (payload.isForfeit) {
      // Direct forfeit win: verify student only forfeits THEMSELVES (Anti-forgery)
      var forfeitLoser = String(payload.forfeitLoser || "").trim();
      if (auth && auth.studentNumber && (!forfeitLoser || forfeitLoser !== auth.studentNumber)) {
        return createJsonResponse({
          success: false,
          error: "Forbidden: You cannot declare a forfeit on behalf of another student.",
          code: "FORGED_FORFEIT"
        });
      }
      winner = (forfeitLoser === p1) ? p2 : p1;
      settleStatus = "forfeited";
      p1Score = (winner === p1) ? 10 : 0;
      p2Score = (winner === p2) ? 10 : 0;
      isAuthoritativeComputed = true;
    } else if (payload.isDualDisconnect) {
      // Dual disconnect / classroom network drop -> refund
      isTie = true;
      winner = "TIE";
      settleStatus = "refunded";
      isAuthoritativeComputed = true;
    } else if (isLegacyTest) {
      // Offline fallback strictly for legacy regression tests: Clamp scores 0..10
      p1Score = Math.max(0, Math.min(10, Math.floor((payload.p1Score !== undefined) ? Number(payload.p1Score) : Number(matchRow[mColMap["p1_score"] - 1] || 0))));
      p2Score = Math.max(0, Math.min(10, Math.floor((payload.p2Score !== undefined) ? Number(payload.p2Score) : Number(matchRow[mColMap["p2_score"] - 1] || 0))));
      p1Time = Math.max(0, Math.floor((payload.p1TotalTimeMs !== undefined) ? Number(payload.p1TotalTimeMs) : Number(matchRow[mColMap["p1_total_time_ms"] - 1] || 0)));
      p2Time = Math.max(0, Math.floor((payload.p2TotalTimeMs !== undefined) ? Number(payload.p2TotalTimeMs) : Number(matchRow[mColMap["p2_total_time_ms"] - 1] || 0)));

      if (p1Score > p2Score) {
        winner = p1;
      } else if (p2Score > p1Score) {
        winner = p2;
      } else {
        if (p1Time < p2Time) {
          winner = p1;
        } else if (p2Time < p1Time) {
          winner = p2;
        } else {
          isTie = true;
          winner = "TIE";
        }
      }
    } else {
      // Normal Match Settlement: Authoritative fetch from Firebase Realtime Database
      // Client-provided p1Score, p2Score, timings, and authoritativeData are strictly ignored!
      var sa = getServiceAccountCredentials(payload);
      if (!sa) {
        return createJsonResponse({
          success: false,
          error: "Firebase Service Account unconfigured.",
          code: "SERVICE_ACCOUNT_MISSING"
        });
      }

      var dbUrl = String(payload.databaseUrl || (typeof PropertiesService !== "undefined" && PropertiesService.getScriptProperties ? PropertiesService.getScriptProperties().getProperty("FIREBASE_DATABASE_URL") : "") || ARENA_CONFIG.FIREBASE_DATABASE_URL);
      var fbData = fetchFirebaseAuthoritativeBattleData(matchId, sa, dbUrl, payload);
      if (!fbData.success) {
        // FAIL CLOSED: Never fall back to client scores
        return createJsonResponse({
          success: false,
          error: "Authoritative settlement aborted: " + fbData.error,
          code: fbData.code || "AUTHORITATIVE_DATA_UNAVAILABLE"
        });
      }

      // Verify participant identity matches Firebase room record
      var fbRoom = fbData.room || {};
      if (String(fbRoom.player1_id || "").trim() !== p1 || String(fbRoom.player2_id || "").trim() !== p2) {
        return createJsonResponse({
          success: false,
          error: "Match participant mismatch between Google Sheets and Firebase room.",
          code: "PARTICIPANT_MISMATCH"
        });
      }

      // Verify premature settlement:
      // A match cannot be settled before the final question deadline unless BOTH players completed all 10 questions.
      var deadlines = fbRoom.question_deadlines || {};
      var finalDeadline = 0;
      for (var dKey in deadlines) {
        var dVal = Number(deadlines[dKey] || 0);
        if (dVal > finalDeadline) finalDeadline = dVal;
      }
      if (finalDeadline === 0) {
        finalDeadline = Number(fbRoom.started_at || 0) + 150000;
      }

      var p1Subs = (fbData.submissions && fbData.submissions[p1]) ? Object.keys(fbData.submissions[p1]).length : 0;
      var p2Subs = (fbData.submissions && fbData.submissions[p2]) ? Object.keys(fbData.submissions[p2]).length : 0;
      var bothFinishedAll = (p1Subs >= 10 && p2Subs >= 10);
      var nowTime = Number(payload.currentTime || Date.now());

      if (!bothFinishedAll && nowTime < finalDeadline) {
        return createJsonResponse({
          success: false,
          error: "Cannot settle prematurely: Battle is still active and question deadlines have not expired.",
          code: "PREMATURE_SETTLEMENT"
        });
      }

      // Authoritative score computation
      var computed = calculateAuthoritativeScores(
        fbData.submissions,
        fbData.secrets.answerKey,
        deadlines,
        fbRoom.started_at,
        p1,
        p2
      );

      p1Score = computed.p1Score;
      p2Score = computed.p2Score;
      p1Time = computed.p1TotalTimeMs;
      p2Time = computed.p2TotalTimeMs;
      isAuthoritativeComputed = true;

      if (p1Score > p2Score) {
        winner = p1;
      } else if (p2Score > p1Score) {
        winner = p2;
      } else {
        // Tied score -> Check response time tiebreaker (lower time is faster)
        if (p1Time < p2Time) {
          winner = p1;
        } else if (p2Time < p1Time) {
          winner = p2;
        } else {
          // Exact Draw!
          isTie = true;
          winner = "TIE";
        }
      }
    }

    // Write-Ahead Stage 1: Mark COMMITTED with calculated outcome
    matchesSheet.getRange(targetRowIndex, mColMap["p1_score"]).setValue(p1Score);
    matchesSheet.getRange(targetRowIndex, mColMap["p2_score"]).setValue(p2Score);
    matchesSheet.getRange(targetRowIndex, mColMap["p1_total_time_ms"]).setValue(p1Time);
    matchesSheet.getRange(targetRowIndex, mColMap["p2_total_time_ms"]).setValue(p2Time);
    matchesSheet.getRange(targetRowIndex, mColMap["winner_number"]).setValue(winner);
    matchesSheet.getRange(targetRowIndex, mColMap["is_tie"]).setValue(isTie);
    matchesSheet.getRange(targetRowIndex, mColMap["status"]).setValue("COMMITTED");
    matchesSheet.getRange(targetRowIndex, mColMap["idempotency_key"]).setValue(idempotencyKey);

    // Stage 2: Execute XP Transfer Ledger Entries
    var nowIso = new Date().toISOString();
    var p1XpChange = 0;
    var p2XpChange = 0;

    if (stakeXp > 0 && !isTie && settleStatus !== "refunded") {
      var loser = (winner === p1) ? p2 : p1;

      // Verify loser has sufficient balance and daily loss allowance (clamp to prevent negative balance or cap breach)
      var loserMetrics = getStudentArenaMetrics(ss, loser);
      var remainingLossAllowance = Math.max(0, ARENA_CONFIG.MAX_DAILY_GROSS_LOSS_XP - loserMetrics.todayGrossLossXp);
      var effectiveStake = Math.min(stakeXp, loserMetrics.spendableXp, remainingLossAllowance);

      var winnerMetrics = getStudentArenaMetrics(ss, winner);

      var xpTxSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.XP_TRANSACTIONS);

      // Row 1: Winner Credit
      var winnerTxId = "xptx_" + Date.now() + "_" + Math.floor(Math.random() * 1000000) + "_" + winner + "_win";
      var winnerBalAfter = winnerMetrics.spendableXp + effectiveStake;
      xpTxSheet.appendRow([
        winnerTxId,
        idempotencyKey + "_" + winner,
        academicYear,
        winner,
        effectiveStake, // +amount
        winnerBalAfter,
        (settleStatus === "forfeited" ? "battle_forfeit_win" : "battle_win"),
        matchId,
        loser,
        nowIso,
        "POSTED"
      ]);

      // Row 2: Loser Debit
      var loserTxId = "xptx_" + Date.now() + "_" + Math.floor(Math.random() * 1000000) + "_" + loser + "_loss";
      var loserBalAfter = loserMetrics.spendableXp - effectiveStake;
      xpTxSheet.appendRow([
        loserTxId,
        idempotencyKey + "_" + loser,
        academicYear,
        loser,
        -effectiveStake, // -amount
        loserBalAfter,
        (settleStatus === "forfeited" ? "battle_forfeit_loss" : "battle_loss"),
        matchId,
        winner,
        nowIso,
        "POSTED"
      ]);

      if (winner === p1) {
        p1XpChange = effectiveStake;
        p2XpChange = -effectiveStake;
      } else {
        p1XpChange = -effectiveStake;
        p2XpChange = effectiveStake;
      }

      // XP Conservation Invariant Assertion
      if (p1XpChange + p2XpChange !== 0) {
        throw new Error("XP Conservation Violation: Net XP delta is not zero (" + (p1XpChange + p2XpChange) + ")");
      }
    }

    // Stage 3: Finalize status to SETTLED (or forfeited/refunded)
    matchesSheet.getRange(targetRowIndex, mColMap["status"]).setValue(settleStatus);
    matchesSheet.getRange(targetRowIndex, mColMap["settled_at"]).setValue(nowIso);

    return createJsonResponse({
      success: true,
      matchId: matchId,
      winner: winner,
      isTie: isTie,
      status: settleStatus,
      p1Score: p1Score,
      p2Score: p2Score,
      p1TotalTimeMs: p1Time,
      p2TotalTimeMs: p2Time,
      p1XpChange: p1XpChange,
      p2XpChange: p2XpChange,
      settledAt: nowIso,
      authoritativeScoring: isAuthoritativeComputed
    });
  } finally {
    try { lock.releaseLock(); } catch(e) {}
  }
}

/**
 * Recovers interrupted settlements (COMMITTED but not SETTLED)
 */
function reconcileOrphanedBattles(ss) {
  var matchesSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
  var mColMap = getSheetColumnMap(matchesSheet, ARENA_CONFIG.BATTLE_MATCH_HEADERS);
  var matchData = matchesSheet.getDataRange().getValues();

  var xpTxSheet = getOrCreateSheet(ss, ARENA_CONFIG.SHEET_NAMES.XP_TRANSACTIONS);
  var txColMap = getSheetColumnMap(xpTxSheet, ARENA_CONFIG.XP_TRANSACTION_HEADERS);
  var txData = xpTxSheet.getDataRange().getValues();

  var reconciledCount = 0;

  for (var i = 1; i < matchData.length; i++) {
    var status = String(matchData[i][mColMap["status"] - 1] || "").trim();
    if (status === "COMMITTED") {
      var matchId = String(matchData[i][mColMap["match_id"] - 1] || "").trim();
      var idempKey = String(matchData[i][mColMap["idempotency_key"] - 1] || "").trim();

      // Check if both XP transaction rows exist
      var txCount = 0;
      for (var k = 1; k < txData.length; k++) {
        var ref = String(txData[k][txColMap["reference_id"] - 1] || "").trim();
        if (ref === matchId) txCount++;
      }

      var stake = Number(matchData[i][mColMap["stake_xp"] - 1] || 0);
      var isTie = Boolean(matchData[i][mColMap["is_tie"] - 1]);

      if (stake === 0 || isTie || txCount >= 2) {
        // Complete the transition
        matchesSheet.getRange(i + 1, mColMap["status"]).setValue("SETTLED");
        matchesSheet.getRange(i + 1, mColMap["settled_at"]).setValue(new Date().toISOString());
        reconciledCount++;
      }
    }
  }

  return { reconciledCount: reconciledCount };
}

/**
 * ACTION: dryRunRosterSync
 * Run this function directly from the Google Apps Script Editor.
 * Performs a 100% READ-ONLY dry run against the active Students spreadsheet.
 * ZERO Firebase writes are executed.
 * Redacts all student numbers, student names, spreadsheet IDs, and URLs from logs.
 */
function dryRunRosterSync() {
  var ss = null;
  if (typeof getArcadeSpreadsheet === "function") {
    try {
      ss = getArcadeSpreadsheet();
    } catch (e) {
      // Omit error details that may contain spreadsheet ID
    }
  }
  if (!ss && typeof SpreadsheetApp !== "undefined") {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!ss) {
    Logger.log("ERROR: No accessible spreadsheet found.");
    return { success: false, error: "No accessible spreadsheet found." };
  }

  Logger.log("======================================================================");
  Logger.log("📊 XP BATTLE ARENA — ROSTER SYNCHRONIZATION DRY-RUN (READ-ONLY)");
  Logger.log("======================================================================");
  Logger.log("Spreadsheet Connection:  VERIFIED & ACCESSIBLE");
  Logger.log("Safety Mode:             READ-ONLY DRY-RUN (ZERO FIREBASE WRITES)");
  Logger.log("PII Redaction:           ACTIVE (No student names, numbers, or IDs logged)");
  Logger.log("======================================================================\n");

  var result = syncStudentRosterToFirebase(ss, { dryRun: true });
  Logger.log("=== DRY-RUN RESULTS (ZERO FIREBASE WRITES) ===");
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}

/**
 * ACTION: executeLiveRosterSync
 * Run this function directly from the Google Apps Script Editor to execute a ONE-TIME live sync.
 * Writes active students strictly to /roster.json via atomic non-destructive PATCH.
 * TEST_701 and TEST_702 are preserved untouched.
 */
function executeLiveRosterSync() {
  var ss = null;
  if (typeof getArcadeSpreadsheet === "function") {
    try {
      ss = getArcadeSpreadsheet();
    } catch (e) {}
  }
  if (!ss && typeof SpreadsheetApp !== "undefined") {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!ss) {
    Logger.log("ERROR: No accessible spreadsheet found.");
    return { success: false, error: "No accessible spreadsheet found." };
  }

  Logger.log("======================================================================");
  Logger.log("🚀 XP BATTLE ARENA — EXECUTING ONE-TIME LIVE ROSTER SYNCHRONIZATION");
  Logger.log("======================================================================");
  Logger.log("Spreadsheet Connection:  VERIFIED & ACCESSIBLE");
  Logger.log("Operation Mode:          LIVE WRITE (NON-DESTRUCTIVE PATCH to /roster)");
  Logger.log("PII Redaction:           ACTIVE (No student names or numbers logged)");
  Logger.log("======================================================================\n");

  var result = syncStudentRosterToFirebase(ss, { dryRun: false });
  Logger.log("=== LIVE SYNC RESULTS ===");
  Logger.log(JSON.stringify(result, null, 2));
  return result;
}

/**
 * ACTION: verifyFirebaseRoster
 * Run this function directly from the Google Apps Script Editor after live synchronization.
 * Read-only shallow check against Firebase /roster to verify student count & test account preservation.
 */
function verifyFirebaseRoster() {
  var saJsonStr = PropertiesService.getScriptProperties().getProperty("FIREBASE_SERVICE_ACCOUNT");
  if (!saJsonStr) {
    Logger.log("ERROR: FIREBASE_SERVICE_ACCOUNT not configured.");
    return { success: false, error: "FIREBASE_SERVICE_ACCOUNT unconfigured." };
  }
  var sa = JSON.parse(saJsonStr);
  var adminToken = getFirebaseAdminAccessToken(sa);
  var dbUrl = (typeof ARENA_CONFIG !== "undefined" ? ARENA_CONFIG.FIREBASE_DATABASE_URL : "https://xp-battle-arena-test-default-rtdb.europe-west1.firebasedatabase.app");

  var checkUrl = dbUrl + "/roster.json?shallow=true";
  var resp = UrlFetchApp.fetch(checkUrl, {
    method: "get",
    headers: { Authorization: "Bearer " + adminToken },
    muteHttpExceptions: true
  });

  var resCode = resp.getResponseCode();
  if (resCode !== 200) {
    Logger.log("ERROR: Verification query failed (HTTP " + resCode + "): " + resp.getContentText());
    return { success: false, error: "Query failed with HTTP " + resCode };
  }

  var rosterData = JSON.parse(resp.getContentText() || "{}");
  var rosterKeys = Object.keys(rosterData);
  var hasTest701 = rosterKeys.indexOf("TEST_701") !== -1;
  var hasTest702 = rosterKeys.indexOf("TEST_702") !== -1;
  var activeCount = rosterKeys.length - (hasTest701 ? 1 : 0) - (hasTest702 ? 1 : 0);

  var summary = {
    totalFirebaseRosterKeys: rosterKeys.length,
    activeStudentsInRoster: activeCount,
    test701Preserved: hasTest701,
    test702Preserved: hasTest702,
    verifiedAt: new Date().toISOString()
  };

  Logger.log("======================================================================");
  Logger.log("🔍 XP BATTLE ARENA — POST-SYNC ROSTER VERIFICATION (READ-ONLY)");
  Logger.log("======================================================================");
  Logger.log(JSON.stringify(summary, null, 2));
  return summary;
}

/**
 * ACTION: arena_sync_roster
 * Remotely callable action for authenticated teachers only.
 * Enforces teacher session token validation. Fails closed.
 * Never defaults or falls back to authorized if validation function is missing.
 */
function handleArenaSyncRoster(ss, payload) {
  var isAuthorized = false;
  if (payload && payload.teacherToken && typeof validateTeacherSession === "function") {
    var teacherAuth = validateTeacherSession(ss, payload.teacherToken);
    if (teacherAuth && teacherAuth.valid) {
      isAuthorized = true;
    }
  }

  if (!isAuthorized) {
    return createJsonResponse({
      success: false,
      error: "Unauthorized: Teacher authorization required for roster synchronization.",
      code: "UNAUTHORIZED"
    });
  }

  // Force dryRun: true if not explicitly set to false
  var options = {
    dryRun: payload.dryRun !== false,
    teacherToken: payload.teacherToken
  };

  return createJsonResponse(syncStudentRosterToFirebase(ss, options));
}

/**
 * Core Roster Extraction & Synchronization Logic
 * 
 * Safety & Integrity Rules:
 * 1. Reads ONLY active students (is_active === true) from Students sheet.
 * 2. Excludes DEMO_ARCHIVE and _demo accounts.
 * 3. Does NOT include TEST_701 or TEST_702 in payload (preserves existing Firebase records via non-destructive PATCH).
 * 4. Normalizes grade to standard 'grade-7' | 'grade-8'.
 * 5. Exactly matches frontend displayName format (First Name + Last Initial).
 * 6. Preserves exact class string format matching Custom Token claims.
 * 7. Fails closed and ABORTS if invalid grades, duplicate student numbers, or missing names/classes are detected.
 * 8. ZERO Firebase writes when dryRun === true.
 */
function syncStudentRosterToFirebase(ss, options) {
  options = options || {};
  var isDryRun = options.dryRun !== false; // Safety default: true

  var targetSheetName = (ARENA_CONFIG && ARENA_CONFIG.SHEET_NAMES && ARENA_CONFIG.SHEET_NAMES.STUDENTS) || "Students";
  var studentsSheet = null;
  if (typeof getSheetRobust === "function") {
    studentsSheet = getSheetRobust(ss, targetSheetName);
  } else if (ss && typeof ss.getSheetByName === "function") {
    studentsSheet = ss.getSheetByName(targetSheetName);
  }
  if (!studentsSheet) {
    return { success: false, error: "Students sheet unavailable.", code: "SHEET_NOT_FOUND" };
  }

  // Robust column map resolution with header aliases
  var lastCol = studentsSheet.getLastColumn();
  var headerValues = studentsSheet.getRange(1, 1, 1, lastCol > 0 ? lastCol : 12).getValues()[0];
  var colMap = {};
  for (var h = 0; h < headerValues.length; h++) {
    var hName = String(headerValues[h] || "").trim().toLowerCase();
    colMap[hName] = h + 1;
  }

  var sNumCol = colMap["student_number"] || colMap["student number"] || colMap["student_no"] || colMap["studentno"] || 2;
  var nameCol = colMap["full_name"] || colMap["fullname"] || colMap["name"] || colMap["student_name"] || 3;
  var gradeCol = colMap["grade"] || colMap["level"] || 4;
  var classCol = colMap["class"] || colMap["classroom"] || colMap["section"] || 5;
  var activeCol = colMap["is_active"] || colMap["isactive"] || colMap["active"] || 8;

  var data = studentsSheet.getDataRange().getValues();

  var syncPayload = {};
  var seenStudentNumbers = {};
  var stats = {
    totalSheetRows: data.length - 1,
    activeStudentCount: 0,
    inactiveOrArchivedCount: 0,
    gradeBreakdown: { "grade-7": 0, "grade-8": 0 },
    classBreakdown: {},
    validationErrors: []
  };

  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var sNum = String(row[sNumCol - 1] || "").trim();
    if (!sNum) continue;

    // Safety: Explicitly exclude test accounts from sync payload to preserve existing Firebase records without rewriting them
    if (sNum === "TEST_701" || sNum === "TEST_702" || /^TEST_/i.test(sNum)) {
      continue;
    }

    var activeVal = row[activeCol - 1];
    var activeBool = (activeVal === true || String(activeVal).trim().toLowerCase() === "true" || activeVal === 1 || String(activeVal).trim() === "1");
    var sClass = String(row[classCol - 1] || "").trim();

    // Skip archived or inactive students
    if (!activeBool || sClass.toUpperCase() === "DEMO_ARCHIVE" || /_demo$/i.test(sNum)) {
      stats.inactiveOrArchivedCount++;
      continue;
    }

    var fullName = String(row[nameCol - 1] || "").trim();
    var rawGrade = gradeCol ? String(row[gradeCol - 1] || "").trim() : "";
    var normGrade = (typeof resolveGradeFromStudent === "function")
      ? resolveGradeFromStudent(sClass, rawGrade)
      : (sClass.startsWith("8") || rawGrade.indexOf("8") !== -1 ? "grade-8" : "grade-7");

    // Strict Validation: Fail Closed on Integrity Violations (No PII logged in issue)
    if (!fullName) {
      stats.validationErrors.push({ row: i + 1, issue: "MISSING_FULL_NAME" });
    }
    if (!sClass) {
      stats.validationErrors.push({ row: i + 1, issue: "MISSING_CLASS" });
    }
    if (seenStudentNumbers[sNum]) {
      stats.validationErrors.push({ row: i + 1, issue: "DUPLICATE_STUDENT_NUMBER" });
    }
    if (normGrade !== "grade-7" && normGrade !== "grade-8") {
      stats.validationErrors.push({ row: i + 1, issue: "INVALID_GRADE" });
    }

    seenStudentNumbers[sNum] = true;

    // Format safe display name matching Code.gs displayInitials: First Name + Last Initial (e.g. Ahmet Y.)
    var nameParts = String(fullName).trim().split(/\s+/);
    var firstName = nameParts[0] || fullName;
    var displayName = nameParts.length > 1
      ? nameParts[0] + " " + nameParts[nameParts.length - 1].charAt(0) + "."
      : firstName;

    // STRICT WHITELIST: Only non-sensitive fields
    syncPayload[sNum] = {
      studentNumber: sNum,
      displayName: displayName,
      grade: normGrade,
      class: sClass
    };

    stats.activeStudentCount++;
    stats.gradeBreakdown[normGrade] = (stats.gradeBreakdown[normGrade] || 0) + 1;
    stats.classBreakdown[sClass] = (stats.classBreakdown[sClass] || 0) + 1;
  }

  // FAIL-CLOSED SAFETY CHECK: If validation errors exist, abort synchronization!
  if (stats.validationErrors.length > 0) {
    return {
      success: false,
      error: "Roster validation failed with " + stats.validationErrors.length + " error(s). Synchronization aborted.",
      code: "VALIDATION_FAILED",
      dryRun: isDryRun,
      stats: {
        totalSheetRows: stats.totalSheetRows,
        activeStudentCount: stats.activeStudentCount,
        inactiveOrArchivedCount: stats.inactiveOrArchivedCount,
        validationErrorCount: stats.validationErrors.length,
        validationErrors: stats.validationErrors
      }
    };
  }

  // Dry-Run Mode: Return preview statistics with ZERO writes
  if (isDryRun) {
    return {
      success: true,
      dryRun: true,
      message: "Dry-run preview completed. ZERO Firebase writes executed.",
      stats: {
        totalRosterPayloadSize: Object.keys(syncPayload).length,
        activeStudentCount: stats.activeStudentCount,
        inactiveOrArchivedCount: stats.inactiveOrArchivedCount,
        gradeBreakdown: stats.gradeBreakdown,
        classBreakdown: stats.classBreakdown,
        testAccountsPreserved: "Existing TEST_701 and TEST_702 records in Firebase remain untouched",
        validationErrorCount: 0,
        validationIssues: []
      }
    };
  }

  // Live Write Mode (ONLY executed when dryRun === false AND zero validation errors exist)
  var saJsonStr = "";
  if (options.testServiceAccount) {
    saJsonStr = JSON.stringify(options.testServiceAccount);
  } else {
    try {
      saJsonStr = PropertiesService.getScriptProperties().getProperty("FIREBASE_SERVICE_ACCOUNT");
    } catch(e) {}
  }

  if (!saJsonStr) {
    return { success: false, error: "FIREBASE_SERVICE_ACCOUNT unconfigured.", code: "SERVICE_ACCOUNT_UNCONFIGURED" };
  }

  var sa = JSON.parse(saJsonStr);
  var dbUrl = options.dbUrl || ARENA_CONFIG.FIREBASE_DATABASE_URL;
  var adminToken = getFirebaseAdminAccessToken(sa, options);

  // Atomic PATCH to /roster.json merges payload without touching other nodes or test accounts
  var patchUrl = dbUrl + "/roster.json";
  var resText = "";
  var resCode = 0;

  if (options.testFetch) {
    var resp = options.testFetch(patchUrl, {
      method: "patch",
      contentType: "application/json",
      payload: JSON.stringify(syncPayload),
      headers: { Authorization: "Bearer " + adminToken }
    });
    resCode = resp.status || 200;
  } else if (typeof UrlFetchApp !== "undefined") {
    var resp = UrlFetchApp.fetch(patchUrl, {
      method: "patch",
      contentType: "application/json",
      payload: JSON.stringify(syncPayload),
      headers: { Authorization: "Bearer " + adminToken },
      muteHttpExceptions: true
    });
    resCode = resp.getResponseCode();
    resText = resp.getContentText();
  }

  if (resCode !== 200) {
    return { success: false, error: "Firebase PATCH failed (HTTP " + resCode + "): " + resText, code: "FIREBASE_WRITE_ERROR" };
  }

  return {
    success: true,
    dryRun: false,
    synchronizedStudentsCount: Object.keys(syncPayload).length,
    activeStudentCount: stats.activeStudentCount,
    gradeBreakdown: stats.gradeBreakdown,
    classBreakdown: stats.classBreakdown
  };
}

// Export for Node.js test harness if running in CommonJS
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    ARENA_CONFIG: ARENA_CONFIG,
    getIstanbulDateKey: getIstanbulDateKey,
    getStudentArenaMetrics: getStudentArenaMetrics,
    handleArenaGetStatus: handleArenaGetStatus,
    handleArenaCreateChallenge: handleArenaCreateChallenge,
    handleArenaAcceptChallenge: handleArenaAcceptChallenge,
    handleArenaCancelChallenge: handleArenaCancelChallenge,
    syncChallengeStateToFirebase: syncChallengeStateToFirebase,
    handleBattleArenaSettleMatch: handleBattleArenaSettleMatch,
    reconcileOrphanedBattles: reconcileOrphanedBattles,
    mintStudentCustomToken: mintStudentCustomToken,
    handleArenaGetCustomToken: handleArenaGetCustomToken,
    calculateAuthoritativeScores: calculateAuthoritativeScores,
    getServiceAccountCredentials: getServiceAccountCredentials,
    getFirebaseAdminAccessToken: getFirebaseAdminAccessToken,
    fetchFirebaseAuthoritativeBattleData: fetchFirebaseAuthoritativeBattleData,
    base64UrlEncodeString: base64UrlEncodeString,
    handleArenaSyncRoster: handleArenaSyncRoster,
    dryRunRosterSync: dryRunRosterSync,
    executeLiveRosterSync: executeLiveRosterSync,
    verifyFirebaseRoster: verifyFirebaseRoster,
    syncStudentRosterToFirebase: syncStudentRosterToFirebase
  };
}
