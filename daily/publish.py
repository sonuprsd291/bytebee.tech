"""Send articles to WordPress. Runs in GitHub Actions (publish.yml).

  python3 daily/publish.py daily/posts/<folder> ...     send
  python3 daily/publish.py --check daily/posts/<folder> only validate, no network

daily/posts/<folder>/article.html starts with a header comment:
<!--
title: headline shown on the page
seo_title: optional, for the browser tab and Google (60 characters or fewer)
slug: url-slug
cats: 12,17
kw: focus keyword
excerpt: standfirst and meta description (110 to 158 characters)
status: draft | publish | future | trash
date: 2027-01-05T10:00:00        (future only; India time)
image: file.jpg or https://...   (featured image; 1200px wide or more)
alt: what the image shows
hook: [panel right] SKIP|THE RICE  (text put on the image; styles in hook.py)
caption: image credit
update: yes                      (needed to change a post that is already live)
-->
"""
import base64, html, io, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

SITE = 'https://bytebee.tech'; API = SITE + '/wp-json/wp/v2/'; TAG = 'bytebee05-21'
UA = {'User-Agent': 'Mozilla/5.0 (compatible; ByteBeePublisher)'}
IST = timezone(timedelta(hours=5, minutes=30))
CATS = {12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22}

def note(kind, msg):
    print(f'::{kind} title=publish::{msg}', flush=True)

def call(path, data=None, raw=None, name=None):
    h = dict(UA, Authorization='Basic ' + base64.b64encode(f"{os.environ['WP_USER']}:{os.environ['WP_APP_PASSWORD']}".encode()).decode())
    if raw: h.update({'Content-Type': 'image/jpeg', 'Content-Disposition': f'attachment; filename="{name}"'})
    elif data is not None: h['Content-Type'] = 'application/json'
    r = urllib.request.Request(API + path, data=raw or (json.dumps(data).encode() if data is not None else None), headers=h)
    return json.load(urllib.request.urlopen(r, timeout=120))

