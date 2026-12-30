#!/bin/sh
# Ask for a fresh Search Console report and save it to ~/.bytebee/search.json (never inside this repository).
# Needs ~/.bytebee/search.key. If it is gone, make a new pair and commit the new reader.pem in the same push:
#   openssl req -x509 -newkey rsa:3072 -nodes -keyout ~/.bytebee/search.key -out daily/search/reader.pem -days 3650 -subj "/CN=bytebee-search-report"
set -e
cd "$(dirname "$0")/../.."
date -u +%FT%TZ > daily/search/request.txt
git add daily/search .github/workflows/search.yml
git commit -qm "Request a Search Console report" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01HzF72crwpGzFSih4Af5KV4"
git push -q origin main
python3 - "$(git rev-parse HEAD)" <<'P'
import base64, gzip, json, os, subprocess, sys, time
R = 'repos/sonuprsd291/bytebee.tech'
def api(p): return json.loads(subprocess.run(['gh', 'api', p], capture_output=True, text=True, check=True).stdout)
for _ in range(30):
    time.sleep(8)
    runs = [c for c in api(f'{R}/commits/{sys.argv[1]}/check-runs')['check_runs'] if c['name'] == 'report']
    if runs and runs[0]['status'] == 'completed': break
else: sys.exit('no report yet')
a = [x for x in api(f"{R}/check-runs/{runs[0]['id']}/annotations?per_page=100") if (x.get('title') or '').startswith('search ')]
a.sort(key=lambda x: int(x['title'].split()[1].split('/')[0]))
h = os.path.expanduser('~/.bytebee/')
d = subprocess.run(['openssl', 'smime', '-decrypt', '-binary', '-inform', 'DER', '-inkey', h + 'search.key'], input=base64.b64decode(''.join(x['message'] for x in a)), stdout=subprocess.PIPE, check=True).stdout
open(h + 'search.json', 'wb').write(gzip.decompress(d)); print(runs[0]['conclusion'], len(a), 'parts')
P
