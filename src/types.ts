/**
 * Configuration options for creating a ProfanityFilter instance.
 */
export interface ProfanityFilterConfig {
  /** Language codes to load on initialization. If omitted, languages are loaded lazily on first use. */
  languages?: string[];
  /** Custom words to add per locale on initialization. */
  customWords?: Record<string, string[]>;
}

/**
 * Options for the `check()` method.
 */
export interface CheckOptions {
  /** Language codes to check against. Defaults to all loaded languages. */
  languages?: string[];
}

/**
 * Options for the `detect()` method.
 */
export interface DetectOptions {
  /** Language codes to check against. Defaults to all loaded languages. */
  languages?: string[];
}

/**
 * Result returned by the `detect()` method.
 */
export interface DetectResult {
  /** Whether any profanity was found. */
  isProfane: boolean;
  /** Language codes in which profanity was found. */
  languages: string[];
  /** The matched profane words. */
  matchedWords: string[];
}

/**
 * Options for the `censor()` method.
 */
export interface CensorOptions {
  /** Language codes to check against. Defaults to all loaded languages. */
  languages?: string[];
  /** Fixed replacement string (e.g. "***"). If set, overrides `character`. */
  replacement?: string;
  /** Character used to replace each letter of matched words. Defaults to '*'. */
  character?: string;
}

/**
 * Metadata for a supported language.
 */
export interface LanguageInfo {
  /** ISO 639 language code (e.g. "en", "en_au", "fr"). */
  code: string;
  /** Human-readable name (e.g. "Global English", "French"). */
  name: string;
}
