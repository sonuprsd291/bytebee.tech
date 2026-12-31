"""Read-only audit of the live site. Started by a daily/posts/<name>/audit.txt folder; the result is encrypted because this repository is public."""
import base64, collections, html, json, re, subprocess, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
import sys; P = sys.modules.get("__main__") if hasattr(sys.modules.get("__main__"), "SITE") else __import__("publish")
S = P.SITE

def fetch(url, method='GET', follow=True):
    class No(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a): return None
    o = urllib.request.build_opener() if follow else urllib.request.build_opener(No)
    try:
        with o.open(urllib.request.Request(url, headers=P.UA, method=method), timeout=30) as x: return x.status, x.geturl(), x.read(3_000_000).decode('utf8', 'replace'), dict(x.headers)
    except urllib.error.HTTPError as e: return e.code, e.headers.get('Location') or url, '', dict(e.headers)
    except Exception as e: return 0, url, type(e).__name__, {}

def page(u):
    st, final, h, hd = fetch(u); r = {'u': u.replace(S, ''), 'st': st}
    if st != 200: return r, {}
    g = lambda p: (re.search(p, h, re.S | re.I) or [None, ''])[1]
    main = g(r'<main[^>]*>(.*?)</main>'); prose = g(r'<div class="(?:[^"]*\s)?prose[^"]*">(.*?)(?:<section class="related|<aside class="follow-box|<footer|</main>)') or main
    text = html.unescape(re.sub(r'<(script|style).*?</\1>|<[^>]+>', ' ', prose, flags=re.S))
    r.update(title=html.unescape(g(r'<title>(.*?)</title>')), desc=len(html.unescape(g(r'<meta name="description" content="(.*?)"'))), canon=g(r'''<link[^>]*rel=["']canonical["'][^>]*href=["'](.*?)["']''').replace(S, ''),
             robots=g(r"<meta name=['\"]robots['\"] content=['\"](.*?)['\"]"), h1=len(re.findall(r'<h1', h)), words=len(text.split()), og='og:image' in h)
    types = []
    for j in re.findall(r'<script type="application/ld\+json"[^>]*>(.*?)</script>', h, re.S):
        try: d = json.loads(j); types += [x.get('@type') for x in d.get('@graph', [d])]
        except Exception as e: types.append('BAD JSON')
    r['ld'] = types
    r['noalt'] = sum(1 for i in re.findall(r'<img[^>]*>', prose) if not re.search(r'alt="[^"]+"', i))
    r['http'] = sorted(set(re.findall(r'(?:src|href)="(http://[^"]+)"', h)))[:5]
    r['odd'] = [w for w in ('lorem ipsum', 'Add Your Heading', '{{', '[caption', 'TODO', 'Mochi Party') if w.lower() in text.lower()]
    r['dates'] = [g(r'published_time" content="(.*?)"')[:10], g(r'modified_time" content="(.*?)"')[:10]]
    L = {}
    for a in re.findall(r'<a\s[^>]*href="[^"]*"[^>]*>', main):
        t = html.unescape(re.search(r'href="([^"]*)"', a)[1]).split('#')[0]
        if t.startswith('/'): t = S + t
        if t.startswith('http'): L[t] = (re.search(r'rel="([^"]*)"', a) or [0, ''])[1]
    return r, L

def pages():
    out = {n: re.sub(r'<script.*?</script>|<!--.*?-->', '', fetch(S + u)[2], flags=re.S) for n, u in {'home': '/', 'guide': '/how-to-check-battery-health-android/', 'buy': '/best-power-bank-20000mah/', 'old': '/best-controller-under-2000-evofox-one-s-review/', 'cat': '/category/tech/', 'gadgets': '/gadgets/', 'apps': '/apps/', 'search': '/?s=iphone', 'none': '/nothing-here/'}.items()}
    give(out)

def give(out):
    subprocess.run(['openssl', 'smime', '-encrypt', '-binary', '-aes256', '-outform', 'DER', '-out', '/tmp/sheet.bin', 'daily/search/reader.pem'], input=__import__('lzma').compress(json.dumps(out).encode()), check=True)
    open('/tmp/sheet.b64', 'w').write(base64.b64encode(open('/tmp/sheet.bin', 'rb').read()).decode()); P.note('notice', 'audit finished')

