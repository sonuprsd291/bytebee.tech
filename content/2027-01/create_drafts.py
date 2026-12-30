"""Creates posts.json as WordPress DRAFTS. Never publishes, never edits an existing post."""
import json,os,base64,urllib.request,urllib.parse
d=os.path.dirname(os.path.abspath(__file__)); B='https://bytebee.tech/wp-json/wp/v2/'
A='Basic '+base64.b64encode(f"{os.environ['WP_USER']}:{os.environ['WP_APP_PASSWORD']}".encode()).decode()
def call(p,data=None):
    r=urllib.request.Request(B+p,data=json.dumps(data).encode() if data else None,headers={'Authorization':A,'Content-Type':'application/json','User-Agent':'Mozilla/5.0'})
    return json.load(urllib.request.urlopen(r,timeout=60))
have=[(x['id'],x['slug'],x['title']['raw'],x['status']) for x in call('posts?context=edit&per_page=100&status=publish,draft,pending,future,private')]
for p in json.load(open(d+'/posts.json')):
    assert p['status']=='draft'
    dup=[h for h in have if h[1]==p['slug'] or h[2]==p['title']]
    if dup: print('SKIP exists',dup); continue
    r=call('posts',p); print(r['id'],r['status'],r['slug'],f"https://bytebee.tech/wp-admin/post.php?post={r['id']}&action=edit")
