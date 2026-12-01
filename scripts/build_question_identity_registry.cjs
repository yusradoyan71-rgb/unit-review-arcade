/**
 * Generator & Verification Script: Canonical Question Identity & Server Answer Keys
 * Uses Jiti to load TypeScript datasets cleanly.
 */

const fs = require('fs');
const path = require('path');
const { createJiti } = require('jiti');
const jiti = createJiti(__filename);

const ROOT = path.resolve(__dirname, '..');

const { GRADE_7_UNIT_1 } = jiti('../src/data/grade7/unit1/index.ts');
const { GRADE_7_UNIT_2 } = jiti('../src/data/grade7/unit2/index.ts');
const { GRADE_8_UNIT_1 } = jiti('../src/data/grade8/unit1/index.ts');
const { GRADE_8_UNIT_2 } = jiti('../src/data/grade8/unit2/index.ts');
const { GRADE_8_UNIT_3 } = jiti('../src/data/grade8/unit3/index.ts');
const { GRADE_8_UNIT_4 } = jiti('../src/data/grade8/unit4/index.ts');
const { GRADE_7_STARTER_QUESTIONS, GRADE_8_STARTER_QUESTIONS } = jiti('../src/data/generalEnglish/index.ts');
const { WORD_NINJA_BANK } = jiti('../src/data/gamesZone/wordNinjaData.ts');
const { GRAMMAR_RUNNER_BANK } = jiti('../src/data/gamesZone/grammarRunnerData.ts');
const { WORD_FISHING_BANK } = jiti('../src/data/gamesZone/wordFishingData.ts');
const { SENTENCE_TOWER_BANK } = jiti('../src/data/gamesZone/sentenceTowerData.ts');
const { GRAMMAR_BASKETBALL_BANK } = jiti('../src/data/gamesZone/grammarBasketballData.ts');
const { VOCABULARY_INVADERS_BANK } = jiti('../src/data/gamesZone/vocabularyInvadersData.ts');
const { WORDLE_ENGLISH_BANK } = jiti('../src/data/gamesZone/wordleEnglishData.ts');
const { WORD_CONNECT_BANK } = jiti('../src/data/gamesZone/wordConnectData.ts');
const { MEMORY_MATCH_BANK } = jiti('../src/data/gamesZone/memoryMatchData.ts');

function norm(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/\s+/g, ' ');
}

