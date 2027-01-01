"""Check that ByteBee Studio answers and is private, then send daily/studio/*.json to it. Runs in studio.yml.

Each file is a list of items. "key" is a permanent id: a known key only gets its EMPTY fields filled, and a deleted
item stays deleted, so this never overwrites the owner's work. Fields: key, title, format (video, short, article),
topic, stage, date (2027-01-07), keyword, hook, script, description, tags, thumb, notes, play (review format, a key of PLAYS in studio/review.js).
Time-sensitive ideas: due (last day worth posting) and why (one short line). They show under "Make these first".
"was": {field: old text} corrects title, hook, script, notes, why, keyword, play or due, each only while it still holds that old text.
Fields the owner changed are left alone and listed as "kept" in the result.
This repository is public: put nothing private in these files.
"""
import base64, glob, json, os, sys, urllib.error, urllib.request

good = 'https://studio.bytebee.tech/'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; ByteBeePublisher)'}

def ask(url, data=None, auth=False):
    h = dict(UA)
    if data is not None: h['Content-Type'] = 'application/json'
    if auth: h['Authorization'] = 'Basic ' + base64.b64encode(f"{os.environ['WP_USER']}:{os.environ['WP_APP_PASSWORD']}".encode()).decode()
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=None if data is None else json.dumps(data).encode(), headers=h), timeout=60) as r: return r.status, r.read().decode('utf8', 'replace')
    except urllib.error.HTTPError as e: return e.code, e.read().decode('utf8', 'replace')
    except OSError as e: return 0, str(e)

def note(kind, msg): print(f'::{kind} title=studio::{msg}', flush=True)

s, page = ask(good); ok = s == 200 and 'id="login"' in page and 'id="boot"' not in page
if not ok: note('error', f'{good} answers {s}: ' + ' '.join(page.split())[:200]); sys.exit(1)
with urllib.request.urlopen(urllib.request.Request('https://bytebee.tech/studio/', headers=UA), timeout=60) as r: note('notice' if r.url == good else 'error', f'bytebee.tech/studio/ leads to {r.url}')
for path, want in (('inc.php', (403,)), ('.ftp-deploy-sync-state.json', (403, 404))):
    s, _ = ask(good + path); note('notice' if s in want else 'error', f'{path} answers {s}')
s, _ = ask(good + 'api.php?do=refresh', {}); note('notice' if s == 401 else 'error', f'signed-out data request answers {s}')
if s != 401: sys.exit(1)

items = [i for f in sorted(glob.glob('daily/studio/*.json')) for i in json.load(open(f, encoding='utf8'))]
assert len({i['key'] for i in items}) == len(items), 'two items share a key'
s, r = ask(good + 'api.php?do=import', {'items': items, 'check': True}, auth=True)
note('notice' if s == 200 else 'error', f'import answers {s}: {r[:1500]}'); sys.exit(s != 200)