def get(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as x: return x.status, x.read()
    except urllib.error.HTTPError as e: return e.code, b''

def block(b, figs):
    t = re.match(r'<(\w+)', b).group(1)
    if t == 'p':
        c = ' {"className":"amz"}' if b.startswith('<p class="amz">') else ''
        return f'<!-- wp:paragraph{c} -->\n{b}\n<!-- /wp:paragraph -->'
    if t == 'div': return f'<!-- wp:html -->\n{b}\n<!-- /wp:html -->'
    if t == 'h2': return '<!-- wp:heading -->\n' + b.replace('<h2>', '<h2 class="wp-block-heading">') + '\n<!-- /wp:heading -->'
    if t == 'h3': return '<!-- wp:heading {"level":3} -->\n' + b.replace('<h3>', '<h3 class="wp-block-heading">') + '\n<!-- /wp:heading -->'
    if t in ('ul', 'ol'):
        li = ''.join(f'<!-- wp:list-item -->\n{x}\n<!-- /wp:list-item -->' for x in re.findall(r'<li>.*?</li>', b, re.S))
        return f'<!-- wp:list{" {%sordered%s:true}" % (chr(34), chr(34)) if t == "ol" else ""} -->\n<{t} class="wp-block-list">{li}</{t}>\n<!-- /wp:list -->'
    if t == 'table':
        b = b.replace('\n', '').replace('<table>', '<table class="has-fixed-layout">')
        return f'<!-- wp:table -->\n<figure class="wp-block-table">{b}</figure>\n<!-- /wp:table -->'
    if t == 'aside':
        l, x = re.match(r'<aside data-label="(.*?)">(.*?)</aside>', b, re.S).groups()
        return ('<!-- wp:html -->\n<aside style="background:#0c0c0d;color:#fff;border-left:5px solid #ffc21a;border-radius:12px;padding:20px 24px;margin:0 0 28px">'
                f'<div style="font:700 .85rem/1.4 var(--display);color:#ffc21a;margin-bottom:6px">{l}</div>'
                f'<div style="font:600 1.25rem/1.4 var(--display)">{x}</div></aside>\n<!-- /wp:html -->')
    f, a, x = re.match(r'<figure data-img="(.*?)" data-alt="(.*?)">(.*?)</figure>', b, re.S).groups()
    i, u = figs[f]
    return (f'<!-- wp:image {{"id":{i},"sizeSlug":"full","linkDestination":"none"}} -->\n<figure class="wp-block-image size-full"><img src="{u}" alt="{a}" class="wp-image-{i}"/>'
            f'<figcaption class="wp-element-caption">{x}</figcaption></figure>\n<!-- /wp:image -->')

def load(folder):
    m = re.match(r'<!--\n(.*?)\n-->\n(.*)', open(f'{folder}/article.html', encoding='utf8').read(), re.S)
    head = dict(l.split(': ', 1) for l in m[1].split('\n') if ': ' in l); body = m[2]
    blocks = re.findall(r'<(?:h2|h3)>.*?</(?:h2|h3)>|<p(?: class="amz")?>.*?</p>|<ul>.*?</ul>|<ol>.*?</ol>|<table>.*?</table>|<aside .*?</aside>|<figure .*?</figure>', body, re.S)
    err = []
    def need(ok, msg):
        if not ok: err.append(msg)
    need(re.sub(r'\s', '', ''.join(blocks)) == re.sub(r'\s', '', body), 'body has markup the converter does not know')
    for k in ('title', 'slug', 'cats', 'kw', 'excerpt', 'status', 'image', 'alt', 'caption'): need(head.get(k), f'missing {k}')
    if err: return head, blocks, err
    text = html.unescape(re.sub(r'<[^>]+>', ' ', body)); words = len(text.split())
    need(re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', head['slug']), 'bad slug')
    need(head['status'] in ('draft', 'publish', 'future', 'trash'), 'bad status')
    need(set(map(int, head['cats'].split(','))) <= CATS, 'unknown category')
    need(20 <= len(head['title']) <= 100, f"title is {len(head['title'])} characters")
    need(len(head.get('seo_title') or head['title'][:60]) <= 60, 'seo_title is over 60 characters')
    need(len(head['title']) <= 60 or head.get('seo_title'), 'long title needs a seo_title')
    need(110 <= len(head['excerpt']) <= 158, f"excerpt is {len(head['excerpt'])} characters")
    need(words >= 500, f'only {words} words'); need(sum(b.startswith('<aside') for b in blocks) == 1, 'needs one teaser box')
    need('—' not in body + head['title'], 'has an em dash'); need('{{' not in body, 'has a leftover token')
    kw = [w for w in re.findall(r'[a-z0-9]+', head['kw'].lower())]; intro = re.sub(r'<[^>]+>', ' ', ' '.join(b for b in blocks if b.startswith('<p>'))[:1500]).lower()
    near = (head['title'] + ' ' + head.get('seo_title', '')).lower().replace(',', '')
    need(all(w in near for w in kw), 'focus keyword is not in the title'); need(sum(w in intro.replace(',', '') for w in kw) >= len(kw) * .7, 'focus keyword is not in the introduction')
    need(len(set(re.findall(r'href="(/[^"]+)"', body))) >= 2, 'needs two internal links')
    need(len(re.findall(r'<h2>', body)) >= 3, 'needs three h2 headings')
    for u in map(html.unescape, re.findall(r'href="([^"]+)"', body)):
        need(u.startswith(('https://', '/')), f'bad link {u}')
        if re.search(r'//(www\.)?amazon\.in/', u): need(f'tag={TAG}' in u and '/dp/' not in u, f'Amazon link needs the tag and must not be a guessed product page: {u}')
    if head['status'] == 'future':
        d = datetime.fromisoformat(head.get('date', '2000-01-01T00:00:00')).replace(tzinfo=IST); need(d > datetime.now(IST), 'date is missing or in the past')
    if head.get('keep_image') != 'yes':
        lines = hook_parts(head.get('hook', ' '))[1].split('|'); need(head.get('hook'), 'missing hook text for the image')
        need(len(lines) <= 3 and 2 <= len(' '.join(lines).split()) <= 6 and max(map(len, lines)) <= 12, 'hook needs 2 to 6 words on up to 3 lines of 12 characters'); need('₹' not in head.get('hook', ''), 'the hook font has no rupee sign')
    if not head['image'].startswith('https://'): need(os.path.exists(f"{folder}/{head['image']}"), 'image file is missing')
    return head, blocks, err

def hook_parts(text):
    """"[panel right] LINE|LINE" -> style and lines."""
    m = re.match(r'(?:\[(.*?)\] )?(.+)', text); return m[1] or '', m[2]

def hooked(clean_id, slug, hook):
    """Add the hook text to a picture in the media library. Returns the finished JPEG and the clean picture's details."""
    from PIL import Image
    import hook as H
    m = call(f'media/{clean_id}?context=edit'); s, raw = get(urllib.parse.quote(m['source_url'], safe=':/%')); assert s == 200, f'{slug}: the picture answers {s}'
    style, lines = hook_parts(hook); im = H.compose(Image.open(io.BytesIO(raw)), lines, style, slug); o = io.BytesIO(); im.save(o, 'JPEG', quality=90, optimize=True, progressive=True)
    return im, o.getvalue(), m

def add_hook(post, clean_id, slug, hook):
    """Give a post the hook version as its featured image and remember the clean one for the lead story and small thumbnails."""
    _, raw, m = hooked(clean_id, slug, hook); n = call('media', raw=raw, name=f'{slug}-hook.jpg')
    call(f"media/{n['id']}", {'alt_text': m['alt_text'], 'caption': m['caption'].get('raw', ''), 'title': m['title'].get('raw', '')})
    p = call(f'posts/{post}', {'featured_media': n['id'], 'meta': {'bytebee_clean_image': str(clean_id)}})
    assert p['featured_media'] == n['id'], f'{slug}: featured image did not stick'
    if p['meta'].get('bytebee_clean_image') != str(clean_id): note('warning', f'{slug}: the clean picture was not remembered')

def hooks(folder):
    """hooks.txt has "slug: LINE|LINE" rows for live posts. With "preview" as its first line nothing changes:
    a contact sheet comes back encrypted, since this repository is public."""
    rows = [l.strip() for l in open(f'{folder}/hooks.txt', encoding='utf8') if l.strip()]; preview = rows[0] == 'preview'; tiles = []; done = []
    for l in rows[preview:]:
        slug, hook = l.split(': ', 1)
        try:
            r = call(f'posts?slug={slug}&status=publish,future&context=edit'); assert r, 'no such post'
            clean = int(r[0]['meta'].get('bytebee_clean_image') or r[0]['featured_media']); assert clean, 'no picture'
            if preview: tiles.append(hooked(clean, slug, hook)[0].crop((128, 0, 1472, 840)).resize((400, 250)))
            else: add_hook(r[0]['id'], clean, slug, hook)
            done.append(slug)
        except Exception as e: note('error', f'{slug}: {type(e).__name__} {e}'); 
    if tiles:
        from PIL import Image
        import subprocess
        c = Image.new('RGB', (1220, 260 * ((len(tiles) + 2) // 3)))
        for i, t in enumerate(tiles): c.paste(t, (i % 3 * 410, i // 3 * 260))
        for q in (80, 65, 50, 35):   # 50 notes of 4,096 characters is all that fits
            o = io.BytesIO(); c.save(o, 'JPEG', quality=q, optimize=True)
            if len(o.getvalue()) < 140000: break
        subprocess.run(['openssl', 'smime', '-encrypt', '-binary', '-aes256', '-outform', 'DER', '-out', '/tmp/sheet.bin', 'daily/search/reader.pem'], input=o.getvalue(), check=True)
        open('/tmp/sheet.b64', 'w').write(base64.b64encode(open('/tmp/sheet.bin', 'rb').read()).decode())
    else: note('notice', f"hook text added to {len(done)}: {', '.join(done)}"); assert healthy(), 'the homepage looks broken'
    h = get(f'{SITE}/?check={time.time_ns()}')[1].decode('utf8', 'replace').split('class="section"')[0]
    note('notice', 'top of the homepage uses: ' + ', '.join(x.rsplit('/', 1)[1] for x in re.findall(r'<img[^>]+?src="([^"]+uploads[^"]+)', h)))

def upload(src, folder, slug, alt, caption, n=0):
    from PIL import Image
    if src.startswith('https://'):
        s, raw = get(src); assert s == 200 and raw, f'image download failed ({s}): {src}'
    else: raw = open(f'{folder}/{src}', 'rb').read()
    im = Image.open(io.BytesIO(raw)); im.load()
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); bg = Image.new('RGBA', im.size, '#ffffff'); bg.alpha_composite(im); im = bg
    im = im.convert('RGB'); assert im.width >= (1200 if n == 0 else 600), f'image is only {im.width}px wide'
    if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)), Image.LANCZOS)
    o = io.BytesIO(); im.save(o, 'JPEG', quality=88, optimize=True, progressive=True)
    m = call('media', raw=o.getvalue(), name=f"{slug}{'-%d' % n if n else ''}.jpg")
    call(f"media/{m['id']}", {'alt_text': alt, 'caption': caption, 'title': alt})
    return m['id'], m['source_url']

def healthy():
    out = []
    for p in ('/', '/page/2/'):
        s, h = get(f'{SITE}{p}?check={time.time_ns()}'); h = h.decode('utf8', 'replace')
        out.append(s == 200 and '</html>' in h and 'critical error' not in h.lower() and not re.search(r'(Fatal error|Warning|Parse error)</b>:', h))
    return all(out)

def retag(folder):
    """A folder with retag.txt ("slug: 12,17" on each line) only changes the topics of live posts."""
    for line in open(f'{folder}/retag.txt'):
        if not line.strip(): continue
        slug, cats = (x.strip() for x in line.split(':')); ids = [int(c) for c in cats.split(',')]
        assert set(ids) <= CATS, f'{slug}: unknown category'
        r = call(f'posts?slug={slug}&status=publish,future&context=edit'); assert r, f'{slug}: no such post'
        p = call(f"posts/{r[0]['id']}", {'categories': ids}); note('notice', f"{slug} topics={p['categories']}")

def golive(folder):
    """A folder with golive.txt (one slug per line) publishes scheduled posts now."""
    import datetime
    for slug in open(f'{folder}/golive.txt').read().split():
        r = call(f'posts?slug={slug}&status=publish,future&context=edit'); assert r, f'{slug}: no such post'
        if r[0]['status'] == 'publish': note('notice', f'{slug} was already live'); continue
        now = (datetime.datetime.utcnow() + datetime.timedelta(hours=5, minutes=30, seconds=-5)).strftime('%Y-%m-%dT%H:%M:%S')
        p = call(f"posts/{r[0]['id']}", {'status': 'publish', 'date': now}); note('notice', f"{slug} {p['status']} {p['date']}")

def page(folder):
    """A folder with page.html (header: title, slug) creates or updates a WordPress page."""
    m = re.match(r'<!--\n(.*?)\n-->\n(.*)', open(f'{folder}/page.html', encoding='utf8').read(), re.S)
    head = dict(l.split(': ', 1) for l in m[1].split('\n')); slug = head['slug']
    blocks = re.findall(r'<h2>.*?</h2>|<p(?: class="amz")?>.*?</p>|<ul>.*?</ul>|<div class="shots">.*?</div>', m[2], re.S)
    assert re.sub(r'\s', '', ''.join(blocks)) == re.sub(r'\s', '', m[2]), f'{slug}: markup the converter does not know'
    old = call(f'pages?slug={slug}&status=publish,draft,private&context=edit')
    if old and old[0]['status'] == 'publish' and head.get('update') != 'yes': return note('notice', f"page {slug} already live, left alone")
    p = call(f"pages/{old[0]['id']}" if old else 'pages', {'title': head['title'], 'slug': slug, 'status': 'publish', 'comment_status': 'closed', 'content': '\n\n'.join(block(b, {}) for b in blocks)})
    s, _ = get(f"{p['link']}?check={time.time_ns()}"); note('notice' if s == 200 and p['slug'] == slug else 'error', f"page {p['link']} status={p['status']} answers {s}")

def titles(folder):
    """titles.txt: "slug: title" sets the browser and Google title of a live post."""
    for l in open(f'{folder}/titles.txt', encoding='utf8').read().strip().split('\n'):
        slug, t = l.split(': ', 1); assert len(t) <= 60, f'{slug}: title is over 60 characters'
        r = call(f'posts?slug={slug}&context=edit'); assert r, f'{slug} not found'
        p = call(f"posts/{r[0]['id']}", {'meta': {'bytebee_seo_title': t}}); note('notice', f"{slug} title set: {p['meta'].get('bytebee_seo_title')}")

def send(folder):
    if os.path.exists(f'{folder}/titles.txt'): return titles(folder)
    if os.path.exists(f'{folder}/plugins.txt'):
        import plugincheck; return plugincheck.run(open(f'{folder}/plugins.txt').read())
    if os.path.exists(f'{folder}/audit.txt'):
        import audit; return audit.run(open(f'{folder}/audit.txt').read())
    if os.path.exists(f'{folder}/page.html'): return page(folder)
    if os.path.exists(f'{folder}/golive.txt'): return golive(folder)
    if os.path.exists(f'{folder}/hooks.txt'): return hooks(folder)
    if os.path.exists(f'{folder}/retag.txt'): return retag(folder)
    head, blocks, err = load(folder)
    slug = head.get('slug', folder); old = None
    if err: raise SystemExit(f'{slug}: ' + '; '.join(err))
    for st in ('publish', 'future', 'draft', 'pending', 'private'):
        r = call(f'posts?slug={slug}&status={st}&context=edit')
        if r: old = r[0]; break
    if head['status'] == 'trash':
        assert old and old['status'] == 'draft', 'only a draft can be put in the trash'
        r = urllib.request.Request(API + f"posts/{old['id']}", method='DELETE', headers=dict(UA, Authorization='Basic ' + base64.b64encode(f"{os.environ['WP_USER']}:{os.environ['WP_APP_PASSWORD']}".encode()).decode()))
        urllib.request.urlopen(r, timeout=60); return note('notice', f'{slug} moved to trash')
    if old and old['status'] == 'publish' and head.get('update') != 'yes': return note('notice', f"{slug} already live, left alone {old['link']}")
    for l in sorted(set(re.findall(r'href="(/[^"#]*)', ''.join(blocks)))):
        s, _ = get(SITE + l); assert s == 200, f'internal link {l} answers {s}'
    before = healthy()
    figs = {}
    for n, (f, a, c) in enumerate(re.findall(r'<figure data-img="(.*?)" data-alt="(.*?)">(.*?)</figure>', ''.join(blocks), re.S), 1):
        figs[f] = upload(f, folder, slug, html.unescape(a), c, n)
    body = {'title': head['title'], 'slug': slug, 'categories': [int(c) for c in head['cats'].split(',')], 'excerpt': head['excerpt'],
            'content': '\n\n'.join(block(b.strip(), figs) for b in blocks),
            'meta': {'bytebee_seo_title': head.get('seo_title', ''), 'bytebee_meta_description': head['excerpt'], 'bytebee_focus_keyword': head['kw']}}
    if old: json.dump(old, open(f'/tmp/backup-{slug}.json', 'w'))
    reuse = old and old['featured_media'] and head.get('keep_image') == 'yes'
    if not reuse: body['featured_media'] = upload(head['image'], folder, slug, head['alt'], head['caption'])[0]
    target = head['status']
    if not old or old['status'] != 'publish': body['status'] = 'draft'
    p = call(f"posts/{old['id']}" if old else 'posts', body); i = p['id']
    assert p['featured_media'], 'featured image did not stick'
    if p['meta'].get('bytebee_focus_keyword') != head['kw']: note('warning', f'{slug}: search fields were not saved')
    if not reuse: add_hook(i, p['featured_media'], slug, head['hook'])
    if target == 'future': p = call(f'posts/{i}', {'status': 'future', 'date': head['date']})
    elif target == 'publish' and p['status'] != 'publish': p = call(f'posts/{i}', {'status': 'publish', 'date_gmt': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%S')})
    if p['status'] == 'publish':
        time.sleep(4); s, h = get(f"{p['link']}?check={time.time_ns()}"); h = h.decode('utf8', 'replace')
        checks = {'loads': s == 200, 'image': 'og:image' in h, 'description': html.escape(head['excerpt'][:40]) in h or head['excerpt'][:40] in h, 'schema': '"BreadcrumbList"' in h,
                  'sitemap': slug in get(f'{SITE}/wp-sitemap-posts-post-1.xml?c={time.time_ns()}')[1].decode('utf8', 'replace'),
                  'disclosure': 'amazon.in/' not in ''.join(blocks) or 'As an Amazon Associate' in h}
        bad = [k for k, v in checks.items() if not v]
        if not checks['loads'] or (before and not healthy()):
            if not (old and old['status'] == 'publish'): call(f'posts/{i}', {'status': 'draft'})
            raise SystemExit(f'{slug}: the page or homepage broke, so the post went back to draft')
        if bad: note('warning', f"{slug}: check {', '.join(bad)}")
    note('notice', f"{slug} id={i} status={p['status']} date={p['date']} {p['link']}")

if __name__ == '__main__':
    a = sys.argv[1:]; check = '--check' in a; bad = 0
    if a and not check:   # some GitHub machines cannot reach the host: stop at once, so the run can be repeated on another
        try: urllib.request.urlopen(urllib.request.Request(SITE + '/robots.txt', headers=UA), timeout=20).read()
        except urllib.error.HTTPError: pass
        except OSError as e: note('error', f'this machine cannot reach the site ({e}): re-run the failed job'); sys.exit(1)
    for f in [x for x in a if not x.startswith('--')]:
        if not os.path.exists(f'{f}/article.html') and (check or (not any(os.path.exists(f'{f}/{x}.txt') for x in ('retag', 'golive', 'hooks', 'audit', 'titles', 'plugins')) and not os.path.exists(f'{f}/page.html'))): continue
        try:
            if check:
                h, b, e = load(f); print('BAD ' if e else 'ok  ', f, e); bad += bool(e)
            else: send(f)
        except (SystemExit, Exception) as e:
            d = e.read().decode('utf8', 'replace')[:300] if isinstance(e, urllib.error.HTTPError) else ''
            note('error', f'{f}: {type(e).__name__} {e} {d}'.replace('\n', ' ')); bad += 1
    sys.exit(bool(bad))
