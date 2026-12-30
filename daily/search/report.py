"""Read Search Console data through Site Kit. Runs in GitHub Actions (search.yml).

This repository is public, so the result is encrypted with reader.pem before it is printed.
Only the holder of the matching private key can read it. Never print the data itself.
"""
import base64, gzip, json, os, subprocess, time, urllib.error, urllib.parse, urllib.request
from datetime import date, timedelta

ROOT = 'https://bytebee.tech/wp-json/'
BASE = ROOT + 'google-site-kit/v1/modules/'
AUTH = 'Basic ' + base64.b64encode(f"{os.environ['WP_USER']}:{os.environ['WP_APP_PASSWORD']}".encode()).decode()

def get(path, **q):
    t = time.time()
    r = urllib.request.Request((ROOT + path[1:] if path[0] == '/' else BASE + path) + ('?' + urllib.parse.urlencode(q) if q else ''),
                               headers={'User-Agent': 'Mozilla/5.0 (compatible; ByteBeePublisher)', 'Authorization': AUTH})
    try:
        return json.load(urllib.request.urlopen(r, timeout=40))
    except urllib.error.HTTPError as e:
        return {'error': e.code, 'body': e.read().decode('utf-8', 'replace')[:600]}
    except Exception as e:
        return {'error': type(e).__name__}
    finally:
        print(f'{path.split("/")[-1]}: {time.time() - t:.0f}s', flush=True)

def rows(days, dims, limit):
    end = date.today() - timedelta(days=1)
    x = get('search-console/data/searchanalytics', startDate=str(end - timedelta(days=days - 1)), endDate=str(end), dimensions=dims, limit=limit)
    if isinstance(x, dict): return x
    return [r['keys'] + [r['clicks'], r['impressions'], round(r['position'], 1)] for r in x]

out = {'queries_90': rows(90, 'query', 300), 'queries_28': rows(28, 'query', 150), 'pages_90': rows(90, 'page', 100),
       'query_page_90': rows(90, 'query,page', 300), 'dates_90': rows(90, 'date', 90), 'countries_90': rows(90, 'country', 10)}
# Site Kit keeps Google access per WordPress user, so record which user this is and what it may read.
me = get('/wp/v2/users/me', context='edit')
out['me'] = {k: me.get(k) for k in ('id', 'name', 'username', 'roles', 'error')}
out['auth'] = get('/google-site-kit/v1/core/user/data/authentication')
admins = get('/wp/v2/users', roles='administrator', context='edit')
out['admins'] = [{k: u.get(k) for k in ('id', 'name', 'username')} for u in admins] if isinstance(admins, list) else admins
blob = gzip.compress(json.dumps(out, ensure_ascii=False, separators=(',', ':')).encode())
enc = subprocess.run(['openssl', 'smime', '-encrypt', '-binary', '-aes256', '-outform', 'DER', 'daily/search/reader.pem'], input=blob, stdout=subprocess.PIPE, check=True).stdout
b = base64.b64encode(enc).decode(); size = 3800
parts = [b[i:i + size] for i in range(0, len(b), size)]
if len(parts) > 10: raise SystemExit(f'report is too long: {len(parts)} parts')
for i, p in enumerate(parts): print(f'::notice title=search {i + 1}/{len(parts)}::{p}', flush=True)
