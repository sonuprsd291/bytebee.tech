"""One-off: "check" reports (encrypted) whether two plugins are in use; "off: a,b" switches the named ones off. Deletes nothing."""
import base64, json, os, sys, urllib.request
P = sys.modules.get('__main__') if hasattr(sys.modules.get('__main__'), 'SITE') else __import__('publish')
ALLOWED = {'wp-automatic/wp-automatic', 'template-kit-import/template-kit-import'}

def run(text):
    if not text.startswith('off:'):
        import audit; api = P.API; P.API = P.SITE + '/wp-json/bytebee/v1/'
        try: d = P.call('plugin-check')
        finally: P.API = api
        return audit.give(d)
    for p in text[4:].strip().split(','):
        assert p in ALLOWED and P.healthy()
        r = P.call('plugins/' + p, {'status': 'inactive'}); ok = P.healthy()
        P.note('notice' if ok else 'error', f"{p} is now {r['status']}, site healthy: {ok}")
        if not ok: P.call('plugins/' + p, {'status': 'active'}); raise SystemExit('site not healthy, switched back on')
