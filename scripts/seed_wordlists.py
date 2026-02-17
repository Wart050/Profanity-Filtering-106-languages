"""
Seed profanity word lists from LDNOOBW and Google Profanity Words.
Downloads and writes per-locale JSON files into data/.
"""

import json
import os
import urllib.request
import ssl

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')

ALL_CODES = [
    'en','en_au','en_uk','en_us',
    'af','sq','am','ar','hy','as','az',
    'ba','eu','be','bn','bs','br','bg','my',
    'ca','ceb','zh','hr','cs',
    'da','nl',
    'et',
    'fo','fi','fr',
    'gl','ka','de','de_ch','el','gu',
    'ht','ha','haw','he','hi','hu',
    'is','ig','id','it',
    'ja','jw',
    'kn','kk','km','ko','ku',
    'lo','la','lv','ln','lt','lb',
    'mk','mg','ms','ml','mt','mi','mr','mn',
    'ne','no','nn',
    'oc',
    'pa','ps','fa','pl','pt',
    'ro','ru',
    'sa','sr','sn','sd','si','sk','sl','so','es','su','sw','sv',
    'tl','tg','ta','tt','te','th','bo','tr','tk',
    'uk','ur','uz',
    'vi',
    'cy',
    'yi','yo','zu'
]

LDNOOBW_MAP = {
    'ar': 'ar', 'cs': 'cs', 'da': 'da', 'de': 'de', 'en': 'en',
    'es': 'es', 'fa': 'fa', 'fi': 'fi', 'tl': 'fil', 'fr': 'fr',
    'hi': 'hi', 'hu': 'hu', 'it': 'it', 'ja': 'ja', 'ko': 'ko',
    'nl': 'nl', 'no': 'no', 'pl': 'pl', 'pt': 'pt', 'ru': 'ru',
    'sv': 'sv', 'th': 'th', 'tr': 'tr', 'zh': 'zh',
}

GOOGLE_PROFANITY_MAP = {
    'ar': 'ar', 'en': 'en', 'es': 'es', 'fr': 'fr', 'zh': 'zh',
}

ctx = ssl.create_default_context()

def fetch_url(url):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'profanity-filter-seed/1.0'})
        with urllib.request.urlopen(req, context=ctx, timeout=30) as resp:
            return resp.read().decode('utf-8')
    except Exception as e:
        print(f'  Warning: failed to fetch {url}: {e}')
        return ''

def parse_words(text):
    return sorted(set(
        w for w in (line.strip().lower() for line in text.split('\n')) if w
    ))

def write_word_list(code, words):
    unique = sorted(set(words))
    path = os.path.join(DATA_DIR, f'{code}.json')
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(unique, f, ensure_ascii=False, indent=2)
        f.write('\n')
    return len(unique)

def main():
    os.makedirs(DATA_DIR, exist_ok=True)
    print('Seeding profanity word lists for 106 languages...\n')

    # Fetch LDNOOBW
    print('Fetching LDNOOBW word lists...')
    ldnoobw_data = {}
    for code, filename in LDNOOBW_MAP.items():
        url = f'https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/{filename}'
        text = fetch_url(url)
        words = parse_words(text)
        ldnoobw_data[code] = words
        print(f'  LDNOOBW {code}: {len(words)} words')

    # Fetch Google Profanity Words
    print('\nFetching Google Profanity Words...')
    google_data = {}
    for code, filename in GOOGLE_PROFANITY_MAP.items():
        url = f'https://raw.githubusercontent.com/coffee-and-fun/google-profanity-words/main/data/{filename}.txt'
        text = fetch_url(url)
        words = parse_words(text)
        google_data[code] = words
        print(f'  Google {code}: {len(words)} words')

    # Merge and write
    print('\nWriting word lists...')
    results = {}
    for code in ALL_CODES:
        words = []

        if code in ldnoobw_data:
            words.extend(ldnoobw_data[code])
        if code in google_data:
            words.extend(google_data[code])

        # English variants inherit from en
        if code.startswith('en_'):
            words.extend(ldnoobw_data.get('en', []))
            words.extend(google_data.get('en', []))

        # Swiss German inherits from German
        if code == 'de_ch':
            words.extend(ldnoobw_data.get('de', []))

        # Norwegian Nynorsk inherits from Bokmål
        if code == 'nn':
            words.extend(ldnoobw_data.get('no', []))

        count = write_word_list(code, words)
        results[code] = count
        if count > 0:
            print(f'  {code}: {count} words')

    with_words = sum(1 for c in results.values() if c > 0)
    empty = sum(1 for c in results.values() if c == 0)
    print(f'\nDone! {with_words} languages with words, {empty} empty stubs.')

if __name__ == '__main__':
    main()
