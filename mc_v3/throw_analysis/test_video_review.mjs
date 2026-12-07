import {spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {probeClip,decodeFrames,reviewDiscClip,reviewPose,reviewFormClip,writeReview} from './video_review.mjs';
const w=320,h=128,dir=mkdtempSync(join(tmpdir(),'hbnf-video-test-')),results=[];
function encode(path,lost=false){const data=Buffer.alloc(w*h*16);for(let f=0;f<16;f++)for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=f*w*h+y*w+x,cx=45+(f-1)*7,cy=62+(f-1)*.6,u=x-cx,v=y-cy;data[i]=f>0&&!(lost&&f===7)&&u*u/121+v*v/49<=1?180+Math.round(20*Math.sin(u*.7)+17*Math.cos(v*.5)):35+(x%17)+(y%7)}const r=spawnSync('ffmpeg',['-v','error','-nostdin','-n','-f','rawvideo','-pix_fmt','gray','-video_size',`${w}x${h}`,'-framerate','240','-i','pipe:0','-c:v','libx264','-crf','18','-pix_fmt','yuv420p',path],{input:data,timeout:30000});assert.equal(r.status,0,r.stderr?.toString())}
const test=(name,fn)=>{try{fn();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:String(e)})}};
try{
const path=join(dir,'clip.mp4'),lost=join(dir,'lost.mp4');encode(path);encode(lost,true);const meta=probeClip(path);
const config={consentToLocalReview:true,backgroundConfirmedClear:true,firstFrame:1,frameCount:15,backgroundFrame:0,crop:{x:0,y:0,width:w,height:h},setup:{stationary:true,fixedExposure:true,seedConfirmed:true,seed:{x:45,y:62,major:11},maxPixelsPerSecond:2500,threshold:30}};
let report;
test('real H264 encode/decode and exact 240fps timestamps',()=>{assert.equal(meta.pts.length,16);const f=decodeFrames(meta,[0,1,4,15],config.crop);assert.equal(f.length,4);assert.ok(Math.abs(f[1].t-f[0].t-1/240)<1e-8);assert.ok(Math.abs(f[3].t-f[0].t-15/240)<1e-8)});
test('track decoded compressed disc pixels',()=>{report=reviewDiscClip(path,config);assert.equal(report.track.status,'research-only');assert.equal(report.track.observations.length,15);assert.ok(report.track.observations.every((p,i)=>Math.hypot(p.x-(45+i*7),p.y-(62+i*.6))<1));assert.deepEqual(report.publicMetrics,{});assert.equal(report.requiresCaptureTimeQualification,true)});
test('compressed occlusion abstains',()=>{const r=reviewDiscClip(lost,config);assert.equal(r.track.status,'withheld');assert.equal(r.track.observations.length,6)});
test('missing consent rejected',()=>assert.throws(()=>reviewDiscClip(path,{...config,consentToLocalReview:false})));
test('bad crop rejected',()=>assert.throws(()=>decodeFrames(meta,[1],{x:300,y:0,width:64,height:64})));
test('reference overlaps track rejected',()=>assert.throws(()=>reviewDiscClip(path,{...config,backgroundFrame:1})));
test('duplicate selected frame indices rejected',()=>assert.throws(()=>decodeFrames(meta,[1,1],config.crop)));
test('tampered decoder time mapping rejected',()=>assert.throws(()=>decodeFrames({...meta,pts:meta.pts.map((p,i)=>i===4?p+1:p)},[4],config.crop)));
test('diagnostic annotated slow replay encodes actual frames',()=>{const out=join(dir,'review.mp4');const r=reviewDiscClip(path,{...config,reviewMP4:out});assert.ok(statSync(out).size>1000);const q=probeClip(out);assert.equal(q.pts.length,15);assert.ok(Math.abs(r.review.playbackFPS-60)<1e-5);assert.deepEqual(r.review.publicMetrics,{})});
test('variable timing does not silently retime',()=>{const f=decodeFrames(meta,[1,2,5],config.crop,{rgb:true});assert.throws(()=>writeReview(f,[{},{},{}],join(dir,'bad.mp4')))});
const pose={schema:'hbnf-vision-pose-v1',sourceSHA256:meta.sha256,width:w,height:h,origin:'bottom-left',timestampBasis:meta.timestampBasis,frames:[{frameIndex:1,t:1/240,status:'single-person',joints:{rightWrist:{x:.5,y:.75,confidence:.98},leftWrist:{x:.5,y:.75,confidence:.2}}},{frameIndex:2,t:2/240,status:'multiple-people',joints:{rightWrist:{x:.5,y:.75,confidence:.99}}}]};
test('pose adapter binds exact clip and drops ambiguous people',()=>{const p=reviewPose(meta,pose,{});assert.ok(Math.abs(p.frames[0].joints.rightWrist.x-.5*w/h)<1e-8);assert.equal(p.frames[0].joints.rightWrist.y,.25);assert.equal(p.frames[0].joints.leftWrist,undefined);assert.deepEqual(p.frames[1].joints,{});assert.deepEqual(p.publicMetrics,{});assert.deepEqual(p.coaching,[])});
test('different video hash rejects pose evidence',()=>assert.throws(()=>reviewPose(meta,{...pose,sourceSHA256:'wrong'},{})));
test('pose timestamp mismatch rejects evidence',()=>assert.throws(()=>reviewPose(meta,{...pose,frames:[{...pose.frames[0],t:.5}]},{})));
test('pose review produces annotated local MP4 without metrics',()=>{const out=join(dir,'pose-review.mp4');const r=reviewFormClip(path,pose,{consentToLocalReview:true,reviewMP4:out,slowFactor:4});assert.equal(probeClip(out).pts.length,2);assert.equal(r.review.frames,2);assert.deepEqual(r.publicMetrics,{});assert.deepEqual(r.coaching,[])});
test('external output URL rejected',()=>{const f=decodeFrames(meta,[1,2],config.crop,{rgb:true});assert.throws(()=>writeReview(f,[{},{}],'https://example.com/test.mp4'))});
test('existing output not overwritten',()=>{const f=decodeFrames(meta,[1,2],config.crop,{rgb:true});assert.throws(()=>writeReview(f,[{},{}],path))});
console.log(JSON.stringify({kind:'actual H264 synthetic footage; no real field qualification',total:results.length,passed:results.filter(r=>r.pass).length,results,example:report&&{status:report.track.status,observations:report.track.observations.length,first:report.track.observations[0],timestampBasis:report.timestampBasis,publicMetrics:report.publicMetrics}},null,2));if(results.some(r=>!r.pass))process.exitCode=1;
}finally{rmSync(dir,{recursive:true,force:true})}
