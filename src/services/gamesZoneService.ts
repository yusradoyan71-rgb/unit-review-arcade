/**
 * UNIT REVIEW ARCADE — GAMES ZONE SERVICE (PHASE 7A)
 * Version: 7.0.0
 * 
 * Standalone service layer managing gameplay telemetry, high scores,
 * and anti-farming XP rewards for Games Zone.
 * 
 * STRICT CURRICULUM ISOLATION:
 * Games Zone attempts are isolated under 'games_zone' namespace and never
 * alter unit progress, 49-activity curriculum metrics, or topic mastery.
 */

import type { GradeId } from '../types/schema';
import type {
  GamesZoneGameId,
  GamesZoneDifficulty,
  GamesZoneAttemptRecord,
  GamesZoneQuestionOutcome,
} from '../types/gamesZone';

const GAMES_ZONE_ATTEMPTS_PREFIX = 'ura_games_zone_attempts_';
const GAMES_ZONE_STATS_PREFIX = 'ura_games_zone_stats_';
const GAMES_ZONE_RECENT_QUESTIONS_PREFIX = 'ura_games_zone_recent_';
const RECENT_WINDOW_SIZE = 30; // Max recent questions tracked per student/game/grade/diff

export interface GamesZoneStats {
  totalPlays: number;
  totalCorrect: number;
  totalQuestions: number;
  highScores: Record<string, number>; // key: `${gameId}_${difficulty}`
  lastPlayedAt: string;
}

