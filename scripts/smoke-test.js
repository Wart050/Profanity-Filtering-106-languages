/**
 * Manual smoke test — works without vitest.
 * Run: node scripts/smoke-test.js
 */
"use strict";

const path = require("path");

// Test utils
const { normalize, tokenize } = require(
  path.join(__dirname, "..", "dist", "index.js"),
);

let passed = 0;
let failed = 0;

function assert(condition, msg) {
  if (condition) {
    passed++;
    console.log(`  PASS: ${msg}`);
  } else {
    failed++;
    console.log(`  FAIL: ${msg}`);
  }
}

console.log("\n=== Utils Tests ===");
assert(normalize("HELLO WORLD") === "hello world", "normalize lowercases");
assert(
  normalize("hello   world") === "hello world",
  "normalize collapses whitespace",
);
assert(normalize("  hello  ") === "hello", "normalize trims");
assert(tokenize("hello world").includes("hello"), "tokenize splits on space");
assert(tokenize("hello!").includes("hello"), "tokenize strips trailing punct");
assert(tokenize("").length === 0, "tokenize empty returns []");

console.log("\n=== ProfanityFilter Tests ===");
const { ProfanityFilter } = require(
  path.join(__dirname, "..", "dist", "index.js"),
);
const filter = new ProfanityFilter();

// check()
assert(
  filter.check("hello world", { languages: ["en"] }) === false,
  "clean text returns false",
);
assert(
  filter.check("what the shit", { languages: ["en"] }) === true,
  "profane text returns true",
);
assert(
  filter.check("SHIT", { languages: ["en"] }) === true,
  "case-insensitive check",
);
assert(
  filter.check("shit!", { languages: ["en"] }) === true,
  "trailing punctuation",
);
assert(
  filter.check("...shit", { languages: ["en"] }) === true,
  "leading punctuation",
);
assert(
  filter.check("", { languages: ["en"] }) === false,
  "empty text returns false",
);
assert(
  filter.check("shit", { languages: ["xx_nonexistent"] }) === false,
  "unsupported locale returns false",
);

// censor()
assert(
  filter.censor("what the shit", { languages: ["en"] }) === "what the ****",
  "censor replaces with ****",
);
assert(
  filter.censor("shit!", { languages: ["en"] }) === "****!",
  "censor preserves trailing punct",
);
assert(
  filter.censor("hello world", { languages: ["en"] }) === "hello world",
  "censor preserves clean text",
);
const customCensor = filter.censor("what the shit", {
  languages: ["en"],
  character: "#",
});
assert(customCensor === "what the ####", "censor with custom character");
const replacementCensor = filter.censor("what the shit", {
  languages: ["en"],
  replacement: "[REDACTED]",
});
assert(
  replacementCensor === "what the [REDACTED]",
  "censor with fixed replacement",
);

// detect()
const detectResult = filter.detect("what the shit", { languages: ["en"] });
assert(detectResult.isProfane === true, "detect returns isProfane: true");
assert(
  detectResult.matchedWords.includes("shit"),
  "detect returns matched words",
);
assert(
  detectResult.languages.includes("en"),
  "detect returns matched languages",
);

const cleanDetect = filter.detect("hello world", { languages: ["en"] });
assert(
  cleanDetect.isProfane === false,
  "detect clean returns isProfane: false",
);

// addWords/removeWords
const customFilter = new ProfanityFilter();
customFilter.addWords("en", ["badcustomword"]);
assert(
  customFilter.check("badcustomword", { languages: ["en"] }) === true,
  "addWords works",
);
customFilter.removeWords("en", ["shit"]);
assert(
  customFilter.check("shit", { languages: ["en"] }) === false,
  "removeWords works",
);

// supported()
const supported = filter.supported();
assert(
  supported.length === 107,
  `supported() returns 107 languages (got ${supported.length})`,
);
const en = supported.find((l) => l.code === "en");
assert(en && en.name === "Global English", "supported includes English");

// isSupported()
assert(filter.isSupported("en") === true, "isSupported en = true");
assert(filter.isSupported("xx") === false, "isSupported xx = false");

// words()
const enWords = filter.words("en");
assert(enWords.length > 0, `words('en') returns ${enWords.length} words`);

// Performance
console.log("\n=== Performance Tests ===");
const perfFilter = new ProfanityFilter({ languages: ["en"] });
const sentences = [
  "hello world this is a clean sentence",
  "what the shit is going on here",
  "the quick brown fox jumps over the lazy dog",
  "damn that was unexpected",
];

const start = Date.now();
for (let i = 0; i < 10000; i++) {
  perfFilter.check(sentences[i % sentences.length], { languages: ["en"] });
}
const elapsed = Date.now() - start;
assert(elapsed < 1000, `10,000 checks in ${elapsed}ms (< 1000ms)`);

const start2 = Date.now();
for (let i = 0; i < 10000; i++) {
  perfFilter.censor(sentences[i % sentences.length], { languages: ["en"] });
}
const elapsed2 = Date.now() - start2;
assert(elapsed2 < 2000, `10,000 censors in ${elapsed2}ms (< 2000ms)`);

// Summary
console.log(`\n=== Results: ${passed} passed, ${failed} failed ===\n`);
process.exit(failed > 0 ? 1 : 0);
