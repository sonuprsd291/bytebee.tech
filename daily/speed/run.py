"""Lighthouse check of the live site, run by .github/workflows/speed.yml. Lab numbers, median of 3 runs."""
import json, os, statistics as st, subprocess
P = {'home': '/', 'article': '/how-to-check-battery-health-android/', 'gadgets': '/gadgets/', 'game': '/how-to-reduce-ping/'}
os.makedirs('out', exist_ok=True)
for name, path in P.items():
    for form in ('mobile', 'desktop'):
        R = []
        for n in range(3):
            f = f'out/{name}-{form}-{n}.json'
            c = ['lighthouse', 'https://bytebee.tech' + path, '--quiet', '--output=json', f'--output-path={f}', '--chrome-flags=--headless=new --no-sandbox'] + (['--preset=desktop'] if form == 'desktop' else [])
            subprocess.run(c, timeout=150)
            if os.path.exists(f): R.append(json.load(open(f)))
        R = [r for r in R if not r.get('runtimeError')]
        if not R: print(f'::error title=speed::{name} {form} failed'); continue
        num = lambda k: st.median(r['audits'][k].get('numericValue') or 0 for r in R)
        cat = {k: round(100 * st.median((r['categories'][k]['score'] or 0) for r in R)) for k in ('performance', 'accessibility', 'best-practices', 'seo')}
        r = sorted(R, key=lambda r: r['categories']['performance']['score'] or 0)[len(R) // 2]; A = r['audits']
        head = f"{name} {form}: {cat} FCP={num('first-contentful-paint')/1000:.1f}s LCP={num('largest-contentful-paint')/1000:.1f}s TBT={num('total-blocking-time'):.0f}ms CLS={num('cumulative-layout-shift'):.3f} SI={num('speed-index')/1000:.1f}s TTFB={num('server-response-time'):.0f}ms weight={num('total-byte-weight')/1024:.0f}KB"
        L = []
        for a in A.values():
            if a.get('score') is not None and a['score'] < .9 and a['scoreDisplayMode'] not in ('informative', 'notApplicable', 'manual'):
                it = (a.get('details') or {}).get('items') or []
                d = [str(i.get('url') or (i.get('node') or {}).get('snippet') or i.get('source') or '')[-110:] + (f" {i['wastedBytes']//1024 if isinstance(i.get('wastedBytes'), int) else ''}KB" if i.get('wastedBytes') else '') for i in it[:5] if isinstance(i, dict)]
                L.append(f"- {a['id']} {a.get('displayValue', '')}: " + ' | '.join(x for x in d if x.strip()))
        top = sorted((A.get('network-requests', {}).get('details') or {}).get('items', []), key=lambda i: -(i.get('transferSize') or 0))
        L.append('requests=%d top: ' % len(top) + ' | '.join(f"{i['url'][:90]} {(i.get('transferSize') or 0)//1024}KB" for i in top[:10]))
        print(f'::notice title=speed {name} {form}::' + (head + '\n' + '\n'.join(L))[:4000].replace('%', '%25').replace('\n', '%0A'), flush=True)
