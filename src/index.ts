/**
 * profanity-filter-106
 *
 * Super fast profanity filter supporting 107 languages.
 * Zero runtime dependencies. Set-based O(1) lookups.
 *
 * @example
 * ```ts
 * // Default singleton (lazy-loads all languages on first use)
 * import profanity from 'profanity-filter-106';
 *
 * profanity.check('hello world', { languages: ['en'] }); // false
 * profanity.censor('bad text here', { languages: ['en'] }); // 'bad **** here'
 *
 * // Or create a custom instance with specific languages
 * import { ProfanityFilter } from 'profanity-filter-106';
 *
 * const filter = new ProfanityFilter({ languages: ['en', 'fr', 'de'] });
 * filter.check('some text', { languages: ['en'] });
 * ```
 *
 * @packageDocumentation
 */

export { ProfanityFilter } from "./filter";
export type {
  ProfanityFilterConfig,
  CheckOptions,
  DetectOptions,
  DetectResult,
  CensorOptions,
  LanguageInfo,
} from "./types";

// Export utility functions for advanced usage
export { normalize, tokenize } from "./utils";

// Default singleton instance — lazy-loads locales on first use
import { ProfanityFilter } from "./filter";

/**
 * Pre-configured singleton instance of ProfanityFilter.
 *
 * Locales are lazy-loaded on first use: if you call `check()` without
 * specifying languages, all 107 locales will be loaded. For better
 * performance, specify the languages you need.
 *
 * @example
 * ```ts
 * import profanity from 'profanity-filter-106';
 * profanity.check('hello', { languages: ['en'] });
 * ```
 */
export const profanity = new ProfanityFilter();
export default profanity;
