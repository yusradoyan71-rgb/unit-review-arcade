/**
 * UNIT REVIEW ARCADE — SENTENCE SCRAMBLER UTILITY
 * 
 * Provides robust, non-identical sentence scrambling for all sentence-building activities.
 * Guarantees that the displayed tile order is randomized and never identical to the intended
 * correct sentence order whenever a distinct arrangement is possible.
 */

/**
 * Normalizes a single word token for linguistic comparison.
 * Trims leading/trailing punctuation, normalizes apostrophes, and lowercases.
 */
export function normalizeWordToken(word: string): string {
  if (!word) return '';
  return word
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/^[^a-z0-9']+|[^a-z0-9']+$/gi, '')
    .trim();
}

/**
 * Normalizes a sequence of words into a single comparable string.
 */
export function normalizeWordSequence(words: string[]): string {
  return words
    .map(normalizeWordToken)
    .filter(Boolean)
    .join(' ');
}

/**
 * Normalizes a sentence string into a comparable string.
 */
export function normalizeSentenceString(sentence: string): string {
  if (!sentence) return '';
  return sentence
    .toLowerCase()
    .replace(/['’]/g, "'")
    .replace(/[^a-z0-9' ]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Shuffles an array of words in-place or returns a new shuffled array using Fisher-Yates algorithm.
 */
export function fisherYatesShuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

/**
 * Scrambles an array of words so that:
 * 1. The resulting word order is random.
 * 2. It is guaranteed NOT to be identical to the target correct sentence (or any alternative valid sentences),
 *    whenever a distinct arrangement is possible (length >= 2 and contains at least 2 distinct words).
 * 3. It avoids predictable patterns such as always reversing the sentence (when length > 2 and alternatives exist).
 * 4. Preserves all original word tokens (case, punctuation, and duplicates).
 * 
 * @param words The array of words to scramble.
 * @param targetSentence The correct sentence string (optional).
 * @param alternativeSentences Optional array of alternative accepted sentence strings.
 * @returns Scrambled array of words guaranteed not to match the target sentence order.
 */
export function scrambleSentenceWords(
  words: string[],
  targetSentence?: string,
  alternativeSentences?: string[]
): string[] {
  if (!words || words.length <= 1) {
    return words ? [...words] : [];
  }

  const result = [...words];
  const normTokens = result.map(normalizeWordToken);

  // Check if all tokens are identical (e.g. ["yes", "yes"])
  const firstToken = normTokens[0];
  const allIdentical = normTokens.every((t) => t === firstToken);
  if (allIdentical) {
    return result;
  }

  // Build forbidden normalized sequences
  const forbiddenNormalized = new Set<string>();

  // 1. Target sentence if provided
  if (targetSentence) {
    const targetNorm = normalizeSentenceString(targetSentence);
    if (targetNorm) forbiddenNormalized.add(targetNorm);
  }

  // 2. The original word sequence in order
  const originalSeqNorm = normalizeWordSequence(words);
  if (originalSeqNorm) forbiddenNormalized.add(originalSeqNorm);

  // 3. Alternative valid sentences
  if (alternativeSentences && alternativeSentences.length > 0) {
    for (const alt of alternativeSentences) {
      const altNorm = normalizeSentenceString(alt);
      if (altNorm) forbiddenNormalized.add(altNorm);
    }
  }

  // Reverse sequence for pattern avoidance (if length > 2)
  const targetTokens = targetSentence
    ? targetSentence.split(/\s+/).map(normalizeWordToken).filter(Boolean)
    : normTokens;
  const reverseTargetNorm = [...targetTokens].reverse().join(' ');

  // Try Fisher-Yates with rejection sampling up to 30 attempts
  let bestCandidate: string[] = result;
  let candidateAccepted = false;

  for (let attempt = 0; attempt < 30; attempt++) {
    const candidate = fisherYatesShuffle(result);
    const candidateNorm = normalizeWordSequence(candidate);

    // Must not match any forbidden sentence sequence
    if (forbiddenNormalized.has(candidateNorm)) {
      continue;
    }

    // When length > 2, avoid exact reversal of target if possible
    if (result.length > 2 && candidateNorm === reverseTargetNorm && forbiddenNormalized.size > 0) {
      continue;
    }

    bestCandidate = candidate;
    candidateAccepted = true;
    break;
  }

  if (candidateAccepted) {
    return bestCandidate;
  }

  // Deterministic fallback: Find a pair of distinct words whose swap produces a non-forbidden sequence
  const fallback = [...result];
  for (let i = 0; i < fallback.length; i++) {
    for (let j = i + 1; j < fallback.length; j++) {
      if (normTokens[i] !== normTokens[j]) {
        // Swap
        const testCandidate = [...fallback];
        const temp = testCandidate[i];
        testCandidate[i] = testCandidate[j];
        testCandidate[j] = temp;

        const testNorm = normalizeWordSequence(testCandidate);
        if (!forbiddenNormalized.has(testNorm)) {
          return testCandidate;
        }
      }
    }
  }

  // If every single 2-swap was somehow forbidden (virtually impossible), return any non-identical candidate
  for (let i = 0; i < fallback.length; i++) {
    for (let j = i + 1; j < fallback.length; j++) {
      if (normTokens[i] !== normTokens[j]) {
        const testCandidate = [...fallback];
        const temp = testCandidate[i];
        testCandidate[i] = testCandidate[j];
        testCandidate[j] = temp;
        return testCandidate;
      }
    }
  }

  return fallback;
}
