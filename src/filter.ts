import { readFileSync } from "fs";
import { join } from "path";
import { normalize, tokenize } from "./utils";
import type {
  ProfanityFilterConfig,
  CheckOptions,
  DetectOptions,
  DetectResult,
  CensorOptions,
  LanguageInfo,
} from "./types";

// Resolve data directory relative to this file (works in both src/ dev and dist/ prod)
const DATA_DIR = join(__dirname, "..", "data");

/** Language metadata: code → display name */
let _meta: Record<string, string> | null = null;

function getMeta(): Record<string, string> {
  if (!_meta) {
    const raw = readFileSync(join(DATA_DIR, "meta.json"), "utf-8");
    _meta = JSON.parse(raw) as Record<string, string>;
  }
  return _meta;
}

/**
 * Load a word list from disk for a given locale code.
 * Returns an empty array if the file doesn't exist.
 */
function loadWordList(code: string): string[] {
  try {
    const raw = readFileSync(join(DATA_DIR, `${code}.json`), "utf-8");
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

/**
 * High-performance profanity filter supporting 107 languages.
 *
 * Uses Set-based lookups (O(1) per token) and lazy-loads locale data
 * on first use for minimal memory footprint.
 *
 * @example
 * ```ts
 * import { ProfanityFilter } from 'profanity-filter-106';
 *
 * const filter = new ProfanityFilter();
 * filter.check('some text', { languages: ['en'] }); // true/false
 * filter.censor('some text', { languages: ['en'] }); // 's*** text'
 * ```
 */
export class ProfanityFilter {
  /** Cached word sets per locale. Key = locale code, Value = Set of profane words. */
  private wordSets: Map<string, Set<string>> = new Map();

  /** Set of all locale codes that have been loaded into memory. */
  private loadedLocales: Set<string> = new Set();

  constructor(config?: ProfanityFilterConfig) {
    // Pre-load requested languages
    if (config?.languages) {
      for (const lang of config.languages) {
        this.ensureLoaded(lang);
      }
    }

    // Add custom words
    if (config?.customWords) {
      for (const [locale, words] of Object.entries(config.customWords)) {
        this.addWords(locale, words);
      }
    }
  }

  /**
   * Ensure a locale's word list is loaded into memory.
   * No-op if already loaded. Creates an empty Set for unknown locales.
   */
  private ensureLoaded(code: string): Set<string> {
    if (!this.wordSets.has(code)) {
      const words = loadWordList(code);
      this.wordSets.set(code, new Set(words.map((w) => w.toLowerCase())));
      this.loadedLocales.add(code);
    }
    return this.wordSets.get(code)!;
  }

  /**
   * Get the list of locale codes to check against.
   * If specific languages are requested, use those.
   * Otherwise, use all loaded languages (or load all supported if none loaded yet).
   */
  private resolveLanguages(requested?: string[]): string[] {
    if (requested && requested.length > 0) {
      return requested;
    }
    // If no languages loaded yet, load all supported
    if (this.loadedLocales.size === 0) {
      const meta = getMeta();
      for (const code of Object.keys(meta)) {
        this.ensureLoaded(code);
      }
    }
    return Array.from(this.loadedLocales);
  }

  // ─── Public API ──────────────────────────────────────────────

  /**
   * Check if text contains profanity.
   *
   * @param text - The text to check.
   * @param options - Optional: specify which languages to check against.
   * @returns `true` if profanity is detected, `false` otherwise.
   *
   * @example
   * ```ts
   * filter.check('hello world', { languages: ['en'] }); // false
   * filter.check('damn it', { languages: ['en'] });      // true
   * ```
   */
  check(text: string, options?: CheckOptions): boolean {
    const languages = this.resolveLanguages(options?.languages);
    const tokens = tokenize(text);

    for (const lang of languages) {
      const wordSet = this.ensureLoaded(lang);
      if (wordSet.size === 0) continue;

      for (const token of tokens) {
        if (wordSet.has(token)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Detect profanity in text with detailed results.
   *
   * @param text - The text to analyze.
   * @param options - Optional: specify which languages to check against.
   * @returns Detailed detection result with matched words and languages.
   *
   * @example
   * ```ts
   * const result = filter.detect('some naughty text', { languages: ['en', 'fr'] });
   * // { isProfane: true, languages: ['en'], matchedWords: ['naughty'] }
   * ```
   */
  detect(text: string, options?: DetectOptions): DetectResult {
    const languages = this.resolveLanguages(options?.languages);
    const tokens = tokenize(text);
    const matchedWords = new Set<string>();
    const matchedLangs = new Set<string>();

    for (const lang of languages) {
      const wordSet = this.ensureLoaded(lang);
      if (wordSet.size === 0) continue;

      for (const token of tokens) {
        if (wordSet.has(token)) {
          matchedWords.add(token);
          matchedLangs.add(lang);
        }
      }
    }

    return {
      isProfane: matchedWords.size > 0,
      languages: Array.from(matchedLangs),
      matchedWords: Array.from(matchedWords),
    };
  }

  /**
   * Censor profanity in text by replacing matched words.
   *
   * @param text - The text to censor.
   * @param options - Optional: configure replacement behavior and languages.
   * @returns The censored text.
   *
   * @example
   * ```ts
   * filter.censor('what the hell', { languages: ['en'] });
   * // 'what the ****'
   *
   * filter.censor('what the hell', { languages: ['en'], replacement: '[REDACTED]' });
   * // 'what the [REDACTED]'
   *
   * filter.censor('what the hell', { languages: ['en'], character: '#' });
   * // 'what the ####'
   * ```
   */
  censor(text: string, options?: CensorOptions): string {
    const languages = this.resolveLanguages(options?.languages);
    const char = options?.character ?? "*";
    const fixedReplacement = options?.replacement;

    // Build a combined set of all profane words from requested locales
    const allProfane = new Set<string>();
    for (const lang of languages) {
      const wordSet = this.ensureLoaded(lang);
      for (const w of wordSet) {
        allProfane.add(w);
      }
    }

    if (allProfane.size === 0) return text;

    // Process word by word, preserving original spacing and punctuation
    const normalized = text.normalize("NFC");

    // Split into words and separators so we can reconstruct exactly
    const parts = normalized.split(/(\s+)/);

    const result: string[] = [];
    for (const part of parts) {
      // If it's whitespace, keep it
      if (/^\s+$/.test(part)) {
        result.push(part);
        continue;
      }

      // Extract leading/trailing punctuation
      const leadMatch = part.match(
        /^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}]*)$/u,
      );
      if (!leadMatch) {
        result.push(part);
        continue;
      }

      const [, leadPunct, core, trailPunct] = leadMatch;
      const lowerCore = core.toLowerCase();

      if (allProfane.has(lowerCore) || allProfane.has(part.toLowerCase())) {
        const replacement = fixedReplacement ?? char.repeat(core.length);
        result.push(leadPunct + replacement + trailPunct);
      } else {
        result.push(part);
      }
    }

    return result.join("");
  }

  /**
   * Add custom words to a locale's profanity list at runtime.
   *
   * @param locale - Language code (e.g. 'en').
   * @param words - Array of words to add.
   *
   * @example
   * ```ts
   * filter.addWords('en', ['customBadWord', 'anotherOne']);
   * filter.check('customBadWord'); // true
   * ```
   */
  addWords(locale: string, words: string[]): void {
    const wordSet = this.ensureLoaded(locale);
    for (const word of words) {
      wordSet.add(word.toLowerCase());
    }
  }

  /**
   * Remove words from a locale's profanity list at runtime.
   *
   * @param locale - Language code (e.g. 'en').
   * @param words - Array of words to remove.
   *
   * @example
   * ```ts
   * filter.removeWords('en', ['damn']); // "damn" is no longer flagged
   * ```
   */
  removeWords(locale: string, words: string[]): void {
    const wordSet = this.ensureLoaded(locale);
    for (const word of words) {
      wordSet.delete(word.toLowerCase());
    }
  }

  /**
   * Get the raw word list for a locale.
   *
   * @param locale - Language code (e.g. 'en').
   * @returns Array of profane words for that locale.
   */
  words(locale: string): string[] {
    const wordSet = this.ensureLoaded(locale);
    return Array.from(wordSet);
  }

  /**
   * Get all supported languages with their codes and display names.
   *
   * @returns Array of `{ code, name }` objects for all 107 supported languages.
   *
   * @example
   * ```ts
   * filter.supported();
   * // [{ code: 'en', name: 'Global English' }, { code: 'fr', name: 'French' }, ...]
   * ```
   */
  supported(): LanguageInfo[] {
    const meta = getMeta();
    return Object.entries(meta).map(([code, name]) => ({ code, name }));
  }

  /**
   * Check if a specific language code is supported.
   *
   * @param locale - Language code to check.
   * @returns `true` if the locale is supported.
   */
  isSupported(locale: string): boolean {
    const meta = getMeta();
    return locale in meta;
  }
}
