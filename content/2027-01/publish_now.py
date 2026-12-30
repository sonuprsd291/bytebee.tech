"""Publishes the 7 scheduled posts now, in planned order. Dry run by default; --apply publishes. Safe to re-run: posts already live are left alone."""
import json,os,sys,base64,time,urllib.request,urllib.error,re
from datetime import datetime,timedelta,timezone
B='https://bytebee.tech/wp-json/wp/v2/'; APPLY='--apply' in sys.argv
A='Basic '+base64.b64encode(f"{os.environ['WP_USER']}:{os.environ['WP_APP_PASSWORD']}".encode()).decode()
def call(p,data=None):
    r=urllib.request.Request(B+p,data=json.dumps(data).encode() if data else None,headers={'Authorization':A,'Content-Type':'application/json','User-Agent':'Mozilla/5.0'})
    return json.load(urllib.request.urlopen(r,timeout=60))
P=[call(f'posts/{i}?context=edit') for i in range(718,725)]
bad=[]
for p in P:
    c=p['content']['raw']; ok=p['status'] in('future','publish') and p['featured_media'] and '{{' not in c and c.count('<aside')==1
    print('OK ' if ok else 'BAD',p['id'],p['status'],p['slug'],p['title']['raw']); ok or bad.append(p['id'])
if bad: sys.exit(f'Stopped, nothing published: {bad}')
if not APPLY: sys.exit('Dry run only')
t0=datetime.now(timezone.utc)-timedelta(minutes=8)
for n,p in enumerate(P):
    if p['status']=='publish': print('ALREADY LIVE',p['id'],p['link']); continue
    r=call(f"posts/{p['id']}",{'status':'publish','date_gmt':(t0+timedelta(minutes=n)).strftime('%Y-%m-%dT%H:%M:%S')})
    print(r['id'],r['status'],r['date'],r['link'])
    if r['status']!='publish': sys.exit('Stopped: not published')
time.sleep(3)
def get(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=40) as x: return x.status,x.read().decode('utf8','replace')
    except urllib.error.HTTPError as e: return e.code,''
for p in P:
    u=f"https://bytebee.tech/{p['slug']}/"; s,h=get(u)
    links=sorted(set(re.findall(r'href="(/[a-z0-9-]+/)"',p['content']['raw']))); L={l:get('https://bytebee.tech'+l)[0] for l in links}
    print(s,u,'box' if 'border-left:5px solid #ffc21a' in h else 'NO BOX','caption' if 'wrap-caption' in h else 'NO CAPTION','PHP ERROR' if re.search(r'(Fatal error|Warning):.* on line',h) else 'clean',L)