export class GamesZoneService {
  /**
   * Builds a standardized per-question outcome record for Games Zone Fair XP validation.
   */
  public static buildOutcome(params: {
    questionId: string;
    parentQuestionId?: string;
    word?: string;
    questionOrder: number;
    questionPrompt: string;
    studentResponse: string;
    correctAnswer: string;
    isCorrect: boolean;
  }): GamesZoneQuestionOutcome {
    return {
      questionId: params.questionId,
      parentQuestionId: params.parentQuestionId,
      word: params.word,
      questionOrder: params.questionOrder,
      questionPrompt: params.questionPrompt,
      studentResponse: params.studentResponse,
      correctAnswer: params.correctAnswer,
      isCorrect: params.isCorrect,
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Save a completed Games Zone gameplay attempt locally (stats & history only).
   * Fair XP is verified exclusively by the backend endpoint games_zone_complete_attempt.
   */
  public static saveAttempt(attempt: GamesZoneAttemptRecord): void {
    try {
      const studentKey = attempt.studentNumber || 'guest';

      // Strict Grade Guard: authenticated students cannot record attempts for the other grade
      if (studentKey !== 'guest') {
        const cls = String(attempt.class || '').trim().toUpperCase();
        if (cls.startsWith('7') && attempt.gradeId !== 'grade-7') {
          console.warn('[GamesZoneService] Rejected cross-grade attempt for Grade 7 student');
          return;
        }
        if (cls.startsWith('8') && attempt.gradeId !== 'grade-8') {
          console.warn('[GamesZoneService] Rejected cross-grade attempt for Grade 8 student');
          return;
        }
      }

      const storageKey = `${GAMES_ZONE_ATTEMPTS_PREFIX}${studentKey}`;

      const existingRaw = localStorage.getItem(storageKey);
      const attempts: GamesZoneAttemptRecord[] = existingRaw ? JSON.parse(existingRaw) : [];

      attempts.unshift(attempt);
      // Keep up to 50 recent records per student
      if (attempts.length > 50) {
        attempts.length = 50;
      }
      localStorage.setItem(storageKey, JSON.stringify(attempts));

      // Update personal stats & high score
      this.updateStats(studentKey, attempt);
    } catch (e) {
      console.warn('[GamesZoneService] Failed to save attempt locally:', e);
    }
  }

  /**
   * Update student cumulative stats and high scores.
   */
  private static updateStats(studentKey: string, attempt: GamesZoneAttemptRecord): void {
    try {
      const statsKey = `${GAMES_ZONE_STATS_PREFIX}${studentKey}`;
      const raw = localStorage.getItem(statsKey);
      const stats: GamesZoneStats = raw ? JSON.parse(raw) : {
        totalPlays: 0,
        totalCorrect: 0,
        totalQuestions: 0,
        highScores: {},
        lastPlayedAt: '',
      };

      stats.totalPlays += 1;
      stats.totalCorrect += attempt.correctAnswers;
      stats.totalQuestions += attempt.totalQuestions;
      stats.lastPlayedAt = attempt.completedAt;

      const scoreKey = `${attempt.gameId}_${attempt.difficulty}`;
      const currentHigh = stats.highScores[scoreKey] || 0;
      if (attempt.score > currentHigh) {
        stats.highScores[scoreKey] = attempt.score;
      }

      localStorage.setItem(statsKey, JSON.stringify(stats));
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Retrieve high score for a specific game and difficulty.
   */
  public static getPersonalHighScore(
    studentNumber: string,
    gameId: GamesZoneGameId,
    difficulty: GamesZoneDifficulty
  ): number {
    try {
      const studentKey = studentNumber || 'guest';
      const statsKey = `${GAMES_ZONE_STATS_PREFIX}${studentKey}`;
      const raw = localStorage.getItem(statsKey);
      if (!raw) return 0;
      const stats: GamesZoneStats = JSON.parse(raw);
      return stats.highScores[`${gameId}_${difficulty}`] || 0;
    } catch {
      return 0;
    }
  }

  /**
   * Retrieve all recent attempts for a student.
   */
  public static getStudentAttempts(studentNumber: string): GamesZoneAttemptRecord[] {
    try {
      const studentKey = studentNumber || 'guest';
      const storageKey = `${GAMES_ZONE_ATTEMPTS_PREFIX}${studentKey}`;
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  /**
   * Retrieves recent question IDs for student/game/grade/difficulty.
   */
  public static getRecentQuestionIds(
    studentNumber: string = 'guest',
    gameId: GamesZoneGameId,
    gradeId: GradeId,
    difficulty: GamesZoneDifficulty
  ): string[] {
    try {
      const studentKey = studentNumber || 'guest';
      const storageKey = `${GAMES_ZONE_RECENT_QUESTIONS_PREFIX}${studentKey}_${gameId}_${gradeId}_${difficulty}`;
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /**
   * Records newly encountered question IDs into the sliding FIFO window.
   */
  public static recordRecentQuestionIds(
    studentNumber: string = 'guest',
    gameId: GamesZoneGameId,
    gradeId: GradeId,
    difficulty: GamesZoneDifficulty,
    questionIds: string[]
  ): void {
    if (!questionIds || questionIds.length === 0) return;
    try {
      const studentKey = studentNumber || 'guest';
      const storageKey = `${GAMES_ZONE_RECENT_QUESTIONS_PREFIX}${studentKey}_${gameId}_${gradeId}_${difficulty}`;
      const current = this.getRecentQuestionIds(studentKey, gameId, gradeId, difficulty);
      // Prepend newest IDs and deduplicate preserving order
      const combined = [...questionIds, ...current.filter((id) => !questionIds.includes(id))];
      if (combined.length > RECENT_WINDOW_SIZE) {
        combined.length = RECENT_WINDOW_SIZE;
      }
      localStorage.setItem(storageKey, JSON.stringify(combined));
    } catch {
      // Storage unavailable
    }
  }

  /**
   * Resets recent question history for testing or manual refresh.
   */
  public static clearRecentQuestionIds(
    studentNumber: string = 'guest',
    gameId: GamesZoneGameId,
    gradeId: GradeId,
    difficulty: GamesZoneDifficulty
  ): void {
    try {
      const studentKey = studentNumber || 'guest';
      const storageKey = `${GAMES_ZONE_RECENT_QUESTIONS_PREFIX}${studentKey}_${gameId}_${gradeId}_${difficulty}`;
      localStorage.removeItem(storageKey);
    } catch {
      // Storage unavailable
    }
  }
}
