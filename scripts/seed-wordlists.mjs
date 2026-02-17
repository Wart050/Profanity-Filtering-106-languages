/**
 * Seed word lists from LDNOOBW and Google Profanity Words.
 *
 * Run: node scripts/seed-wordlists.mjs
 *
 * Downloads profanity word lists from open-source repos, merges them,
 * and writes per-locale JSON files into data/.
 */

import { writeFileSync, mkdirSync, existsSync, readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import https from "https";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");

// All 106 language codes
const ALL_CODES = [
  "en",
  "en_au",
  "en_uk",
  "en_us",
  "af",
  "sq",
  "am",
  "ar",
  "hy",
  "as",
  "az",
  "ba",
  "eu",
  "be",
  "bn",
  "bs",
  "br",
  "bg",
  "my",
  "ca",
  "ceb",
  "zh",
  "hr",
  "cs",
  "da",
  "nl",
  "et",
  "fo",
  "fi",
  "fr",
  "gl",
  "ka",
  "de",
  "de_ch",
  "el",
  "gu",
  "ht",
  "ha",
  "haw",
  "he",
  "hi",
  "hu",
  "is",
  "ig",
  "id",
  "it",
  "ja",
  "jw",
  "kn",
  "kk",
  "km",
  "ko",
  "ku",
  "lo",
  "la",
  "lv",
  "ln",
  "lt",
  "lb",
  "mk",
  "mg",
  "ms",
  "ml",
  "mt",
  "mi",
  "mr",
  "mn",
  "ne",
  "no",
  "nn",
  "oc",
  "pa",
  "ps",
  "fa",
  "pl",
  "pt",
  "ro",
  "ru",
  "sa",
  "sr",
  "sn",
  "sd",
  "si",
  "sk",
  "sl",
  "so",
  "es",
  "su",
  "sw",
  "sv",
  "tl",
  "tg",
  "ta",
  "tt",
  "te",
  "th",
  "bo",
  "tr",
  "tk",
  "uk",
  "ur",
  "uz",
  "vi",
  "cy",
  "yi",
  "yo",
  "zu",
];

// LDNOOBW files available (language code → filename)
const LDNOOBW_MAP = {
  ar: "ar",
  cs: "cs",
  da: "da",
  de: "de",
  en: "en",
  es: "es",
  fa: "fa",
  fi: "fi",
  tl: "fil",
  fr: "fr",
  hi: "hi",
  hu: "hu",
  it: "it",
  ja: "ja",
  ko: "ko",
  nl: "nl",
  no: "no",
  pl: "pl",
  pt: "pt",
  ru: "ru",
  sv: "sv",
  th: "th",
  tr: "tr",
  zh: "zh",
};

// Google Profanity Words files available
const GOOGLE_PROFANITY_MAP = {
  ar: "ar",
  en: "en",
  es: "es",
  fr: "fr",
  zh: "zh",
};

function fetch(url) {
  return new Promise((resolve, reject) => {
    const get = (u) => {
      https
        .get(
          u,
          { headers: { "User-Agent": "profanity-filter-seed/1.0" } },
          (res) => {
            if (
              res.statusCode >= 300 &&
              res.statusCode < 400 &&
              res.headers.location
            ) {
              get(res.headers.location);
              return;
            }
            if (res.statusCode !== 200) {
              reject(new Error(`HTTP ${res.statusCode} for ${u}`));
              return;
            }
            let data = "";
            res.on("data", (chunk) => (data += chunk));
            res.on("end", () => resolve(data));
            res.on("error", reject);
          },
        )
        .on("error", reject);
    };
    get(url);
  });
}

async function fetchLDNOOBW(langFile) {
  const url = `https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/${langFile}`;
  try {
    const data = await fetch(url);
    return data
      .split("\n")
      .map((w) => w.trim().toLowerCase())
      .filter((w) => w.length > 0);
  } catch (err) {
    console.warn(
      `  Warning: failed to fetch LDNOOBW/${langFile}: ${err.message}`,
    );
    return [];
  }
}

async function fetchGoogleProfanity(langFile) {
  const url = `https://raw.githubusercontent.com/coffee-and-fun/google-profanity-words/main/data/${langFile}.txt`;
  try {
    const data = await fetch(url);
    return data
      .split("\n")
      .map((w) => w.trim().toLowerCase())
      .filter((w) => w.length > 0);
  } catch (err) {
    console.warn(
      `  Warning: failed to fetch google-profanity/${langFile}.txt: ${err.message}`,
    );
    return [];
  }
}

function writeWordList(code, words) {
  const unique = [...new Set(words)].sort();
  const filePath = join(DATA_DIR, `${code}.json`);
  writeFileSync(filePath, JSON.stringify(unique, null, 2) + "\n", "utf-8");
  return unique.length;
}

async function main() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }

  console.log("Seeding profanity word lists for 106 languages...\n");

  const results = {};

  // 1. Fetch all LDNOOBW lists in parallel
  console.log("Fetching LDNOOBW word lists...");
  const ldnoobwEntries = Object.entries(LDNOOBW_MAP);
  const ldnoobwResults = await Promise.all(
    ldnoobwEntries.map(([, file]) => fetchLDNOOBW(file)),
  );
  const ldnoobwData = {};
  ldnoobwEntries.forEach(([code], i) => {
    ldnoobwData[code] = ldnoobwResults[i];
    console.log(`  LDNOOBW ${code}: ${ldnoobwResults[i].length} words`);
  });

  // 2. Fetch all Google Profanity lists in parallel
  console.log("\nFetching Google Profanity Words...");
  const googleEntries = Object.entries(GOOGLE_PROFANITY_MAP);
  const googleResults = await Promise.all(
    googleEntries.map(([, file]) => fetchGoogleProfanity(file)),
  );
  const googleData = {};
  googleEntries.forEach(([code], i) => {
    googleData[code] = googleResults[i];
    console.log(`  Google ${code}: ${googleResults[i].length} words`);
  });

  // 3. Merge and write all 106 languages
  console.log("\nWriting word lists...");
  for (const code of ALL_CODES) {
    const words = [];

    // Add LDNOOBW words
    if (ldnoobwData[code]) {
      words.push(...ldnoobwData[code]);
    }

    // Add Google Profanity words
    if (googleData[code]) {
      words.push(...googleData[code]);
    }

    // English variants (en_au, en_uk, en_us) inherit from en
    if (code.startsWith("en_")) {
      if (ldnoobwData["en"]) words.push(...ldnoobwData["en"]);
      if (googleData["en"]) words.push(...googleData["en"]);
    }

    // Swiss German inherits from German
    if (code === "de_ch" && ldnoobwData["de"]) {
      words.push(...ldnoobwData["de"]);
    }

    // Norwegian Nynorsk inherits from Norwegian Bokmål
    if (code === "nn" && ldnoobwData["no"]) {
      words.push(...ldnoobwData["no"]);
    }

    const count = writeWordList(code, words);
    results[code] = count;
    if (count > 0) {
      console.log(`  ${code}: ${count} words`);
    }
  }

  // Summary
  const withWords = Object.values(results).filter((c) => c > 0).length;
  const empty = Object.values(results).filter((c) => c === 0).length;
  console.log(
    `\nDone! ${withWords} languages with words, ${empty} empty stubs.`,
  );
  console.log("Empty stubs are ready for community contributions.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
