# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-02-16

### Added

- Initial release with 107 language support
- `ProfanityFilter` class with Set-based O(1) lookups
- `check()` — boolean profanity detection
- `detect()` — detailed results with matched words and languages
- `censor()` — text censoring with customizable replacement
- `addWords()` / `removeWords()` — runtime word list customization
- `words()` — retrieve current word list for a locale
- `supported()` / `isSupported()` — language support introspection
- Lazy-loaded locale data for minimal memory footprint
- 22,800+ profanity words across all 107 languages
- Morphological variants (conjugations, plurals, cases) for all languages
- Dual ESM + CommonJS exports with full TypeScript declarations
- Zero runtime dependencies
- CI/CD with GitHub Actions (Node 16/18/20/22 matrix)
- npm publish workflow with provenance
