"""One-off cleanup the owner approved on 31 December 2026: "list" returns a full copy (encrypted), "delete" removes exactly these items."""
import base64, json, os, sys, urllib.parse, urllib.request
P = sys.modules.get('__main__') if hasattr(sys.modules.get('__main__'), 'SITE') else __import__('publish')
PLUGINS = ['elementor-pro/elementor-pro', 'unlimited-elements-for-elementor-premium/unlimited-elements-pro', 'metform/metform', 'elementor/elementor',
           'all-in-one-seo-pack-pro/all_in_one_seo_pack', 'siteseo-pro/siteseo-pro', 'litespeed-cache/litespeed-cache', 'yet-another-related-posts-plugin/yarpp']
DRAFTS = [705, 669, 668, 646, 659, 608]

def remove(path):
    h = dict(P.UA, Authorization='Basic ' + base64.b64encode(f"{os.environ['WP_USER']}:{os.environ['WP_APP_PASSWORD']}".encode()).decode())
    return json.load(urllib.request.urlopen(urllib.request.Request(P.API + path, method='DELETE', headers=h), timeout=120))

def state():
    return {'plugins': P.call('plugins'), 'drafts': [P.call(f'posts/{i}?context=edit') for i in DRAFTS if any(x['id'] == i for x in P.call('posts?status=draft&per_page=100&context=edit'))],
            'comments': P.call('comments?status=hold&context=edit&per_page=100')}

def run(text):
    s = state()
    if 'delete' not in text: import audit; return audit.give(s)
    held = int(text.split('comment:')[1].split()[0]); assert P.healthy(), 'the site is not healthy, nothing deleted'
    live = {p['plugin']: p['status'] for p in s['plugins']}
    for d in s['drafts']:
        assert d['status'] == 'draft'; remove(f"posts/{d['id']}?force=true"); P.note('notice', f"draft {d['id']} deleted")
    if any(c['id'] == held for c in s['comments']): remove(f'comments/{held}?force=true'); P.note('notice', 'spam comment deleted')
    for p in PLUGINS:
        if p not in live: P.note('notice', f'{p} is already gone'); continue
        if live[p] != 'inactive': P.note('warning', f'{p} is {live[p]}, left alone'); continue
        try: remove('plugins/' + p)
        except Exception as e: P.note('error', f'{p}: {e}'); continue
        ok = P.healthy(); P.note('notice' if ok else 'error', f'{p} deleted, site healthy: {bool(ok)}')
        if not ok: raise SystemExit('stopped: the site did not answer properly')
