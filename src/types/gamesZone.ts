/**
 * UNIT REVIEW ARCADE — GAMES ZONE TYPES (PHASE 7A)
 * Version: 7.0.0
 * 
 * Modular architectural definitions for the standalone Games Zone:
 * - Word Ninja
 * - Grammar Runner
 * - Word Fishing
 * - Sentence Tower
 * + Extensible foundation for the upcoming 10 games.
 */

import type { GradeId } from './schema';

export type GamesZoneGameId =
  | 'word_ninja'
  | 'grammar_runner'
  | 'word_fishing'
  | 'sentence_tower'
  | 'grammar_basketball'
  | 'vocabulary_invaders'
  | 'wordle_english'
  | 'word_connect'
  | 'memory_match';

export type GamesZoneDifficulty = 'easy' | 'medium' | 'hard';

export type GamesZoneCategory = 'vocabulary' | 'grammar' | 'collocations' | 'syntax';

export interface GamesZoneHowToPlay {
  objective: string;
  controls: string;
  smartboardTip: string;
  rules: string[];
}

export interface GamesZoneGameMetadata {
  id: GamesZoneGameId;
  title: string;
  tagline: string;
  category: GamesZoneCategory;
  categoryLabel: string;
  iconName: string;
  accentColor: string;
  accentGradient: string;
  badgeColor: string;
  isUnlocked: boolean;
  howToPlay: GamesZoneHowToPlay;
}

// ---------------------------------------------------------------------------
// QUESTION MODELS FOR THE FIRST 4 GAMES
// ---------------------------------------------------------------------------

/**
 * Word Ninja Target:
 * Slicing / clicking moving words that match prompt
 */
export interface WordNinjaItem {
  id: string;
  prompt: string;                  // e.g. "Find the synonym of 'Huge'" or "Slice the Past Tense of 'Catch'"
  promptType: 'meaning' | 'synonym' | 'antonym' | 'past_tense' | 'spelling' | 'category';
  correctWord: string;             // The target to slice
  distractorWords: string[];       // 2 to 4 distractors moving on screen
  explanation?: string;
  contentVersion?: number;
}

/**
 * Grammar Runner Question:
 * 3-lane road obstacle challenge with grammar gates
 */
export interface GrammarRunnerItem {
  id: string;
  sentencePrompt: string;          // e.g. "She _____ to the library every Friday afternoon."
  laneOptions: [string, string, string]; // Exactly 3 lane choices (Left, Center, Right)
  correctLaneIndex: 0 | 1 | 2;     // 0 = Left, 1 = Center, 2 = Right
  grammarTopic: string;            // e.g. "Present Simple / 3rd Person"
  explanation?: string;
  contentVersion?: number;
}

/**
 * Word Fishing Question:
 * Fish swimming across the pond carrying words; hook the right one
 */
export interface WordFishingItem {
  id: string;
  cluePrompt: string;              // e.g. "Hook the word that means 'A doctor for animals'"
  clueCategory: string;            // e.g. "Occupations", "Adjectives", "British English"
  targetWord: string;              // The correct fish
  distractorWords: string[];       // 3 to 5 swimming distractors
  explanation?: string;
  contentVersion?: number;
}

/**
 * Sentence Tower Question:
 * Unscramble blocks to build another floor of the tower
 */
export interface SentenceTowerItem {
  id: string;
  scrambledWords: string[];
  correctSentence: string;
  alternativeSentences?: string[];
  themeOrTopic: string;
  explanation?: string;
  contentVersion?: number;
}

/**
 * Grammar Basketball Question:
 * Multiple-choice grammar prompt unlocking interactive basketball free-throw shot
 */
export interface GrammarBasketballItem {
  id: string;
  prompt: string;                  // e.g. "We _____ to Bodrum last summer and swam every day."
  options: string[];               // 3 or 4 answer choices
  correctOptionIndex: number;      // 0-based index of correct option
  grammarTopic: string;            // e.g. "Simple Past Tense"
  explanation?: string;            // Pedagogical feedback explanation
  contentVersion?: number;
}

/**
 * Vocabulary Invaders Question:
 * Clue/prompt targeted at descending alien vessels carrying candidate words
 */
export interface VocabularyInvadersItem {
  id: string;
  prompt: string;                  // e.g. "Target the word that means 'A friend who always tells the truth'"
  targetWord: string;              // The correct target word
  distractorWords: string[];       // 2 to 3 descending distractors
  wordCategory: string;            // e.g. "Friendship Traits", "Natural Disasters"
  explanation?: string;            // Pedagogical feedback explanation
  contentVersion?: number;
}

/**
 * Wordle English Item:
 * 6-attempt interactive word guessing with colored tile feedback
 */
export interface WordleEnglishItem {
  id: string;
  word: string;                    // Target word in uppercase (4, 5, or 6 letters)
  clue: string;                    // Contextual English clue or definition prompt
  turkishMeaning: string;          // Turkish translation / definition
  exampleSentence: string;         // Example sentence using target word
  category: string;                // e.g. "Feelings", "Sports", "Nature"
  explanation?: string;            // Pedagogical feedback explanation
  contentVersion?: number;
}

