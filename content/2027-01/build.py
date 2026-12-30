import re,json,glob,os,html
d=os.path.dirname(os.path.abspath(__file__)); out=[]
def conv(b):
    b=b.strip(); t=re.match(r'<(\w+)',b).group(1)
    if t=='p': return f'<!-- wp:paragraph -->\n{b}\n<!-- /wp:paragraph -->'
    if t=='h2': return f'<!-- wp:heading -->\n{b.replace("<h2>","<h2 class=\"wp-block-heading\">")}\n<!-- /wp:heading -->'
    if t=='h3': return f'<!-- wp:heading {{"level":3}} -->\n{b.replace("<h3>","<h3 class=\"wp-block-heading\">")}\n<!-- /wp:heading -->'
    if t=='ul':
        li=''.join(f'<!-- wp:list-item -->\n{x}\n<!-- /wp:list-item -->' for x in re.findall(r'<li>.*?</li>',b,re.S))
        return f'<!-- wp:list -->\n<ul class="wp-block-list">{li}</ul>\n<!-- /wp:list -->'
    if t=='table':
        b=b.replace('\n','').replace('<table>','<table class="has-fixed-layout">')
        return f'<!-- wp:table -->\n<figure class="wp-block-table">{b}</figure>\n<!-- /wp:table -->'
    if t=='aside':
        l,x=re.match(r'<aside data-label="(.*?)">(.*?)</aside>',b,re.S).groups()
        return ('<!-- wp:html -->\n<aside style="background:#0c0c0d;color:#fff;border-left:5px solid #ffc21a;border-radius:12px;padding:20px 24px;margin:0 0 28px">'
            f'<div style="font:700 .85rem/1.4 var(--display);color:#ffc21a;margin-bottom:6px">{l}</div>'
            f'<div style="font:600 1.25rem/1.4 var(--display)">{x}</div></aside>\n<!-- /wp:html -->')
    if t=='figure':  # <figure data-img="file" data-alt="..">caption</figure>; the updater fills in {{URL:file}} and {{ID:file}}
        f,a,x=re.match(r'<figure data-img="(.*?)" data-alt="(.*?)">(.*?)</figure>',b,re.S).groups()
        return (f'<!-- wp:image {{"id":{{{{ID:{f}}}}},"sizeSlug":"full","linkDestination":"none"}} -->\n<figure class="wp-block-image size-full"><img src="{{{{URL:{f}}}}}" alt="{a}" class="wp-image-{{{{ID:{f}}}}}"/>'
            f'<figcaption class="wp-element-caption">{x}</figcaption></figure>\n<!-- /wp:image -->')
    raise SystemExit(b)
for f in sorted(glob.glob(d+'/src/*.html')):
    s=open(f).read(); h,body=re.match(r'<!--\n(.*?)\n-->\n(.*)',s,re.S).groups()
    m=dict(l.split(': ',1) for l in h.split('\n'))
    blocks=re.findall(r'<(?:p|h2|h3)>.*?</(?:p|h2|h3)>|<ul>.*?</ul>|<table>.*?</table>|<aside .*?</aside>|<figure .*?</figure>',body,re.S)
    assert re.sub(r'\s','',''.join(blocks))==re.sub(r'\s','',body),f
    c='\n\n'.join(map(conv,blocks)); w=len(re.sub(r'<[^>]+>',' ',body).split())
    out.append(dict(title=m['title'],slug=m['slug'],status='draft',categories=[int(x) for x in m['cats'].split(',')],excerpt=m['excerpt'],content=c))
    print(os.path.basename(f),w,'words | title',len(m['title']),'| excerpt',len(m['excerpt']), re.findall(r'href="(/[^"]+)"',body))
json.dump(out,open(d+'/posts.json','w'),ensure_ascii=False,indent=1)
