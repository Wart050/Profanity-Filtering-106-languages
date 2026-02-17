# profanity-filter-106

[![CI](https://github.com/Wart050/Profanity-Filtering-106-languages/actions/workflows/ci.yml/badge.svg)](https://github.com/Wart050/Profanity-Filtering-106-languages/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/profanity-filter-106.svg)](https://www.npmjs.com/package/profanity-filter-106)
[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![GitHub Sponsors](https://img.shields.io/github/sponsors/Wart050)](https://github.com/sponsors/Wart050)

**Super fast profanity filter supporting 107 languages.** 22,800+ profanity words across all languages. Zero runtime dependencies. Set-based O(1) word lookups. TypeScript-first with full type declarations. ESM + CommonJS dual export.

Inspired by [washyourmouthoutwithsoap](https://github.com/thisandagain/washyourmouthoutwithsoap) but with 2x the language coverage, better performance, richer API, and TypeScript support.

## Features

- **107 languages** — from Afrikaans to Zulu, 22,800+ words
- **Blazing fast** — `Set`-based O(1) lookups instead of `Array.indexOf` linear scans
- **Lazy loading** — locale data loaded on first use for minimal memory footprint
- **Zero runtime dependencies** — pure TypeScript, no bloat
- **Rich API** — `check()`, `detect()`, `censor()`, `addWords()`, `removeWords()`
- **TypeScript-first** — full type declarations included
- **Dual export** — ESM and CommonJS, works everywhere
- **Customizable** — add/remove words at runtime, custom censor characters

## Installation

```bash
npm install profanity-filter-106
```

## Quick Start

```typescript
import profanity from "profanity-filter-106";

// Check for profanity
profanity.check("hello world", { languages: ["en"] }); // false
profanity.check("what the shit", { languages: ["en"] }); // true

// Censor profanity
profanity.censor("what the shit", { languages: ["en"] }); // 'what the ****'

// Detect with details
profanity.detect("merde alors", { languages: ["fr"] });
// { isProfane: true, languages: ['fr'], matchedWords: ['merde'] }
```

## API Reference

### `new ProfanityFilter(config?)`

Create a custom filter instance. By default, languages are lazy-loaded on first use.

```typescript
import { ProfanityFilter } from "profanity-filter-106";

// Pre-load specific languages for faster first call
const filter = new ProfanityFilter({
  languages: ["en", "fr", "de"],
  customWords: {
    en: ["customBadWord"],
  },
});
```

| Option        | Type                       | Description                                  |
| ------------- | -------------------------- | -------------------------------------------- |
| `languages`   | `string[]`                 | Language codes to pre-load on initialization |
| `customWords` | `Record<string, string[]>` | Custom words to add per locale               |

### `filter.check(text, options?): boolean`

Returns `true` if the text contains profanity.

```typescript
filter.check("some text", { languages: ["en"] }); // false
filter.check("some bad text", { languages: ["en"] }); // true

// Check multiple languages at once
filter.check("merde", { languages: ["en", "fr"] }); // true
```

### `filter.detect(text, options?): DetectResult`

Returns detailed detection results including matched words and languages.

```typescript
const result = filter.detect("shit and merde", { languages: ["en", "fr"] });
// {
//   isProfane: true,
//   languages: ['en', 'fr'],
//   matchedWords: ['shit', 'merde']
// }
```

### `filter.censor(text, options?): string`

Returns the text with profanity replaced.

```typescript
// Default: replace with * characters matching word length
filter.censor("what the shit", { languages: ["en"] });
// 'what the ****'

// Custom character
filter.censor("what the shit", { languages: ["en"], character: "#" });
// 'what the ####'

// Fixed replacement string
filter.censor("what the shit", {
  languages: ["en"],
  replacement: "[REDACTED]",
});
// 'what the [REDACTED]'
```

### `filter.addWords(locale, words): void`

Add custom words to a locale's profanity list at runtime.

```typescript
filter.addWords("en", ["newBadWord", "anotherOne"]);
filter.check("newBadWord", { languages: ["en"] }); // true
```

### `filter.removeWords(locale, words): void`

Remove words from a locale's profanity list at runtime.

```typescript
filter.removeWords("en", ["damn"]);
filter.check("damn", { languages: ["en"] }); // false
```

### `filter.words(locale): string[]`

Get the current word list for a locale.

```typescript
const words = filter.words("en"); // ['ass', 'bastard', ...]
```

### `filter.supported(): LanguageInfo[]`

Get all 107 supported languages.

```typescript
filter.supported();
// [{ code: 'en', name: 'Global English' }, { code: 'fr', name: 'French' }, ...]
```

### `filter.isSupported(locale): boolean`

Check if a language code is supported.

```typescript
filter.isSupported("en"); // true
filter.isSupported("xx"); // false
```

## Supported Languages (107)

| Code    | Language           | Code    | Language            | Code | Language      |
| ------- | ------------------ | ------- | ------------------- | ---- | ------------- |
| `en`    | Global English     | `fr`    | French              | `ja` | Japanese      |
| `en_au` | Australian English | `gl`    | Galician            | `jw` | Javanese      |
| `en_uk` | British English    | `ka`    | Georgian            | `kn` | Kannada       |
| `en_us` | US English         | `de`    | German              | `kk` | Kazakh        |
| `af`    | Afrikaans          | `de_ch` | Swiss German        | `km` | Khmer         |
| `sq`    | Albanian           | `el`    | Greek               | `ko` | Korean        |
| `am`    | Amharic            | `gu`    | Gujarati            | `ku` | Kurdish       |
| `ar`    | Arabic             | `ht`    | Haitian Creole      | `lo` | Lao           |
| `hy`    | Armenian           | `ha`    | Hausa               | `la` | Latin         |
| `as`    | Assamese           | `haw`   | Hawaiian            | `lv` | Latvian       |
| `az`    | Azerbaijani        | `he`    | Hebrew              | `ln` | Lingala       |
| `ba`    | Bashkir            | `hi`    | Hindi               | `lt` | Lithuanian    |
| `eu`    | Basque             | `hu`    | Hungarian           | `lb` | Luxembourgish |
| `be`    | Belarusian         | `is`    | Icelandic           | `mk` | Macedonian    |
| `bn`    | Bengali            | `ig`    | Igbo                | `mg` | Malagasy      |
| `bs`    | Bosnian            | `id`    | Indonesian          | `ms` | Malay         |
| `br`    | Breton             | `it`    | Italian             | `ml` | Malayalam     |
| `bg`    | Bulgarian          | `mt`    | Maltese             | `ro` | Romanian      |
| `my`    | Burmese            | `mi`    | Maori               | `ru` | Russian       |
| `ca`    | Catalan            | `mr`    | Marathi             | `sa` | Sanskrit      |
| `ceb`   | Cebuano            | `mn`    | Mongolian           | `sr` | Serbian       |
| `zh`    | Chinese            | `ne`    | Nepali              | `sn` | Shona         |
| `hr`    | Croatian           | `no`    | Norwegian (Bokmal)  | `sd` | Sindhi        |
| `cs`    | Czech              | `nn`    | Norwegian (Nynorsk) | `si` | Sinhala       |
| `da`    | Danish             | `oc`    | Occitan             | `sk` | Slovak        |
| `nl`    | Dutch              | `pa`    | Punjabi             | `sl` | Slovenian     |
| `et`    | Estonian           | `ps`    | Pashto              | `so` | Somali        |
| `fo`    | Faroese            | `fa`    | Persian             | `es` | Spanish       |
| `fi`    | Finnish            | `pl`    | Polish              | `su` | Sundanese     |
| `sw`    | Swahili            | `tg`    | Tajik               | `tk` | Turkmen       |
| `sv`    | Swedish            | `ta`    | Tamil               | `uk` | Ukrainian     |
| `tl`    | Tagalog            | `tt`    | Tatar               | `ur` | Urdu          |
| `te`    | Telugu             | `th`    | Thai                | `uz` | Uzbek         |
| `bo`    | Tibetan            | `tr`    | Turkish             | `vi` | Vietnamese    |
| `cy`    | Welsh              | `yi`    | Yiddish             | `pt` | Portuguese    |
| `yo`    | Yoruba             | `zu`    | Zulu                |      |               |

## Word List Sources

Word lists are seeded from these open-source projects (with attribution), then expanded with morphological variants:

- **[LDNOOBW](https://github.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words)** — CC-BY-4.0 — 24 languages
- **[Google Profanity Words](https://github.com/coffee-and-fun/google-profanity-words)** — MIT — 5 languages

All 107 languages have populated word lists. Community contributions to improve coverage are welcome!

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to add or improve word lists.

```bash
# Clone
git clone https://github.com/Wart050/Profanity-Filtering-106-languages.git
cd Profanity-Filtering-106-languages

# Install
npm install

# Build
npm run build

# Re-seed word lists from upstream sources
npm run seed
```

## License

[GPL-3.0](LICENSE)

Word list sources are used under their respective licenses (CC-BY-4.0, MIT). See attribution above.
