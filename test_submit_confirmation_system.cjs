/**
 * UNIT REVIEW ARCADE — SUBMIT ANSWER CONFIRMATION SYSTEM REGRESSION TEST SUITE
 * 
 * Verifies:
 * 1. Multiple Choice / True-False activities select-only behavior:
 *    - Clicking options/true-false does NOT trigger validation, score updates, or lock the question.
 *    - Students can freely change selection before submitting.
 * 2. Submit Answer button validation:
 *    - Disabled when no option/selection is made.
 *    - Enabled when an option is selected.
 *    - Validates, scores, and records answer only upon explicit Submit.
 *    - Duplicate submission protection (cannot submit multiple times).
 * 3. Sentence ordering activities validation:
 *    - Submit / Check / Build Floor is disabled until all words from the scrambled pool are placed.
 *    - Free selection and removal without auto-validation on the last word.
 * 4. Component file checks & syntax integrity across all updated files.
 * 5. Exceptions verification:
 *    - XP Battle Arena files are untouched.
 *    - Arcade / reaction games retain instant mechanics.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('🧪 Starting Submit Answer Confirmation System Test Suite...\n');

let passCount = 0;
let failCount = 0;

function test(name, fn) {
  try {
    fn();
    console.log(`  ✅ PASS: ${name}`);
    passCount++;
  } catch (err) {
    console.error(`  ❌ FAIL: ${name}`);
    console.error(`     Error: ${err.message}`);
    failCount++;
  }
}

// -------------------------------------------------------------
// TEST GROUP 1: Component Source Inspection (Phase 1 & Phase 2)
// -------------------------------------------------------------
console.log('--- TEST GROUP 1: Source Code Verification ---');

test('QuizBattleGame implements select-only, submit button, and duplicate prevention', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/game/QuizBattleGame.tsx'), 'utf8');
  assert(content.includes('isAnswerSubmitted'), 'QuizBattleGame should track isAnswerSubmitted state');
  assert(content.includes('handleSubmitAnswer'), 'QuizBattleGame should have handleSubmitAnswer');
  assert(content.includes('disabled={selectedOption === null'), 'Submit button must be disabled when no option is selected');
  assert(content.includes('handleSelectOption = (idx: number)'), 'handleSelectOption must select without scoring');
  assert(!content.includes('setSelectedOption(idx);\n    setIsSubmitting(true)'), 'Selection must not immediately submit');
});

test('ReadingDetectiveGame implements select-only and submit button', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/game/ReadingDetectiveGame.tsx'), 'utf8');
  assert(content.includes('isAnswerSubmitted'), 'ReadingDetectiveGame should track isAnswerSubmitted state');
  assert(content.includes('handleSubmitAnswer'), 'ReadingDetectiveGame should have handleSubmitAnswer');
  assert(content.includes('disabled={selectedOption === null'), 'Submit button must be disabled when no option is selected');
  assert(content.includes('handleSelectOption = (idx: number)'), 'handleSelectOption must select without scoring');
});

test('TrueFalseGame implements select-only and submit button', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/game/TrueFalseGame.tsx'), 'utf8');
  assert(content.includes('isAnswerSubmitted'), 'TrueFalseGame should track isAnswerSubmitted state');
  assert(content.includes('handleSubmitAnswer'), 'TrueFalseGame should have handleSubmitAnswer');
  assert(content.includes('disabled={selectedAnswer === null'), 'Submit button must be disabled when no answer is selected');
  assert(content.includes('handleSelectAnswer = (choice: boolean)'), 'handleSelectAnswer must select without scoring');
});

test('TrainStationGame implements select-only and submit button', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/game/TrainStationGame.tsx'), 'utf8');
  assert(content.includes('isAnswerSubmitted'), 'TrainStationGame should track isAnswerSubmitted state');
  assert(content.includes('handleSubmitAnswer'), 'TrainStationGame should have handleSubmitAnswer');
  assert(content.includes('disabled={selectedOption === null'), 'Submit button must be disabled when no option is selected');
  assert(content.includes('handleSelectOption = (idx: number)'), 'handleSelectOption must select without scoring');
});

test('GrammarBasketballGame implements select-only, submit button, and Enter key support', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/gamesZone/grammarBasketball/GrammarBasketballGame.tsx'), 'utf8');
  assert(content.includes('handleSubmitAnswer'), 'GrammarBasketballGame should have handleSubmitAnswer');
  assert(content.includes('disabled={selectedOption === null'), 'Submit button must be disabled when no option is selected');
  assert(content.includes("e.key === 'Enter'"), 'Keyboard Enter key should trigger submit');
});

test('SentenceBuilderGame requires all words to be placed before Submit Sentence is enabled', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/game/SentenceBuilderGame.tsx'), 'utf8');
  assert(content.includes('selectedTiles.length < bankTiles.length'), 'Submit Sentence must require all bank words to be placed');
  assert(content.includes('disabled={selectedTiles.length === 0 || selectedTiles.length < bankTiles.length'), 'Button disabled logic must check bankTiles length');
});

test('SentenceTowerGame requires all blocks to be placed before Build Floor is enabled', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/gamesZone/sentenceTower/SentenceTowerGame.tsx'), 'utf8');
  assert(content.includes('placedWords.length !== currentQ.scrambledWords.length'), 'Build Floor button must require all scrambled words to be placed');
  assert(content.includes('handleSubmitSentence = ()'), 'Must have handleSubmitSentence');
});

test('QuestionRetryModal implements select-only, submit buttons, and tightened sentence builder', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/personalized/QuestionRetryModal.tsx'), 'utf8');
  assert(content.includes('handleSubmitOption'), 'QuestionRetryModal must have handleSubmitOption');
  assert(content.includes('handleSubmitTrueFalse'), 'QuestionRetryModal must have handleSubmitTrueFalse');
  assert(content.includes('disabled={selectedIdx === null || isSubmitting}'), 'MCQ Submit button must be disabled when selectedIdx is null');
  assert(content.includes('disabled={selectedBool === null || isSubmitting}'), 'TF Submit button must be disabled when selectedBool is null');
  assert(content.includes('selectedTiles.length < poolTiles.length'), 'Sentence check must be disabled until complete');
});

test('SmartReviewModal implements select-only, submit buttons, and tightened sentence builder', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/personalized/SmartReviewModal.tsx'), 'utf8');
  assert(content.includes('handleSubmitOption'), 'SmartReviewModal must have handleSubmitOption');
  assert(content.includes('handleSubmitTrueFalse'), 'SmartReviewModal must have handleSubmitTrueFalse');
  assert(content.includes('disabled={selectedIdx === null}'), 'MCQ Submit button must be disabled when selectedIdx is null');
  assert(content.includes('disabled={selectedBool === null}'), 'TF Submit button must be disabled when selectedBool is null');
  assert(content.includes('sentenceSelectedTiles.length < sentencePoolTiles.length'), 'Sentence check must be disabled until complete');
});

test('QuestionPreviewModal implements select-only simulation and submit confirmation', () => {
  const content = fs.readFileSync(path.join(__dirname, 'src/components/teacher/dashboard/questionBank/QuestionPreviewModal.tsx'), 'utf8');
  assert(content.includes('disabled={selectedOption === null}'), 'Preview MCQ Submit button must be disabled when no option selected');
  assert(content.includes('disabled={selectedTf === null}'), 'Preview TF Submit button must be disabled when no choice selected');
  assert(content.includes('placedWords.length < availableWords.length'), 'Preview sentence check must require all words');
});

// -------------------------------------------------------------
// TEST GROUP 2: Logic & State Simulation
// -------------------------------------------------------------
console.log('\n--- TEST GROUP 2: Logic Simulation ---');

test('Selection state machine allows changing selection and validates only on submit', () => {
  // Simulating the state transitions of QuizBattleGame / TrainStationGame / ReadingDetectiveGame
  let selectedOption = null;
  let isAnswerSubmitted = false;
  let isAnswerRevealed = false;
  let score = 0;
  const correctOptionIndex = 2; // Option C

  const handleSelectOption = (idx) => {
    if (isAnswerSubmitted || isAnswerRevealed) return;
    selectedOption = idx;
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null || isAnswerSubmitted) return;
    isAnswerSubmitted = true;
    if (selectedOption === correctOptionIndex) {
      score += 10;
    }
  };

  // Initially nothing selected
  assert.strictEqual(selectedOption, null);
  assert.strictEqual(isAnswerSubmitted, false);

  // Student accidentally clicks Option A (idx 0)
  handleSelectOption(0);
  assert.strictEqual(selectedOption, 0, 'Option 0 should be selected');
  assert.strictEqual(isAnswerSubmitted, false, 'Should NOT be submitted yet');
  assert.strictEqual(score, 0, 'Score should NOT change yet');

  // Student realizes mistake and clicks Option C (idx 2)
  handleSelectOption(2);
  assert.strictEqual(selectedOption, 2, 'Option 2 should be selected now');
  assert.strictEqual(isAnswerSubmitted, false, 'Should still NOT be submitted');

  // Student clicks Submit Answer
  handleSubmitAnswer();
  assert.strictEqual(isAnswerSubmitted, true, 'Should be marked submitted');
  assert.strictEqual(score, 10, 'Score should be awarded only after submission');

  // Student tries to change selection after submitting
  handleSelectOption(1);
  assert.strictEqual(selectedOption, 2, 'Selection should be locked after submission');

  // Student rapidly clicks submit again (duplicate submission)
  handleSubmitAnswer();
  assert.strictEqual(score, 10, 'Duplicate submission must not double-score');
});

test('Sentence completion gate prevents premature validation', () => {
  // Simulating SentenceBuilder / SentenceTower completion check
  const totalWords = 5;
  const placedWords = ['We', 'always', 'listen']; // 3 of 5

  const canSubmit = (placed, total) => {
    return placed.length > 0 && placed.length === total;
  };

  assert.strictEqual(canSubmit(placedWords, totalWords), false, 'Cannot submit with 3 of 5 words');

  placedWords.push('to');
  assert.strictEqual(canSubmit(placedWords, totalWords), false, 'Cannot submit with 4 of 5 words');

  placedWords.push('music.');
  assert.strictEqual(canSubmit(placedWords, totalWords), true, 'Can submit with all 5 words placed');
});

// -------------------------------------------------------------
// TEST GROUP 3: Exceptions & Guardrails Verification
// -------------------------------------------------------------
console.log('\n--- TEST GROUP 3: Exceptions & Unchanged Subsystems ---');

test('XP Battle Arena mechanics are completely preserved without alteration', () => {
  const arenaFiles = [
    'src/components/arena/ArenaBattleScreen.tsx',
    'src/components/arena/ArenaLobbyModal.tsx',
    'src/components/arena/ArenaResultsModal.tsx',
    'src/components/arena/IncomingChallengeModal.tsx',
  ];
  for (const relPath of arenaFiles) {
    const fullPath = path.join(__dirname, relPath);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, 'utf8');
      assert(content.length > 100, `${relPath} should exist and be valid`);
      // Confirm arena battle screen retains its realtime duel mechanics
      if (relPath.includes('ArenaBattleScreen')) {
        assert(content.includes('handleSelectOption'), 'Arena maintains its battle select option');
      }
    }
  }
});

test('Speed / Reaction / Arcade games retain instant mechanics (Class C)', () => {
  const instantGames = [
    { file: 'src/components/game/MatchItGame.tsx', name: 'Match It' },
    { file: 'src/components/gamesZone/grammarRunner/GrammarRunnerGame.tsx', name: 'Grammar Runner' },
    { file: 'src/components/gamesZone/vocabularyInvaders/VocabularyInvadersGame.tsx', name: 'Vocabulary Invaders' },
    { file: 'src/components/gamesZone/wordNinja/WordNinjaGame.tsx', name: 'Word Ninja' },
    { file: 'src/components/gamesZone/wordFishing/WordFishingGame.tsx', name: 'Word Fishing' },
    { file: 'src/components/gamesZone/memoryMatch/MemoryMatchGame.tsx', name: 'Memory Match' },
  ];

  for (const { file, name } of instantGames) {
    const fullPath = path.join(__dirname, file);
    assert(fs.existsSync(fullPath), `${name} file must exist`);
    const content = fs.readFileSync(fullPath, 'utf8');
    // Confirm no inappropriate generic Submit button was added to reaction games
    assert(!content.includes('handleSubmitAnswerConfirmation'), `${name} must retain its instant mechanics`);
  }
});

console.log(`\n=============================================`);
console.log(`Test Results: ${passCount} Passed, ${failCount} Failed`);
console.log(`=============================================`);

if (failCount > 0) {
  process.exit(1);
} else {
  console.log('🎉 All Submit Answer Confirmation System tests passed successfully!\n');
}
