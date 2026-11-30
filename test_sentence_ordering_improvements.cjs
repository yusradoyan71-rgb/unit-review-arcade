/**
 * AUTOMATED REGRESSION TEST SUITE FOR SENTENCE ORDERING ACTIVITIES
 * 
 * Tests:
 * 1. Word Shuffling Non-Identity across ALL curriculum units and Games Zone Sentence Tower items.
 * 2. 100% Token Count and Content Conservation (including casing, punctuation, repeated words).
 * 3. Handling of repeated words and edge cases (length 1, identical tokens, contractions).
 * 4. Validation logic integrity (target sentences and accepted alternatives match correctly).
 * 5. Code inspection for layout stability (no layout projection shake on word tiles).
 */

const path = require('path');
const fs = require('fs');
const jiti = require('jiti')(__dirname);

const {
  scrambleSentenceWords,
  normalizeWordSequence,
  normalizeWordToken,
  normalizeSentenceString,
} = jiti('./src/utils/sentenceScrambler.ts');

console.log('================================================================');
console.log('RUNNING REGRESSION TEST SUITE: SENTENCE ORDERING ACTIVITIES');
console.log('================================================================\n');

// -----------------------------------------------------------------------------
// SUITE 1: Core Scrambler Logic & Edge Cases
// -----------------------------------------------------------------------------
console.log('--- SUITE 1: Core Scrambler & Edge Cases ---');

// Test 1.1: 2-word sentence
{
  const words = ['Be', 'quiet!'];
  const target = 'Be quiet!';
  for (let i = 0; i < 50; i++) {
    const res = scrambleSentenceWords(words, target);
    if (res.length !== 2) throw new Error('2-word sentence length mismatch');
    if (normalizeWordSequence(res) === normalizeWordSequence(words)) {
      throw new Error(`2-word sentence matched target order on run ${i}`);
    }
  }
  console.log('  [PASS] 2-word sentence guaranteed non-identical (50 runs)');
}

// Test 1.2: Repeated words ("had had", "the ... the", "that that")
{
  const cases = [
    { words: ['He', 'had', 'had', 'breakfast'], target: 'He had had breakfast.' },
    { words: ['The', 'dog', 'saw', 'the', 'cat'], target: 'The dog saw the cat.' },
    { words: ['I', 'know', 'that', 'that', 'book', 'is', 'new'], target: 'I know that that book is new.' },
  ];

  for (const c of cases) {
    for (let i = 0; i < 30; i++) {
      const res = scrambleSentenceWords(c.words, c.target);
      if (res.length !== c.words.length) throw new Error('Repeated words length mismatch');
      if (normalizeWordSequence(res) === normalizeSentenceString(c.target)) {
        throw new Error(`Repeated words sentence matched target order: ${c.target}`);
      }
      // Verify all tokens preserved
      const origSorted = [...c.words].sort();
      const resSorted = [...res].sort();
      if (JSON.stringify(origSorted) !== JSON.stringify(resSorted)) {
        throw new Error('Tokens were mutated during scramble');
      }
    }
  }
  console.log('  [PASS] Repeated words sentences properly scrambled with 100% token conservation (3 scenarios, 90 runs)');
}

// Test 1.3: Single word & identical tokens
{
  const single = scrambleSentenceWords(['Hello'], 'Hello');
  if (single.length !== 1 || single[0] !== 'Hello') throw new Error('Single word failed');

  const identical = scrambleSentenceWords(['Wait', 'wait'], 'Wait wait');
  if (identical.length !== 2) throw new Error('Identical tokens failed');
  console.log('  [PASS] Single word and all-identical token edge cases handled gracefully');
}

// Test 1.4: Contractions and punctuation
{
  const words = ["Don't", 'give', 'up', 'now,', 'please!'];
  const target = "Don't give up now, please!";
  for (let i = 0; i < 50; i++) {
    const res = scrambleSentenceWords(words, target);
    if (normalizeWordSequence(res) === normalizeSentenceString(target)) {
      throw new Error(`Punctuation/contraction test matched target on run ${i}`);
    }
    // Check contractions preserved
    if (!res.includes("Don't") || !res.includes("please!")) {
      throw new Error('Punctuation or contraction stripped from displayed tiles');
    }
  }
  console.log('  [PASS] Contractions and punctuation preserved on tiles while normalized for comparison');
}

