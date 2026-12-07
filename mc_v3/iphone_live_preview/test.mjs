// Run: node mc_v3/iphone_live_preview/test.mjs
// Executes actual inline source, with deterministic numerical and mocked browser lifecycle fixtures.
import {readFileSync} from "node:fs";
async function verify(html){
  const script=html.split("<script>\n")[1]?.split("</script>")[0];
  if(!script)throw Error("inline script missing");
  const E=new Function(script.replace(/browserMain\(\);\s*$/,"return engineFactory();"))();
  const results=[];
  async function check(name,fn){try{if(!await fn())throw Error("assertion failed");results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:String(e)})}}
  const db=new Float32Array(1024).fill(-Infinity),pcm=new Float32Array(2048).fill(.1);
  await check("finite silence",()=>E.features(db,new Float32Array(2048),48000).bands.every(x=>x>=0&&Number.isFinite(x)));
  await check("frequency bands independent",()=>{for(const [hz,k] of [[100,0],[400,1],[1200,2],[5000,3]]){let a=new Float32Array(1024).fill(-120);a[Math.round(hz/48000*2048)]=-10;const f=E.features(a,pcm,48000);if(f.bands.indexOf(Math.max(...f.bands))!==k)return false}return true});
  await check("RMS",()=>Math.abs(E.features(db,pcm,48000).rms-.1)<1e-6);
  let r=new E.Reader(),f;
  for(let i=0;i<360;i++)f=r.step(E.demo(i/30),i/30);
  await check("120 BPM synthetic rhythm",()=>Math.abs(f.bpm-120)<3&&f.events>=19);
  await check("silence expires BPM and fades",()=>{for(let i=360;i<510;i++)f=r.step({rms:0,bands:[0,0,0,0]},i/30);return !f.active&&f.bpm===0&&f.energy<.01&&f.pulse<.01});
  await check("steady tone produces at most one startup beat",()=>{let rd=new E.Reader(),n=0;for(let i=0;i<180;i++)if(rd.step({rms:.1,bands:[.02,.02,.02,.02]},i/30).beat)n++;return n<=1});
  await check("invalid frame rejects",()=>{try{new E.Reader().step({rms:1,bands:[0]},0);return false}catch{return true}});
  await check("non-monotonic clock rejects",()=>{let rd=new E.Reader();rd.step(E.demo(1),1);try{rd.step(E.demo(0),0);return false}catch{return true}});
  await check("long gap resets",()=>{let rd=new E.Reader();for(let i=0;i<150;i++)rd.step(E.demo(i/30),i/30);let x=rd.step({rms:0,bands:[0,0,0,0]},30);return !x.active&&x.bpm===0&&x.events===0});
  const feat={levels:[.8,.4,.7,.3],energy:.7,pulse:.6};
  const render=(c,t=0)=>new E.Renderer().frame(feat,t,c),total=a=>a.reduce((s,v)=>s+v,0),neq=(a,b)=>a.some((x,i)=>x!==b[i]);
  await check("three layouts exact RGB bytes and brightness cap",()=>["flow","prism","orbit"].every(style=>{let a=render({style});return a.length===1536&&Math.max(...a)<=143&&total(a)>0}));
  await check("distinct styles",()=>neq(render({style:"flow"}),render({style:"orbit"}))&&neq(render({style:"prism"}),render({style:"orbit"})));
  await check("energy controls brightness",()=>total(render({energy:1}))>total(render({energy:.1}))*2);
  await check("variation changes shape",()=>neq(render({variation:0}),render({variation:1})));
  await check("zero motion fixes geometry for same audio",()=>{let rr=new E.Renderer(),a=rr.frame(feat,0,{motion:0}),b=rr.frame(feat,.1,{motion:0});return !neq(a,b)});
  await check("positive motion evolves geometry",()=>{let rr=new E.Renderer(),a=rr.frame(feat,0,{motion:1}),b=rr.frame(feat,.1,{motion:1});return neq(a,b)});
  await check("deterministic pixel output",()=>!neq(render({}),render({})));
  await check("silence dimmer than music",()=>total(new E.Renderer().frame({levels:[0,0,0,0],energy:0,pulse:0},0,{}))<total(render({}))*.15);
  await check("invalid numeric input cannot brighten preview",()=>{let rd=new E.Reader();let x=rd.step({rms:NaN,bands:[NaN,Infinity,-1,NaN]},0);return !x.active&&x.levels.every(v=>v===0)});
  function mock({secure=true,request=null}={}){
    const els={},events={},windowEvents={},queue=new Map(),tracks=[],contexts=[],revoked=[],usedPlayers=new Set();let next=0,time=0,lastPaint=null;
    function element(id){return {id,value:"0",disabled:false,hidden:false,paused:true,textContent:"",listeners:{},pause(){this.paused=true},async play(){this.paused=false},load(){},removeAttribute(k){delete this[k]},addEventListener(k,fn){this.listeners[k]=fn},cloneNode(){return element(id)},replaceWith(e){els[id]=e}}}
    for(const id of ["matrix","status","energy","variation","motion","energyval","variationval","motionval","style","player","stop","mic","demo","file","bpm","signal","band0","band1","band2","band3"])els[id]=element(id);
    els.energy.value="65";els.variation.value="55";els.motion.value="65";els.style.value="flow";
    els.matrix.getContext=()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:image=>{lastPaint=image.data.slice()}});
    const document={getElementById:id=>els[id],hidden:false,addEventListener:(k,v)=>events[k]=v};
    function node(){return {connect(){},disconnect(){}}}
    class AudioContext{
      constructor(){this.state="suspended";this.sampleRate=48000;this.destination=node();contexts.push(this)}
      async resume(){this.state="running"}async close(){this.state="closed"}
      createAnalyser(){return {...node(),fftSize:2048,frequencyBinCount:1024,getFloatFrequencyData(a){a.fill(-30)},getFloatTimeDomainData(a){a.fill(.1)}}}
      createGain(){const gain={...node(),gain:{value:1}};this.gain=gain;return gain}
      createMediaStreamSource(){return node()}
      createMediaElementSource(p){if(usedPlayers.has(p))throw Error("same media element reused");usedPlayers.add(p);return node()}
    }
    function newStream(){const track={stopped:false,stop(){this.stopped=true},addEventListener(k,f){this[k]=f}};tracks.push(track);return {getTracks:()=>[track]}}
    const window={AudioContext,isSecureContext:secure,addEventListener:(k,v)=>windowEvents[k]=v};
    const navigator={mediaDevices:{getUserMedia:request||(()=>Promise.resolve(newStream()))}};
    const performance={now:()=>time},URL={createObjectURL:()=>"blob:fixture",revokeObjectURL:u=>revoked.push(u)};
    function requestAnimationFrame(f){queue.set(++next,f);return next}
    function cancelAnimationFrame(id){queue.delete(id)}
    new Function("document","window","navigator","performance","URL","requestAnimationFrame","cancelAnimationFrame",script)(document,window,navigator,performance,URL,requestAnimationFrame,cancelAnimationFrame);
    function frame(ms=40){time+=ms;let q=[...queue.values()];queue.clear();q.forEach(f=>f(time))}
    return {els,events,document,windowEvents,queue,tracks,contexts,revoked,usedPlayers,newStream,frame,paint:()=>lastPaint}
  }
  await check("demo starts and stops; rendered pixels clear",()=>{let m=mock();m.els.demo.onclick();m.frame();let a=m.paint();if(!a.some((v,i)=>i%4!==3&&v>0)||!m.els.status.textContent.includes("Simulated"))return false;m.els.stop.onclick();return m.queue.size===0&&m.paint().every((v,i)=>i%4===3||v===0)&&m.els.stop.disabled});
  await check("microphone grant, track release, no monitoring",async()=>{let m=mock();await m.els.mic.onclick();m.frame();if(m.tracks.length!==1||!m.els.status.textContent.includes("Microphone")||m.contexts[0].state!=="running"||m.contexts[0].gain?.gain.value!==0)return false;m.els.stop.onclick();return m.tracks[0].stopped&&m.contexts[0].state==="closed"&&m.queue.size===0});
  await check("insecure origin fails closed",async()=>{let m=mock({secure:false});await m.els.mic.onclick();return m.els.status.textContent.includes("HTTPS")&&m.tracks.length===0&&m.queue.size===0});
  await check("permission denial fails closed",async()=>{let m=mock({request:()=>Promise.reject(Error("denied"))});await m.els.mic.onclick();return m.els.status.textContent.includes("denied")&&m.contexts[0].state==="closed"});
  await check("late microphone permission after Stop releases tracks",async()=>{let resolve;let m=mock({request:()=>new Promise(r=>resolve=r)});let p=m.els.mic.onclick();await Promise.resolve();await Promise.resolve();m.els.stop.onclick();if(!resolve)return false;resolve(m.newStream());await p;return m.tracks[0].stopped&&m.queue.size===0&&m.els.status.textContent==="Stopped"});
  await check("background releases live mic",async()=>{let m=mock();await m.els.mic.onclick();m.document.hidden=true;m.events.visibilitychange();return m.tracks[0].stopped&&m.queue.size===0&&m.els.status.textContent.includes("background")});
  await check("audio interruption clears preview",async()=>{let m=mock();await m.els.mic.onclick();m.contexts[0].state="interrupted";m.frame();return m.tracks[0].stopped&&m.queue.size===0&&m.els.status.textContent.includes("interrupted")});
  await check("two local audio sessions use different media elements and revoke URLs",async()=>{let m=mock();const choose=()=>m.els.file.onchange({target:{files:[{name:"fixture.wav"}]}});await choose();if(!m.els.status.textContent.includes("Local audio"))return false;m.els.stop.onclick();await choose();m.frame();m.els.stop.onclick();return m.usedPlayers.size===2&&m.revoked.length===2&&m.contexts.every(c=>c.state==="closed")});
  await check("pagehide releases active media",async()=>{let m=mock();await m.els.mic.onclick();m.windowEvents.pagehide();return m.tracks[0].stopped&&m.queue.size===0});
  return results;
}
const results=await verify(readFileSync(new URL("./index.html",import.meta.url),"utf8"));
for(const r of results)console.log((r.pass?"PASS ":"FAIL ")+r.name+(r.error?" "+r.error:""));
console.log(results.filter(r=>r.pass).length+"/"+results.length+" passed");
if(results.some(r=>!r.pass))process.exitCode=1;
