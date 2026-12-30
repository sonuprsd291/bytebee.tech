"""Insert Amazon links into live posts. Edits the live block content in place; run on the Mac.
Usage: python3 add_amazon.py <keys.env> [--write]"""
import sys,json,base64,urllib.request,os,time,re
S='https://bytebee.tech/wp-json/wp/v2/posts/'; T='bytebee05-21'
def a(url,text): return f'<!-- wp:paragraph {{"className":"amz"}} -->\n<p class="amz"><a href="{url}&amp;tag={T}" target="_blank" rel="sponsored nofollow noopener">{text}</a></p>\n<!-- /wp:paragraph -->'
def s(q): return 'https://www.amazon.in/s?k='+q.replace(' ','+')
IQ=a('https://www.amazon.in/b?node=224491715031','See the iQOO 16 page on Amazon')
# post: [(text that must occur exactly once; the button goes after the block holding it, button)]
E={
718:[('iQOO sells the phone through Amazon in India.',IQ)],
719:[('The OnePlus 15 launched at ₹72,999.',a(s('oneplus 15 5g'),'Check the OnePlus 15 price on Amazon'))],
720:[('It pairs the Snapdragon 8 Elite Extreme Gen 6 with a 2K 165Hz screen',IQ)],
722:[('you ride, deliver, travel or spend long days away from a charger.',a(s('realme narzo 100x 5g'),'Check the Narzo 100x 5G price on Amazon')),
     ('you change phones rarely, or you are buying for a parent.',a(s('poco m8x 5g'),'Check the Poco M8x 5G price on Amazon')),
     ('you need reliable 5G for calls, UPI and social media.',a(s('lava virat v1 pro 5g'),'Check the Virat V1 Pro 5G price on Amazon'))],
}
def edit(raw,edits):
    for key,btn in edits:
        assert raw.count(key)==1,('anchor',key,raw.count(key))
        assert btn not in raw,('already there',key)
        end='<!-- /wp:paragraph -->'; i=raw.index(end,raw.index(key))+len(end)
        raw=raw[:i]+'\n\n'+btn+raw[i:]
    return raw
if __name__=='__main__':
    env=dict(l.strip().split('=',1) for l in open(sys.argv[1]) if '=' in l and not l.startswith('#'))
    v=lambda k: env[k].strip().strip('"\'')
    auth='Basic '+base64.b64encode(f"{v('WP_USER')}:{v('WP_APP_PASSWORD')}".encode()).decode()
    def call(i,body=None):
        r=urllib.request.Request(f'{S}{i}?context=edit',data=json.dumps(body).encode() if body else None,headers={'Authorization':auth,'Content-Type':'application/json','User-Agent':'Mozilla/5.0'})
        return json.load(urllib.request.urlopen(r,timeout=60))
    live={i:call(i) for i in E}
    b=f'amazon-backup-{int(time.time())}.json'; json.dump(live,open(b,'w'),ensure_ascii=False); print('backup',os.path.abspath(b))
    new={i:edit(p['content']['raw'],E[i]) for i,p in live.items()}
    for i,p in live.items(): assert p['status']=='publish',(i,p['status'])
    print('anchors ok for',list(new))
    if '--write' in sys.argv:
        for i,c in new.items():
            r=call(i,{'content':c}); print(i,r['status'],r['link'],'saved' if r['content']['raw'].strip()==c.strip() else 'DIFFERS')
