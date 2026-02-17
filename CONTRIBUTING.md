# Contributing to profanity-filter-106

Thank you for your interest in contributing! This project supports 107 languages and community contributions to improve word lists are very welcome.

## Adding or Updating Word Lists

Word lists are stored as JSON arrays in the `data/` directory, one file per language code.

### Steps

1. **Fork** the repository and clone it locally.

2. **Find your language file** in `data/`. For example, `data/ro.json` for Romanian.

3. **Edit the JSON file** — add profane words as lowercase strings in the array:

   ```json
   ["existing_word", "new_word_1", "new_word_2"]
   ```

4. **Guidelines for word lists:**
   - All words must be **lowercase**
   - Keep the array **sorted alphabetically** (run `sort` on the array)
   - Include common profanity, slurs, and obscenities in that language
   - **Do not include** words that are commonly used in non-profane contexts (avoid false positives)
   - **Do not include** proper nouns, brand names, or politically charged terms that aren't profanity
   - Prefer the most common spelling/form of each word
   - Include common variations (e.g., with/without accents) only when both are widely used

5. **Verify your changes build:**

   ```bash
   npm install
   npm run build
   ```

6. **Submit a Pull Request** with:
   - The language code(s) you updated
   - A brief note about the number of words added
   - Confirmation that you are a native/fluent speaker of the language

### Quality Standards

- **No machine translations** — word lists must be curated by native or fluent speakers
- **Minimize false positives** — a word should only be in the list if it would reasonably be considered profane in normal usage
- **Respect cultural context** — what's profane varies by culture; use your judgment as a native speaker
- **Keep it simple** — we're building a basic word-match filter, not a context-aware NLP system

## Development

```bash
# Install dependencies
npm install

# Build the TypeScript source
npm run build

# Re-seed word lists from LDNOOBW and Google Profanity Words
npm run seed
```

### Project Structure

```
├── data/              # Per-locale JSON word lists (107 files)
│   ├── meta.json      # Language code → display name mapping
│   ├── en.json        # English profanity list
│   ├── fr.json        # French profanity list
│   └── ...            # 107 language files total
├── src/
│   ├── index.ts       # Main entry point + singleton export
│   ├── filter.ts      # ProfanityFilter class
│   ├── types.ts       # TypeScript interfaces
│   └── utils.ts       # normalize() and tokenize() helpers
├── scripts/           # Seed scripts for downloading word lists
└── .github/workflows/ # CI/CD
```

## Code of Conduct

Be respectful and constructive. This project deals with profanity data, but our interactions should be professional.

## License

By contributing, you agree that your contributions will be licensed under the GPL-3.0 license.