function normSent(str) {
  return norm(str)
    .replace(/[.,!?;:]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const signatureToCanonical = new Map();
const aliases = {}; // rawId -> canonicalId
const answerKeys = {}; // canonicalId -> answer spec

function registerItem(rawId, signature, answerSpec) {
  if (!rawId) return rawId;
  let canonicalId = signatureToCanonical.get(signature);
  if (!canonicalId) {
    canonicalId = rawId;
    signatureToCanonical.set(signature, canonicalId);
    answerKeys[canonicalId] = answerSpec;
  } else if (canonicalId !== rawId) {
    aliases[rawId] = canonicalId;
  }
  return canonicalId;
}

// 1. Unit Review (Grade 7 & Grade 8)
const unitList = [
  GRADE_7_UNIT_1,
  GRADE_7_UNIT_2,
  GRADE_8_UNIT_1,
  GRADE_8_UNIT_2,
  GRADE_8_UNIT_3,
  GRADE_8_UNIT_4,
];

let unitReviewCount = 0;
for (const unit of unitList) {
  for (const act of unit.activities || []) {
    for (const q of act.questions || []) {
      if (act.gameType === 'match_it') {
        const rounds = q.rounds || (q.pairs ? [{ pairs: q.pairs }] : []);
        for (const r of rounds) {
          for (const p of r.pairs || []) {
            unitReviewCount++;
            const sig = `pair:${norm(p.left)}=${norm(p.right)}`;
            registerItem(p.id, sig, { t: 'p', l: norm(p.left), r: norm(p.right) });
          }
        }
      } else if (act.gameType === 'sentence_builder') {
        unitReviewCount++;
        const cands = [
          q.correctSentence,
          ...(q.acceptedAnswers || []),
          ...(q.alternativeValidSentences || []),
        ].map(normSent).filter(Boolean);
        const uniqCands = [...new Set(cands)];
        const sig = `sent:${uniqCands[0]}`;
        registerItem(q.id, sig, { t: 's', a: uniqCands });
      } else if (act.gameType === 'true_false') {
        unitReviewCount++;
        const sig = `tf:${norm(q.prompt)}|${Boolean(q.isTrue)}`;
        registerItem(q.id, sig, { t: 'tf', a: Boolean(q.isTrue) });
      } else {
        unitReviewCount++;
        const opts = Array.isArray(q.options) ? q.options : [];
        const ans = opts[q.correctOptionIndex] || '';
        const sig = `mcq:${norm(q.prompt)}|${norm(ans)}`;
        registerItem(q.id, sig, { t: 'm', a: norm(ans) });
      }
    }
  }
}

// 2. General English (Grade 7 & Grade 8)
let generalEnglishCount = 0;
const geAll = [...GRADE_7_STARTER_QUESTIONS, ...GRADE_8_STARTER_QUESTIONS];
for (const item of geAll) {
  const payload = item.payload || {};
  if (item.questionType === 'match_it') {
    const pairs = payload.pairs || [];
    for (const p of pairs) {
      generalEnglishCount++;
      const scopedId = /^p\d+$/i.test(String(p.id || ''))
        ? `${item.id}::${p.id}`
        : String(p.id || `${item.id}::${p.left}`);
      const sig = `pair:${norm(p.left)}=${norm(p.right)}`;
      registerItem(scopedId, sig, { t: 'p', l: norm(p.left), r: norm(p.right) });
    }
  } else if (item.questionType === 'sentence_builder') {
    generalEnglishCount++;
    const cands = [
      payload.correctSentence,
      ...(payload.acceptedAnswers || []),
      ...(payload.alternativeValidSentences || []),
    ].map(normSent).filter(Boolean);
    const uniqCands = [...new Set(cands)];
    const sig = `sent:${uniqCands[0]}`;
    registerItem(item.id, sig, { t: 's', a: uniqCands });
  } else if (item.questionType === 'true_false') {
    generalEnglishCount++;
    const sig = `tf:${norm(item.prompt)}|${Boolean(payload.isTrue)}`;
    registerItem(item.id, sig, { t: 'tf', a: Boolean(payload.isTrue) });
  } else {
    generalEnglishCount++;
    const opts = Array.isArray(payload.options) ? payload.options : [];
    const ans = opts[payload.correctOptionIndex] || '';
    const sig = `mcq:${norm(item.prompt)}|${norm(ans)}`;
    registerItem(item.id, sig, { t: 'm', a: norm(ans) });
  }
}

// 3. Games Zone (All 9 Games)
let gzCount = 0;
const grades = ['grade-7', 'grade-8'];
const diffs = ['easy', 'medium', 'hard'];

for (const g of grades) {
  for (const d of diffs) {
    // Word Ninja
    for (const q of WORD_NINJA_BANK[g][d]) {
      gzCount++;
      const sig = `wn:${norm(q.prompt)}|${norm(q.correctWord)}`;
      registerItem(q.id, sig, { t: 'w', a: norm(q.correctWord) });
    }
    // Grammar Runner
    for (const q of GRAMMAR_RUNNER_BANK[g][d]) {
      gzCount++;
      const ans = q.laneOptions[q.correctLaneIndex] || '';
      const sig = `gr:${norm(q.sentencePrompt)}|${norm(ans)}`;
      registerItem(q.id, sig, { t: 'm', a: norm(ans) });
    }
    // Word Fishing
    for (const q of WORD_FISHING_BANK[g][d]) {
      gzCount++;
      const sig = `wf:${norm(q.cluePrompt)}|${norm(q.targetWord)}`;
      registerItem(q.id, sig, { t: 'w', a: norm(q.targetWord) });
    }
    // Sentence Tower
    for (const q of SENTENCE_TOWER_BANK[g][d]) {
      gzCount++;
      const cands = [q.correctSentence, ...(q.alternativeSentences || [])].map(normSent).filter(Boolean);
      const uniqCands = [...new Set(cands)];
      const sig = `sent:${uniqCands[0]}`;
      registerItem(q.id, sig, { t: 's', a: uniqCands });
    }
    // Grammar Basketball
    for (const q of GRAMMAR_BASKETBALL_BANK[g][d]) {
      gzCount++;
      const ans = q.options[q.correctOptionIndex] || '';
      const sig = `mcq:${norm(q.prompt)}|${norm(ans)}`;
      registerItem(q.id, sig, { t: 'm', a: norm(ans) });
    }
    // Vocabulary Invaders
    for (const q of VOCABULARY_INVADERS_BANK[g][d]) {
      gzCount++;
      const sig = `vi:${norm(q.prompt)}|${norm(q.targetWord)}`;
      registerItem(q.id, sig, { t: 'w', a: norm(q.targetWord) });
    }
    // Wordle English
    for (const q of WORDLE_ENGLISH_BANK[g][d]) {
      gzCount++;
      const wordUpper = String(q.word || '').trim().toUpperCase();
      const canon = `wc_we_word::${wordUpper}`;
      const sig = `wordle:${wordUpper.toLowerCase()}`;
      let mapped = signatureToCanonical.get(sig);
      if (!mapped) {
        mapped = canon;
        signatureToCanonical.set(sig, mapped);
        answerKeys[mapped] = { t: 'w', a: wordUpper.toLowerCase() };
      }
      aliases[q.id] = mapped;
    }
    // Word Connect (track unique target words canonically across puzzles)
    for (const puz of WORD_CONNECT_BANK[g][d]) {
      for (const tw of puz.targetWords || []) {
        gzCount++;
        const wordUpper = String(tw.word || '').trim().toUpperCase();
        const canon = `wc_word::${wordUpper}`;
        const rawScoped = `${puz.id}::${wordUpper}`;
        answerKeys[canon] = { t: 'w', a: wordUpper.toLowerCase() };
        aliases[rawScoped] = canon;
      }
    }
    // Memory Match (canonicalize pairId by leftText=rightText)
    for (const set of MEMORY_MATCH_BANK[g][d]) {
      for (const pair of set.pairs || []) {
        gzCount++;
        const sig = `mm:${norm(pair.leftText)}=${norm(pair.rightText)}`;
        registerItem(pair.pairId, sig, { t: 'p', l: norm(pair.leftText), r: norm(pair.rightText) });
      }
    }
  }
}

console.log('Scanned items:', {
  unitReviewCount,
  generalEnglishCount,
  gzCount,
  uniqueCanonicalIds: Object.keys(answerKeys).length,
  aliasCount: Object.keys(aliases).length,
});

// Write src/utils/questionIdentity.ts
const tsContent = `/**
 * UNIT REVIEW ARCADE — CANONICAL QUESTION IDENTITY RESOLVER
 * Auto-generated by scripts/build_question_identity_registry.cjs
 *
 * Ensures every question, Match It pair, Memory Match pair, Wordle word, and Word Connect word
 * resolves to a single stable canonical ID across all game modes and sections.
 */

export const QUESTION_ID_ALIASES: Record<string, string> = ${JSON.stringify(aliases, null, 2)};

/**
 * Normalizes a Match It pair ID so generic short IDs (e.g. "p1") are scoped by parent question ID.
 */
export function normalizeMatchPairId(parentQuestionId: string | undefined, rawPairId: string): string {
  const cleanPair = String(rawPairId || '').trim().replace(/^(left-|right-)/, '');
  if (!cleanPair) return '';
  if (/^p\\d+$/i.test(cleanPair) && parentQuestionId) {
    return \`\${String(parentQuestionId).trim()}::\${cleanPair}\`;
  }
  return cleanPair;
}

/**
 * Resolves any raw question/pair/word identifier to its authoritative canonical question ID.
 */
export function resolveCanonicalQuestionId(
  rawQuestionId: string,
  options?: { parentQuestionId?: string; word?: string }
): string {
  let clean = String(rawQuestionId || '').trim().replace(/^(left-|right-)/, '');
  if (!clean) return '';

  if (options?.parentQuestionId && /^p\\d+$/i.test(clean)) {
    clean = \`\${String(options.parentQuestionId).trim()}::\${clean}\`;
  }

  if (options?.word) {
    const wordUpper = String(options.word).trim().toUpperCase();
    if (clean.startsWith('wc_')) {
      return \`wc_word::\${wordUpper}\`;
    }
  }

  return QUESTION_ID_ALIASES[clean] || clean;
}
`;

fs.writeFileSync(path.join(ROOT, 'src', 'utils', 'questionIdentity.ts'), tsContent, 'utf8');
console.log('✓ Generated src/utils/questionIdentity.ts (' + Math.round(tsContent.length / 1024) + ' KB)');

const gasBlock = `// AUTO-GENERATED CANONICAL ALIASES & ANSWER KEYS FOR SERVER-SIDE VALIDATION
var CANONICAL_QUESTION_ALIASES = ${JSON.stringify(aliases)};
var CANONICAL_ANSWER_KEYS = ${JSON.stringify(answerKeys)};`;
fs.writeFileSync(path.join(__dirname, 'generated_gas_registry.js'), gasBlock + '\n', 'utf8');
console.log('✓ Generated scripts/generated_gas_registry.js (' + Math.round(gasBlock.length / 1024) + ' KB)');

const codeGsPath = path.join(ROOT, 'google-apps-script', 'Code.gs');
if (fs.existsSync(codeGsPath)) {
  const startMarker = '// <AUTO_GENERATED_QUESTION_REGISTRY_START>';
  const endMarker = '// <AUTO_GENERATED_QUESTION_REGISTRY_END>';
  const codeGsContent = fs.readFileSync(codeGsPath, 'utf8');
  const startIdx = codeGsContent.indexOf(startMarker);
  const endIdx = codeGsContent.indexOf(endMarker);
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const eol = codeGsContent.includes('\r\n') ? '\r\n' : '\n';
    const updatedCodeGs =
      codeGsContent.slice(0, startIdx + startMarker.length) +
      eol +
      gasBlock.replace(/\r?\n/g, eol) +
      eol +
      codeGsContent.slice(endIdx);
    fs.writeFileSync(codeGsPath, updatedCodeGs, 'utf8');
    console.log('✓ Injected registry into google-apps-script/Code.gs');
  } else {
    console.warn('! Registry markers not found in google-apps-script/Code.gs');
  }
}
