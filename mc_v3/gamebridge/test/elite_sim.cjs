// Fake Elite for tests: serves GET /hbnf/g with the cart's real game code (site/phone/engine.js is the
// firmware session and games compiled to wasm by mc_v3/games/build.py). Like the cart's server it
// replies with Connection: close and drops connections idle for 3 s. /_log returns every request.
// Usage: node elite_sim.cjs <port>
const fs=require('fs'),http=require('http'),vm=require('vm');
const box={window:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/../../site/phone/engine.js','utf8'),box);
const wasm=Buffer.from(box.window.HBNF_ENGINE.b64,'base64');
const T0=Date.now();const clock=()=>((Date.now()-T0+1000)>>>0);
const LOG=[];let X=null;
function cmd(o,id,a){X.clear();let m=new Uint8Array(X.memory.buffer);a=Object.assign({},a,{o});
 ['o','g','d','p','t','s','e','h','v'].forEach((k,i)=>{if(a[k]===undefined)return;const at=X.arg(i),v=String(a[k]).slice(0,15);for(let j=0;j<v.length;j++)m[at+j]=v.charCodeAt(j)});
 let p=X.cmd(id>>>0,clock()),s='';m=new Uint8Array(X.memory.buffer);while(m[p])s+=String.fromCharCode(m[p++]);return s}
WebAssembly.instantiate(wasm,{}).then(r=>{X=r.instance.exports;X.__wasm_call_ctors();
 setInterval(()=>X.frame(clock()),28);
 const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://x');
  if(u.pathname==='/_log'){res.writeHead(200,{'Content-Type':'application/json','Connection':'close'});res.end(JSON.stringify(LOG));return}
  if(u.pathname!=='/hbnf/g'){res.writeHead(404,{'Connection':'close'});res.end();return}
  const q=Object.fromEntries(u.searchParams);const o=q.o||'',i=+q.i||0;delete q.o;delete q.i;delete q._;
  const body=cmd(o,i,q);LOG.push({t:Date.now()-T0,o,i,q,s:JSON.parse(body)});
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store','Access-Control-Allow-Origin':'*','Connection':'close'});res.end(body)});
 srv.keepAliveTimeout=0;srv.on('connection',s=>{s.setTimeout(3000,()=>s.destroy())});
 srv.listen(+process.argv[2]||18080,'127.0.0.1',()=>console.log('elite_sim ready'))});
