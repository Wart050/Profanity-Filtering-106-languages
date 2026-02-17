/**
 * Normalize text for profanity matching.
 * - Converts to lowercase
 * - Applies Unicode NFC normalization
 * - Collapses whitespace to single spaces
 * - Trims leading/trailing whitespace
 */
export function normalize(text: string): string {
  return text.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();
}

/**
 * Tokenize text into candidate words for profanity matching.
 *
 * Produces two sets of tokens for each whitespace-delimited word:
 * 1. The raw lowercased token (preserves internal punctuation)
 * 2. A stripped version with leading/trailing punctuation removed
 *
 * This catches both "shit!" (punctuation-suffixed) and exact matches.
 * Duplicates are filtered via Set for efficiency.
 */
export function tokenize(text: string): string[] {
  const normalized = normalize(text);
  if (normalized.length === 0) return [];

  const rawTokens = normalized.split(" ");
  const tokenSet = new Set<string>();

  for (const token of rawTokens) {
    if (token.length === 0) continue;

    // Add the raw token
    tokenSet.add(token);

    // Strip leading/trailing punctuation and add if different
    const stripped = token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    if (stripped.length > 0 && stripped !== token) {
      tokenSet.add(stripped);
    }
  }

  return Array.from(tokenSet);
}
