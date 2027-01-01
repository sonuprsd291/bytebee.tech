"""Check that ByteBee Studio answers and is private, then send daily/studio/*.json to it. Runs in studio.yml.

Each file is a list of items. "key" is a permanent id: a known key only gets its EMPTY fields filled, and a deleted
item stays deleted, so this never overwrites the owner's work. Fields: key, title, format (video, short, article),
topic, stage, date (2027-01-07), keyword, hook, script, description, tags, thumb, notes.
This repository is public: put nothing private in these files.
"""
import base64, glob, json, os, sys, urllib.error, urllib.request

BASES = ['https://studio.bytebee.tech/', 'https://bytebee.tech/studio/']   # the second works before the address does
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

good = None
for b in BASES:
    s, page = ask(b); ok = s == 200 and 'id="login"' in page and 'id="boot"' not in page
    note('notice' if ok else 'warning', f'{b} answers {s}' + ('' if ok else ': ' + ' '.join(page.split())[:200]))
    if ok: good = good or b
if not good: note('error', 'the app does not answer'); sys.exit(1)
for path, want in (('inc.php', (403,)), ('.ftp-deploy-sync-state.json', (403, 404))):
    s, _ = ask(good + path); note('notice' if s in want else 'error', f'{path} answers {s}')
s, _ = ask(good + 'api.php?do=refresh', {}); note('notice' if s == 401 else 'error', f'signed-out data request answers {s}')
if s != 401: sys.exit(1)

items = [i for f in sorted(glob.glob('daily/studio/*.json')) for i in json.load(open(f, encoding='utf8'))]
assert len({i['key'] for i in items}) == len(items), 'two items share a key'
s, r = ask(good + 'api.php?do=import', {'items': items}, auth=True)
note('notice' if s == 200 else 'error', f'import answers {s}: {r[:200]}'); sys.exit(s != 200)