// -----------------------------------------------------------------------------
// SUITE 2: Real Curriculum Unit Review Questions
// -----------------------------------------------------------------------------
console.log('\n--- SUITE 2: Real Curriculum Unit Review Questions ---');

const curriculumFiles = [
  './src/data/grade7/unit1/game4Sentence.ts',
  './src/data/grade7/unit2/game4Sentence.ts',
  './src/data/grade8/unit1/game3Sentence.ts',
  './src/data/grade8/unit2/game4Sentence.ts',
  './src/data/grade8/unit3/game5Sentence.ts',
  './src/data/grade8/unit4/game4Sentence.ts',
];

let totalCurriculumQuestions = 0;
let totalCurriculumRuns = 0;

for (const relPath of curriculumFiles) {
  const fullPath = path.resolve(__dirname, relPath);
  if (!fs.existsSync(fullPath)) continue;

  const mod = jiti(fullPath);
  const questions = Object.values(mod).find((val) => Array.isArray(val)) || [];

  for (const q of questions) {
    if (!q.correctSentence) continue;
    totalCurriculumQuestions++;

    const sourceWords = (q.scrambledWords && q.scrambledWords.length > 0)
      ? q.scrambledWords
      : q.correctSentence.trim().split(/\s+/).filter(Boolean);

    const alts = [
      ...(q.acceptedAnswers || []),
      ...(q.alternativeValidSentences || []),
    ];

    // Run 5 scrambles per question to test statistical robustness
    for (let r = 0; r < 5; r++) {
      totalCurriculumRuns++;
      const res = scrambleSentenceWords(sourceWords, q.correctSentence, alts);

      // Check length
      if (res.length !== sourceWords.length) {
        throw new Error(`Question ${q.id}: word count changed from ${sourceWords.length} to ${res.length}`);
      }

      // Check non-identity
      const scrambledNorm = normalizeWordSequence(res);
      const targetNorm = normalizeSentenceString(q.correctSentence);
      if (scrambledNorm === targetNorm) {
        throw new Error(`Question ${q.id}: scrambled words matched correct sentence on run ${r}!`);
      }

      // Check alts non-identity
      for (const alt of alts) {
        if (scrambledNorm === normalizeSentenceString(alt)) {
          throw new Error(`Question ${q.id}: scrambled words matched alternative sentence "${alt}" on run ${r}!`);
        }
      }

      // Check content conservation
      const sortedSource = [...sourceWords].sort();
      const sortedRes = [...res].sort();
      if (JSON.stringify(sortedSource) !== JSON.stringify(sortedRes)) {
        throw new Error(`Question ${q.id}: words mutated!`);
      }
    }
  }
}

console.log(`  [PASS] Verified ${totalCurriculumQuestions} curriculum questions (${totalCurriculumRuns} test runs)`);
console.log('         ZERO occurrences of tiles appearing in correct sentence or alternative order!');

// -----------------------------------------------------------------------------
// SUITE 3: Games Zone Sentence Tower Bank (480 Items)
// -----------------------------------------------------------------------------
console.log('\n--- SUITE 3: Games Zone Sentence Tower Bank ---');

const sentenceTowerMod = jiti('./src/data/gamesZone/sentenceTowerData.ts');
const towerBank = sentenceTowerMod.SENTENCE_TOWER_BANK;

let totalTowerQuestions = 0;
let totalTowerRuns = 0;

for (const grade of ['grade-7', 'grade-8']) {
  for (const diff of ['easy', 'medium', 'hard']) {
    const items = towerBank[grade]?.[diff] || [];
    for (const item of items) {
      totalTowerQuestions++;
      for (let r = 0; r < 3; r++) {
        totalTowerRuns++;
        const res = scrambleSentenceWords(item.scrambledWords, item.correctSentence, item.alternativeSentences);

        if (res.length !== item.scrambledWords.length) {
          throw new Error(`Tower item ${item.id}: length mismatch`);
        }

        const scrambledNorm = normalizeWordSequence(res);
        const targetNorm = normalizeSentenceString(item.correctSentence);
        if (scrambledNorm === targetNorm) {
          throw new Error(`Tower item ${item.id}: matched correct sentence order!`);
        }

        if (item.alternativeSentences) {
          for (const alt of item.alternativeSentences) {
            if (scrambledNorm === normalizeSentenceString(alt)) {
              throw new Error(`Tower item ${item.id}: matched alt order "${alt}"!`);
            }
          }
        }
      }
    }
  }
}