def run(what=''):
    if 'pages' in what: return pages()
    urls = []
    _, _, x, _ = fetch(S + '/wp-sitemap.xml')
    for m in re.findall(r'<loc>(.*?)</loc>', x): urls += re.findall(r'<loc>(.*?)</loc>', fetch(m)[2])
    out = {'sitemap': len(urls)}
    with ThreadPoolExecutor(4) as ex: R = list(ex.map(page, urls))
    out['pages'] = [r for r, _ in R]
    src = collections.defaultdict(list); rel = {}
    for r, L in R:
        for l, k in L.items(): src[l].append(r['u']); rel[l] = k
    # one request per address; shops that block robots are listed, not counted as broken
    def link(l):
        q = urllib.parse.urlsplit(l); safe = urllib.parse.urlunsplit((q.scheme, q.netloc, urllib.parse.quote(q.path, safe='/%:@,;+$!*()=~\''), q.query, ''))
        s, f, _, _ = fetch(safe); return l, s, f
    todo = [l for l in src if not re.search(r'wa\.me|twitter\.com/intent|facebook\.com/sharer|linkedin\.com/sharing|\?replytocom', l)]
    with ThreadPoolExecutor(6) as ex: K = list(ex.map(link, todo))
    out['links'] = len(K); out['bad'] = [[l, s, src[l][:4]] for l, s, f in K if s != 200]
    out['moved'] = [[l, f] for l, s, f in K if s == 200 and l.startswith(S) and f.rstrip('/') != l.rstrip('/')]
    out['shop'] = [[l[:140], rel[l], f[:140], src[l][:2], (re.search(r'[?&]tag=([^&]+)', f) or [0, ''])[1]] for l, s, f in K if re.search(r'amazon|amzn|flipkart|meesho|techiestore|shorturl|mivi|headphonezone', l)]
    inb = collections.Counter(); 
    for r, L in R:
        for l in L:
            if l.startswith(S): inb[l.replace(S, '').rstrip('/')] += 1
    out['inbound'] = {u.replace(S, ''): inb[u.replace(S, '').rstrip('/')] for u in urls}
    # settings a visitor can see
    sec = {}
    for p in ('/readme.html', '/xmlrpc.php', '/wp-json/wp/v2/users', '/?author=1', '/wp-content/uploads/', '/wp-content/debug.log', '/wp-config.php.bak', '/wp-login.php', '/.git/config', '/.env', '/feed/', '/robots.txt', '/ads.txt', '/llms.txt', '/does-not-exist-404/'):
        s, f, b, _ = fetch(S + p, follow=False); sec[p] = [s, f.replace(S, '')[:80], len(b), b[:160] if p in ('/robots.txt', '/ads.txt', '/wp-content/uploads/') else '']
    for u in ('http://bytebee.tech/', 'https://www.bytebee.tech/'): sec[u] = list(fetch(u, follow=False)[:2])
    sec['headers'] = {k: v[:90] for k, v in fetch(S + '/')[3].items() if k.lower() not in ('set-cookie', 'link')}
    out['public'] = sec
    # settings behind the login, read only
    def api(p):
        try: return P.call(p)
        except Exception as e: return f'{type(e).__name__} {e}'
    pl = api('plugins'); out['plugins'] = [[p['plugin'], p['status'], p['version']] for p in pl] if isinstance(pl, list) else pl
    us = api('users?context=edit&per_page=50'); out['users'] = [[u['id'], u['roles'], u['name'] == u['username'], u['slug'] == u['username']] for u in us] if isinstance(us, list) else us
    s = api('settings'); out['settings'] = {k: s.get(k) for k in ('title', 'description', 'timezone', 'language', 'default_comment_status', 'default_ping_status', 'posts_per_page')} if isinstance(s, dict) else s
    for st in ('hold', 'spam', 'approve'): c = api(f'comments?status={st}&per_page=100'); out['comments ' + st] = len(c) if isinstance(c, list) else c
    for st in ('draft', 'pending', 'private', 'future'): d = api(f'posts?status={st}&per_page=100&context=edit'); out['posts ' + st] = [[x['id'], x['title']['raw'], x['date']] for x in d] if isinstance(d, list) else d
    d = api('pages?status=draft,private,publish&per_page=100&context=edit'); out['all pages'] = [[x['id'], x['slug'], x['status']] for x in d] if isinstance(d, list) else d
    for t in ('background-updates', 'loopback-requests', 'https-status', 'dotorg-communication', 'authorization-header', 'page-cache'):
        try:
            h = dict(P.UA, Authorization='Basic ' + base64.b64encode(f"{P.os.environ['WP_USER']}:{P.os.environ['WP_APP_PASSWORD']}".encode()).decode())
            d = json.load(urllib.request.urlopen(urllib.request.Request(f'{S}/wp-json/wp-site-health/v1/tests/{t}', headers=h), timeout=60)); out['health ' + t] = [d['status'], d['label']]
        except Exception as e: out['health ' + t] = str(e)
    hh = fetch(S + '/')[2]; out['ids'] = sorted(set(re.findall(r'ca-pub-\d+|GT-\w+|G-[A-Z0-9]{8,}|AW-\d+', hh))); out['head'] = re.sub(r'<(style|script)[^>]*>.*?</\1>', '', fetch(S + '/gan-charger/')[2].split('</head>')[0], flags=re.S)[:5000]
    out['old'] = {x: [(y['title']['raw'], y['content']['raw'], y['meta'].get('bytebee_seo_title')) for y in api(f'posts?slug={x}&context=edit')] for x in ('best-laptop-under-50000-2026', 'best-controller-under-2000-evofox-one-s-review', 'walmart-adds-apple-pay-and-google-pay-tap-to-pay-by-late-2026', 'chipolo-pop-drops-to-23-20-on-amazon-lowest-price-ever-for-a-cross-platform-bluetooth-tracker')}
    out['privacy'] = [y['content']['raw'] for y in api('pages?slug=privacy-policy&context=edit')]
    c = api('comments?status=hold&context=edit'); out['held'] = [[x['content']['raw'][:300], x['link'], x['date']] for x in c] if isinstance(c, list) else c
    try:
        h = dict(P.UA, Authorization='Basic ' + base64.b64encode(f"{P.os.environ['WP_USER']}:{P.os.environ['WP_APP_PASSWORD']}".encode()).decode())
        out['updates'] = json.load(urllib.request.urlopen(urllib.request.Request(f'{S}/wp-json/wp-site-health/v1/tests/background-updates', headers=h), timeout=60))['description']
    except Exception as e: out['updates'] = str(e)
    out['snap'] = [re.findall(r'"(/products/[^"?]+)', fetch('https://techiestore.in/search?q=snapstand')[2])[:20], re.findall(r'href="([^"]*snap[^"]*)"', fetch('https://techiestore.in/?s=snapstand&post_type=product')[2], re.I)[:10]]
    give(out)
