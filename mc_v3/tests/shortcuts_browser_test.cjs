const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../site/cart-shortcuts.js','utf8');let count=0;
function setup(overrides={}){let timer=[],req=[],clicks=0,nav=[],toasts=[],now=100000;
 const doc={hidden:false,activeElement:null,querySelector:()=>null,addEventListener:()=>{}};
 const mx={disabled:false,click(){clicks++}},loc={protocol:'http:',hostname:'192.168.77.1',assign(v){nav.push(v)}};
 const cart={ready:true,state:{HBNF:{allOff:false,matrixBrightness:55}},toast(t){toasts.push(t)}};
 const dash={online:true,lastOk:now,label:'GLOW',entries:['Player -2'],U:{mx}};
 const ctx={document:doc,location:loc,Cart:cart,Dash:dash,Date:{now:()=>now},setTimeout:f=>timer.push(f),XMLHttpRequest:class{open(m,u){this.method=m;this.url=u}send(){req.push(this)}}};ctx.window=ctx;ctx.top=ctx;
 overrides.prepare?.(ctx);vm.runInNewContext(src,ctx);
 return{ctx,doc,cart,dash,mx,req,nav,toasts,get clicks(){return clicks},step(j){const r=req.shift();assert.ok(r);r.status=200;r.responseText=JSON.stringify(j);r.onload();const next=timer.shift();if(next)next()},tick(){timer.shift()?.()},setNow(v){now=v}};
}
function j(seq,events=[],extra={}){return{nav:1,boot:3,seq,c:[1,0],events,...extra}}
function test(name,fn){fn();count++;console.log('PASS',name)}
test('first lease does not replay old command',()=>{let s=setup();s.step(j(1,[[1,'x',5]]));assert.equal(s.nav.length,0)});
test('X opens official Arcade once',()=>{let s=setup();s.step(j(1));s.step(j(2,[[2,'x',3]]));s.step(j(2,[[2,'x',8]]));assert.deepEqual(s.nav,['http://arcade.hbnightflyers.com/'])});
test('Y uses existing score button',()=>{let s=setup();s.step(j(1));s.step(j(2,[[2,'y',5]]));assert.equal(s.clicks,1)});
test('old, future and malformed events rejected',()=>{let s=setup();s.step(j(5));s.step(j(6,[[4,'x',1],[7,'x',1],[6,'y',1001],[6,'x',-1],['6','x',1]]));assert.equal(s.nav.length+s.clicks,0)});
test('boot change discards pending commands',()=>{let s=setup();s.step(j(1));s.step(j(2,[[2,'x',1]],{boot:4}));assert.equal(s.nav.length,0)});
test('lease loss discards pending commands',()=>{let s=setup();s.step(j(1));s.step(j(2,[],{nav:0}));s.step(j(3,[[3,'x',1]]));assert.equal(s.nav.length,0)});
test('hidden page cannot navigate',()=>{let s=setup();s.step(j(1));s.doc.hidden=true;s.step(j(2,[[2,'x',1]]));assert.equal(s.nav.length,0)});
test('editing input blocks shortcut',()=>{let s=setup();s.step(j(1));s.doc.activeElement={tagName:'INPUT'};s.step(j(2,[[2,'x',1]]));assert.equal(s.nav.length,0)});
test('open overlay blocks shortcut',()=>{let s=setup();s.step(j(1));s.doc.querySelector=()=>({});s.step(j(2,[[2,'x',1]]));assert.equal(s.nav.length,0)});
test('global off blocks scores',()=>{let s=setup();s.step(j(1));s.cart.state.HBNF.allOff=true;s.step(j(2,[[2,'y',1]]));assert.equal(s.clicks,0);assert.deepEqual(s.toasts,['Lights are off'])});
test('stale scores blocked',()=>{let s=setup();s.step(j(1));s.setNow(130001);s.step(j(2,[[2,'y',1]]));assert.equal(s.clicks,0)});
test('offline scores blocked',()=>{let s=setup();s.step(j(1));s.dash.online=false;s.step(j(2,[[2,'y',1]]));assert.equal(s.clicks,0)});
test('tag data not mistaken for scores',()=>{let s=setup();s.step(j(1));s.dash.label='TAGS';s.step(j(2,[[2,'y',1]]));assert.equal(s.clicks,0)});
test('hidden tray iframe does not claim lease',()=>{let s=setup({prepare:c=>{c.top={}}});assert.equal(s.req.length,0)});
test('public HTTPS does not claim lease',()=>{let s=setup({prepare:c=>{c.location.protocol='https:'}});assert.equal(s.req.length,0)});
test('wrong host does not claim lease',()=>{let s=setup({prepare:c=>{c.location.hostname='example.com'}});assert.equal(s.req.length,0)});
test('unsigned sequence rollover supported',()=>{let s=setup();s.step(j(0xffffffff));s.step(j(0,[[0,'y',5]]));assert.equal(s.clicks,1)});
console.log(count+'/'+count+' passed');