/**
 * Word Connect Puzzle:
 * Circular letter wheel with drag/tap connections to fill word slots
 */
export interface WordConnectTargetWord {
  word: string;                    // Target word in uppercase
  turkishMeaning: string;          // Turkish translation / definition
}

export interface WordConnectPuzzle {
  id: string;
  availableLetters: string[];      // Letters on circular wheel in uppercase
  targetWords: WordConnectTargetWord[]; // Words strictly formable from availableLetters
  category: string;                // e.g. "Friendship", "Kitchen", "Wild Animals"
  theme: string;                   // Visual / pedagogical theme
  explanation?: string;
  contentVersion?: number;
}

/**
 * Memory Match Model (Phase 11):
 * Interactive pair-matching memory game with:
 * - Mode A: Word & Meaning (English word <-> Turkish meaning)
 * - Mode B: Word & Definition (English word <-> English definition)
 * - Mode C: Word & Picture (English word <-> Visual icon/illustration)
 * 
 * Separates game mechanics from content to support future Activity Creator.
 */
export type MemoryMatchMode = 'word_meaning' | 'word_definition' | 'word_picture';

export interface MemoryMatchPair {
  pairId: string;                  // Unique pair identifier, e.g. "p_g7_e_01_1"
  leftText: string;                // English target word (e.g. "generous")
  rightText: string;               // Turkish meaning, English definition, or picture label
  mode: MemoryMatchMode;
  grade: GradeId;
  difficulty: GamesZoneDifficulty;
  topic: string;                   // e.g. "Personality", "Wild Animals", "Kitchen"
  imageRef?: string;               // Reusable offline vector asset key for mode 'word_picture'
  explanation?: string;
}

export interface MemoryMatchSet {
  id: string;                      // Unique set identifier, e.g. "mm_g7_e_01"
  grade: GradeId;
  difficulty: GamesZoneDifficulty;
  mode: MemoryMatchMode;
  topic: string;
  pairs: MemoryMatchPair[];        // 4 pairs (Easy), 6 pairs (Medium), 8 pairs (Hard)
  contentVersion?: number;
}

// ---------------------------------------------------------------------------
// DATA BANK SCHEMAS
// ---------------------------------------------------------------------------

export type WordNinjaBank = Record<GradeId, Record<GamesZoneDifficulty, WordNinjaItem[]>>;
export type GrammarRunnerBank = Record<GradeId, Record<GamesZoneDifficulty, GrammarRunnerItem[]>>;
export type WordFishingBank = Record<GradeId, Record<GamesZoneDifficulty, WordFishingItem[]>>;
export type SentenceTowerBank = Record<GradeId, Record<GamesZoneDifficulty, SentenceTowerItem[]>>;
export type GrammarBasketballBank = Record<GradeId, Record<GamesZoneDifficulty, GrammarBasketballItem[]>>;
export type VocabularyInvadersBank = Record<GradeId, Record<GamesZoneDifficulty, VocabularyInvadersItem[]>>;
export type WordleEnglishBank = Record<GradeId, Record<GamesZoneDifficulty, WordleEnglishItem[]>>;
export type WordConnectBank = Record<GradeId, Record<GamesZoneDifficulty, WordConnectPuzzle[]>>;
export type MemoryMatchBank = Record<GradeId, Record<GamesZoneDifficulty, MemoryMatchSet[]>>;

// ---------------------------------------------------------------------------
// SESSION & TELEMETRY SCHEMAS
// ---------------------------------------------------------------------------

export interface GamesZoneQuestionOutcome {
  answerId?: string;
  questionId: string;
  parentQuestionId?: string;
  word?: string;
  questionOrder: number;
  questionPrompt: string;
  studentResponse: string;
  correctAnswer: string;
  isCorrect: boolean;
  timeSpentSeconds?: number;
  timestamp?: string;
}

export interface GamesZoneAttemptRecord {
  attemptId: string;
  gameId: GamesZoneGameId;
  gameTitle: string;
  studentNumber: string;
  class?: string;
  gradeId: GradeId;
  difficulty: GamesZoneDifficulty;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracyPercentage: number;
  xpEarned: number;
  seasonXp?: number;
  totalXp?: number;
  firstCorrectCount?: number;
  recoveryCorrectCount?: number;
  alreadyMasteredCount?: number;
  xpPolicyVersion?: string;
  coinsEarned?: number;
  durationSeconds: number;
  completedAt: string;
  questionOutcomes?: GamesZoneQuestionOutcome[];
}

export interface GamesZoneLeaderboardEntry {
  rank: number;
  displayName: string;
  studentNumber: string;
  gameId: GamesZoneGameId;
  difficulty: GamesZoneDifficulty;
  highScore: number;
  totalPlays: number;
}

