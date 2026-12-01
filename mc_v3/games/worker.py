#!/usr/bin/env python3
"""Bundle the phone arcade into one Cloudflare module worker (hbnf-arcade: arcade.hbnightflyers.com, plus route hbnightflyers.com/arcade*)."""
import hashlib,json,pathlib
S=pathlib.Path(__file__).resolve().parent.parent/'site'
files={'index.html':'phone/index.html','phone.css':'phone/phone.css','local.js':'phone/local.js','engine.js':'phone/engine.js','me.js':'me.js',
 'arcade.js':'arcade.js','arcade.css':'arcade.css','family.css':'family.css','stats/hbdata.js':'stats/hbdata.js','stats/hbstats.js':'stats/hbstats.js','board.js':'board.js'}
body={k:(S/v).read_text() for k,v in files.items()}
v=hashlib.sha256(''.join(body[k] for k in sorted(body)).encode()).hexdigest()[:10]
body={k:t.replace('__V__',v) for k,t in body.items()}
js='''const V=%s,F=%s;
const T={html:'text/html',css:'text/css',js:'application/javascript'};
export default{async fetch(req){const u=new URL(req.url);let p=u.pathname;
 const H=u.hostname,sub=H.startsWith('arcade.'),pre=p==='/arcade'||p.startsWith('/arcade/');
 const c=((req.headers.get('cookie')||'').match(/(?:^|;\\s*)hbme=([A-Za-z0-9_-]{8,40})(?:;|$)/)||[])[1];
 // one device cookie for every hbnightflyers.com host; the older host-only cookie is dropped
 const jar=(h,d)=>{if(/(^|\\.)hbnightflyers\\.com$/.test(H)){if(!sub)h.append('set-cookie','hbme=; Path=/; Max-Age=0; Secure');h.append('set-cookie',ck(d)+'; Domain=hbnightflyers.com')}else h.append('set-cookie',ck(d));return h};
 const ck=d=>'hbme='+d+'; Path=/; Max-Age=34560000; Secure; HttpOnly; SameSite=Lax';
 if(!sub&&!pre)return fetch(req);
 if(sub&&!pre&&p!=='/')return Response.redirect('https://hbnightflyers.com'+p+u.search,302);
 p=(pre?p.slice(8):'')||'index.html';
 if(!sub&&H==='hbnightflyers.com'&&p!=='id'&&p!=='me.js'){const h=new Headers({location:'https://arcade.hbnightflyers.com/'+(p==='index.html'?'':'arcade/'+p)+u.search,'cache-control':'no-store'});return new Response(null,{status:301,headers:c?jar(h,c):h})}
 if(p==='id'){ // server-set cookie: the anonymous device id, so Safari keeps it
  if(req.method!=='POST')return new Response('',{status:405});
  const o=req.headers.get('origin');if(o&&o!==u.origin)return new Response('',{status:403});
  const ok=s=>/^[A-Za-z0-9_-]{8,40}$/.test(s||'');
  const b=(await req.text()).slice(0,64);const d=(!u.searchParams.has('reset')&&c)||(ok(b)?b:crypto.randomUUID().replace(/-/g,'').slice(0,24));
  return new Response(JSON.stringify({d}),{headers:jar(new Headers({'content-type':'application/json','cache-control':'no-store'}),d)})}
 const t=F[p];if(t===undefined)return new Response('Not found',{status:404});
 return new Response(t,{headers:{'content-type':T[p.split('.').pop()]+'; charset=utf-8','cache-control':u.searchParams.get('v')===V?'public, max-age=31536000, immutable':'no-cache','x-content-type-options':'nosniff','referrer-policy':'same-origin'}})}};
'''%(json.dumps(v),json.dumps(body))
out=pathlib.Path(__file__).resolve().parent/'dist';out.mkdir(exist_ok=True);(out/'worker.js').write_text(js);print('worker',len(js),'v',v)
pub=out/'public/arcade'
for k,t in body.items():
    f=pub/k;f.parent.mkdir(parents=True,exist_ok=True);f.write_text(t)