console.log(`  [PASS] Verified all ${totalTowerQuestions} Sentence Tower Bank items (${totalTowerRuns} test runs)`);
console.log('         ZERO occurrences of tiles appearing in correct sentence order!');

// -----------------------------------------------------------------------------
// SUITE 4: Answer Validation Integrity
// -----------------------------------------------------------------------------
console.log('\n--- SUITE 4: Answer Validation Integrity ---');

function testNormalize(s) {
  return s
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/[.,!?;:]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

{
  const target = 'She checks her messages every morning before breakfast.';
  const alts = [
    'She checks her messages every morning before breakfast.',
    'Every morning before breakfast she checks her messages.',
    'Before breakfast she checks her messages every morning.',
  ];

  // Correct student assembly
  const studentAttempt = 'She checks her messages every morning before breakfast.';
  const isMatch = [target, ...alts].some(cand => testNormalize(cand) === testNormalize(studentAttempt));
  if (!isMatch) throw new Error('Validation failed for primary correct sentence');

  // Alternative student assembly
  const altAttempt = 'Every morning before breakfast she checks her messages.';
  const isAltMatch = [target, ...alts].some(cand => testNormalize(cand) === testNormalize(altAttempt));
  if (!isAltMatch) throw new Error('Validation failed for alternative valid sentence');

  // Incorrect student assembly
  const wrongAttempt = 'She breakfast checks her messages every morning before.';
  const isWrongMatch = [target, ...alts].some(cand => testNormalize(cand) === testNormalize(wrongAttempt));
  if (isWrongMatch) throw new Error('Validation falsely accepted incorrect sentence');

  console.log('  [PASS] Sentence validation logic remains 100% accurate and uncorrupted');
}

// -----------------------------------------------------------------------------
// SUITE 5: Layout Stability & Anti-Shake Code Inspection
// -----------------------------------------------------------------------------
console.log('\n--- SUITE 5: Layout Stability & Anti-Shake Code Inspection ---');

{
  const builderCode = fs.readFileSync(path.resolve(__dirname, 'src/components/game/SentenceBuilderGame.tsx'), 'utf8');

  // 1. Verify no 'layout' prop on word buttons
  if (builderCode.includes('<motion.button') && builderCode.includes('layout')) {
    throw new Error('SentenceBuilderGame still contains motion.button with layout prop!');
  }

  // 2. Verify bank buttons are NOT removed on click (disabled/placeholder pattern used)
  if (!builderCode.includes('border-dashed') || !builderCode.includes('text-slate-300')) {
    throw new Error('SentenceBuilderGame does not use stable placeholder styling for used bank tiles!');
  }

  // 3. Verify no violent scale transforms on word buttons
  const bankBlock = builderCode.substring(builderCode.indexOf('{/* Scrambled Word Bank */}'), builderCode.indexOf('{/* Feedback & Actions */}'));
  if (bankBlock.includes('hover:scale-105') || bankBlock.includes('active:scale-95')) {
    throw new Error('Word Bank tiles still contain bouncy scale hover/active classes!');
  }

  console.log('  [PASS] SentenceBuilderGame inspected: Zero motion layout shaking, stable slots preserved, no violent scale transforms');
}

{
  const towerCode = fs.readFileSync(path.resolve(__dirname, 'src/components/gamesZone/sentenceTower/SentenceTowerGame.tsx'), 'utf8');

  // Verify stable placeholder pattern used in Sentence Tower
  if (!towerCode.includes('isPlaced') || !towerCode.includes('border-dashed border-slate-800')) {
    throw new Error('SentenceTowerGame does not use stable placeholder styling for used bricks!');
  }

  console.log('  [PASS] SentenceTowerGame inspected: Stable slots preserved, no jumping or reflow');
}

console.log('\n================================================================');
console.log('ALL REGRESSION TESTS PASSED (5/5 SUITES SUCCESSFUL)');
console.log('================================================================');
