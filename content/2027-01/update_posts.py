"""Updates the 7 SCHEDULED posts with new titles, teaser boxes and official photos. Default is a dry run; pass --apply to write.
Touches a post only while it is still scheduled and its title and content are exactly what we last uploaded (posts.prev.json)."""
import json,os,sys,base64,re,urllib.request,time
d=os.path.dirname(os.path.abspath(__file__)); B='https://bytebee.tech/wp-json/wp/v2/'; APPLY='--apply' in sys.argv
A='Basic '+base64.b64encode(f"{os.environ['WP_USER']}:{os.environ['WP_APP_PASSWORD']}".encode()).decode()
def call(p,data=None,raw=None,name=None):
    h={'Authorization':A,'User-Agent':'Mozilla/5.0','Content-Type':'application/json'}
    if raw: h.update({'Content-Type':'image/jpeg','Content-Disposition':f'attachment; filename="{name}"'})
    r=urllib.request.Request(B+p,data=raw or (json.dumps(data).encode() if data else None),headers=h)
    return json.load(urllib.request.urlopen(r,timeout=90))
new={p['slug']:p for p in json.load(open(d+'/posts.json'))}; prev={p['slug']:p for p in json.load(open(d+'/posts.prev.json'))}
photos=json.load(open(d+'/photos.json'))  # {files:{name:{alt,caption}}, featured:{slug:name}}
live={}
for i in range(718,725):
    p=call(f'posts/{i}?context=edit'); live[p['slug']]=p
bdir=os.environ.get('BACKUP_DIR',d); json.dump(live,open(f'{bdir}/posts-backup-{int(time.time())}.json','w'),ensure_ascii=False)
ok=[]
for s,p in live.items():
    bad=[k for k in('title','content') if p[k]['raw'].strip()!=prev[s][k].strip()]
    if p['status']!='future' or bad: print('SKIP',p['id'],s,p['status'],'changed:',bad)
    else: ok.append(s); print('READY',p['id'],s,p['date'],'->',new[s]['title'])
if not APPLY: sys.exit('Dry run only')
assert len(ok)==7,'Not all 7 match; nothing written'
m={}
for n,x in photos['files'].items():
    r=call('media',raw=open(os.environ['PHOTO_DIR']+'/'+n,'rb').read(),name=n); m[n]=r
    call(f"media/{r['id']}",{'alt_text':x['alt'],'caption':x['caption']}); print('MEDIA',r['id'],r['source_url'])
for s in ok:
    c=re.sub(r'\{\{(ID|URL):(.*?)\}\}',lambda t:str(m[t[2]]['id']) if t[1]=='ID' else m[t[2]]['source_url'],new[s]['content']); assert '{{' not in c
    b={'title':new[s]['title'],'content':c}
    if s in photos['featured']: b['featured_media']=m[photos['featured'][s]]['id']
    r=call(f"posts/{live[s]['id']}",b)
    print('DONE',r['id'],r['status'],r['date'],r['date']==live[s]['date'],r['slug']==s,r['featured_media'],'box' if '<aside' in r['content']['raw'] else 'NO BOX',r['title']['raw'])
