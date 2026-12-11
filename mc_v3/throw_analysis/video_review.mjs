// Local-only research video ingestion. Presentation timestamps are not certified capture time.
import {spawnSync} from 'node:child_process';
import {statSync,realpathSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,extname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {track} from './tracking.mjs';
import {normalizeJoints,candidates} from './pose_candidates.mjs';
import {runReleaseChecks} from './release_checks.mjs';
import {runReleaseChecks3D} from './release_checks_3d.mjs';
const need=(x,m)=>{if(!x)throw Error(m)},integer=Number.isSafeInteger,finite=Number.isFinite;
const LIMIT=100*1024*1024;
function localFile(p){need(typeof p==='string'&&!p.includes('://'),'local file required');const path=realpathSync(p),s=statSync(path);need(['.mp4','.mov','.m4v'].includes(extname(path).toLowerCase()),'supported local MOV/MP4/M4V required');need(s.isFile()&&s.size>0&&s.size<=250*1024*1024,'unsupported input file size');return path}
function run(program,args,{input,maxBuffer=8*1024*1024}={}){const r=spawnSync(program,args,{input,maxBuffer,timeout:90000,windowsHide:true});if(r.error||r.status!==0)throw Error(`${program} failed: ${r.error?.message??r.stderr?.toString().slice(-700)}`);return r}
function ratio(s){const m=/^(\d+)\/(\d+)$/.exec(s??'');need(m&&+m[1]>0&&+m[2]>0,'invalid time base');return [+m[1],+m[2]]}
function safeTimestamp(x){const n=Number(x);need((typeof x==='number'||typeof x==='string'&&/^-?\d+$/.test(x))&&integer(n),'invalid frame timestamp');return n}
export function probeClip(file){
  const path=localFile(file),meta=JSON.parse(run('ffprobe',['-v','error','-protocol_whitelist','file,pipe','-select_streams','v:0','-show_streams','-show_format','-of','json',path]).stdout),s=meta.streams?.[0],duration=Number(meta.format?.duration);
  need(s&&integer(s.width)&&integer(s.height)&&s.width>=32&&s.height>=32&&s.width*s.height<=12000000&&finite(duration)&&duration>0&&duration<=20,'clip must be a local video <=20s');
  need(!s.tags?.rotate||Number(s.tags.rotate)===0,'nonidentity rotation metadata requires a qualified orientation adapter');
  need(!(s.side_data_list??[]).some(x=>x.side_data_type==='Display Matrix'||x.displaymatrix||x.rotation!==undefined&&Number(x.rotation)!==0),'display transform not qualified; use identity landscape source');
  const tb=ratio(s.time_base),frames=JSON.parse(run('ffprobe',['-v','error','-protocol_whitelist','file,pipe','-select_streams','v:0','-show_frames','-show_entries','frame=best_effort_timestamp','-of','json',path]).stdout).frames;
  need(Array.isArray(frames)&&frames.length>0&&frames.length<=6000,'unsupported frame count');
  const times=frames.map(f=>safeTimestamp(f.best_effort_timestamp));need(times.every((t,i)=>i===0||t>times[i-1]),'duplicate or backward media timestamps');
  return {path,width:s.width,height:s.height,timeBase:tb,pts:times,duration,sha256:createHash('sha256').update(readFileSync(path)).digest('hex'),timestampBasis:'media-presentation-not-certified-capture'};
}
export function decodeFrames(meta,indices,crop,{rgb=false}={}){
  need(meta&&Array.isArray(meta.pts)&&Array.isArray(indices)&&indices.length>=1&&indices.length<=180&&indices.every((n,i)=>integer(n)&&n>=0&&n<meta.pts.length&&(i===0||n>indices[i-1])),'invalid selected frame indices');
  const c=crop??{x:0,y:0,width:meta.width,height:meta.height};need(['x','y','width','height'].every(k=>integer(c[k]))&&c.x>=0&&c.y>=0&&c.width>=32&&c.height>=32&&c.x+c.width<=meta.width&&c.y+c.height<=meta.height,'invalid source crop');
  const stride=rgb?3:1,bytes=c.width*c.height*stride;need(bytes*indices.length<=LIMIT,'decoded selection exceeds 100MiB; use a smaller crop or fewer frames');
  const select=indices.map(i=>`eq(n\\,${i})`).join('+'),fmt=rgb?'rgb24':'gray';
  const filter=`select=${select},format=${fmt},crop=${c.width}:${c.height}:${c.x}:${c.y}:exact=1,showinfo`;
  const result=run('ffmpeg',['-hide_banner','-nostdin','-loglevel','info','-copyts','-noautorotate','-threads','1','-protocol_whitelist','file,pipe','-i',localFile(meta.path),'-map','0:v:0','-an','-sn','-dn','-filter_threads','1','-vf',filter,'-fps_mode','passthrough','-frames:v',String(indices.length),'-pix_fmt',fmt,'-f','rawvideo','pipe:1'],{maxBuffer:Math.max(8*1024*1024,bytes*indices.length+65536)});
  need(result.stdout.length===bytes*indices.length,'decoded frame count differs from probe');
  const log=result.stderr.toString(),match=/config in time_base:\s*(\d+)\/(\d+)/.exec(log),seen=[...log.matchAll(/\bn:\s*(\d+)\s+pts:\s*(-?\d+)\s+pts_time:/g)];need(match&&seen.length===indices.length,'decoder timestamp verification unavailable');
  const [a,b]=meta.timeBase,[x,y]=[+match[1],+match[2]];
  need(seen.every((m,i)=>+m[1]===i&&BigInt(m[2])*BigInt(x)*BigInt(b)===BigInt(meta.pts[indices[i]])*BigInt(a)*BigInt(y)),'decoded timestamps do not match probed timestamps');
  return indices.map((frameIndex,i)=>({frameIndex,t:meta.pts[frameIndex]*a/b,pts:meta.pts[frameIndex],image:{width:c.width,height:c.height,pixels:result.stdout.subarray(i*bytes,(i+1)*bytes)}}));
}
function sameSource(meta,pose){return pose?.schema==='hbnf-vision-pose-v1'&&pose.sourceSHA256===meta.sha256&&pose.width===meta.width&&pose.height===meta.height&&pose.origin==='bottom-left'&&pose.timestampBasis===meta.timestampBasis&&Array.isArray(pose.frames)}
// 3D pose evidence has no width/height/origin-normalization concept (camera-
// relative meters, not image-normalized), so it is bound to the source clip
// by SHA256 alone, same identity guarantee as the 2D path uses.
function sameSource3D(meta,pose3D){return pose3D?.schema==='hbnf-vision-pose3d-v1'&&pose3D.sourceSHA256===meta.sha256&&pose3D.origin==='camera-relative-meters'&&Array.isArray(pose3D.frames)}
export function reviewPose(meta,pose,setup,pose3D){
  need(sameSource(meta,pose),'pose evidence is not bound to this video and coordinate system');
  need(pose.frames.length>0&&pose.frames.length<=1200,'unsupported pose evidence length');const [a,b]=meta.timeBase;let last=-1;const frames=pose.frames.map(f=>{need(integer(f.frameIndex)&&f.frameIndex>last&&f.frameIndex<meta.pts.length&&finite(f.t)&&Math.abs(f.t-meta.pts[f.frameIndex]*a/b)<1e-6,'pose frame identity or media timestamp mismatch');last=f.frameIndex;return {frameIndex:f.frameIndex,t:f.t,joints:f.status==='single-person'?normalizeJoints(f.joints,meta.width,meta.height,'bottom-left'):{}}});
  need(frames.length>0&&frames.length<=1200,'unsupported pose evidence length');
  // Even genuine original footage needs independent capture clock / identity
  // qualification. Pose timing candidates on imported video are diagnostics only.
  const release=setup?.releaseMediaTime,form=candidates(frames,release,setup);
  const releaseChecks=finite(release)?runReleaseChecks(frames,release,setup,form?.reachback):undefined;
  let releaseChecks3D;
  if(pose3D!=null){
    need(sameSource3D(meta,pose3D),'3D pose evidence is not bound to this video');
    need(pose3D.frames.length>0&&pose3D.frames.length<=1200,'unsupported 3D pose evidence length');
    if(finite(release))releaseChecks3D=runReleaseChecks3D(pose3D.frames,release,setup);
  }
  return {status:'research-only',timestampBasis:meta.timestampBasis,frames,formCandidates:form,releaseChecks,releaseChecks3D,publicMetrics:{},coaching:[],requiresCaptureTimeQualification:true,requiresHumanReview:true};
}
const FONT={R:['110','101','110','101','101'],E:['111','100','110','100','111'],S:['111','100','111','001','111'],A:['010','101','111','101','101'],C:['111','100','100','100','111'],H:['101','101','111','101','101'],O:['111','101','101','101','111'],N:['101','111','111','111','101'],L:['100','100','100','100','111'],Y:['101','101','010','010','010'],T:['111','010','010','010','010'],K:['101','101','110','101','101'],D:['110','101','101','101','110'],' ':['000','000','000','000','000']};
function put(p,w,h,x,y,color){x=Math.round(x);y=Math.round(y);if(x>=0&&x<w&&y>=0&&y<h){const j=(y*w+x)*3;p[j]=color[0];p[j+1]=color[1];p[j+2]=color[2]}}
function line(p,w,h,x0,y0,x1,y1,color){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++)put(p,w,h,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,color)}
function banner(p,w,h,label){const scale=w>=300?2:1;if(label.length*4*scale+6>w)return;for(let y=0;y<5*scale+6;y++)for(let x=0;x<w;x++)put(p,w,h,x,y,[16,16,16]);for(let i=0;i<label.length;i++){const g=FONT[label[i]]??FONT[' '];for(let y=0;y<5;y++)for(let x=0;x<3;x++)if(g[y][x]==='1')for(let a=0;a<scale;a++)for(let b=0;b<scale;b++)put(p,w,h,3+i*4*scale+x*scale+a,3+y*scale+b,[250,240,205])}}
const bones=[['leftShoulder','rightShoulder'],['leftShoulder','leftElbow'],['leftElbow','leftWrist'],['rightShoulder','rightElbow'],['rightElbow','rightWrist'],['leftShoulder','leftHip'],['rightShoulder','rightHip'],['leftHip','rightHip'],['leftHip','leftKnee'],['leftKnee','leftAnkle'],['rightHip','rightKnee'],['rightKnee','rightAnkle']];
export function overlayFrame(frame,{disc,pose}={}){
  const {width:w,height:h,pixels}=frame.image;need(pixels.length===w*h*3,'RGB frame required');const p=Buffer.from(pixels),gold=[248,191,60],green=[90,235,170];
  if(disc&&[disc.x,disc.y,disc.major,disc.minor,disc.theta].every(finite)){let prev;for(let j=0;j<=48;j++){const a=j*Math.PI/24,u=disc.major*Math.cos(a),v=disc.minor*Math.sin(a),x=disc.x+u*Math.cos(disc.theta)-v*Math.sin(disc.theta),y=disc.y+u*Math.sin(disc.theta)+v*Math.cos(disc.theta);if(prev)line(p,w,h,prev.x,prev.y,x,y,gold);prev={x,y}}}
  if(pose){const j=pose.joints??{};const xy=k=>j[k]&&[j[k].x,j[k].y].every(finite)?{x:j[k].x*h,y:j[k].y*h}:null;for(const [a,b] of bones){const x=xy(a),y=xy(b);if(x&&y)line(p,w,h,x.x,x.y,y.x,y.y,green)}for(const k of Object.keys(j)){const q=xy(k);if(q)for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)if(dx*dx+dy*dy<=4)put(p,w,h,q.x+dx,q.y+dy,green)}}
  banner(p,w,h,disc||pose&&Object.keys(pose.joints??{}).length?'RESEARCH ONLY':'TRACK LOST');return p;
}
export function writeReview(frames,annotations,destination,{slow=4}={}){
  need(Array.isArray(frames)&&frames.length>=2&&frames.length===annotations.length&&[1,2,4,8].includes(slow),'invalid review selection');
  const {width:w,height:h}=frames[0].image;need(w>=64&&h>=32&&w%2===0&&h%2===0&&w*h*frames.length*3<=LIMIT,'review export requires even dimensions and bounded selection');
  const dt=(frames.at(-1).t-frames[0].t)/(frames.length-1);need(dt>0&&frames.every((f,i)=>f.image.width===w&&f.image.height===h&&(i===0||Math.abs(f.t-frames[i-1].t-dt)<Math.max(1e-6,dt*.01))),'variable media timestamps: keep original video and JSON, do not retime');
  need(typeof destination==='string'&&!destination.includes('://')&&destination.toLowerCase().endsWith('.mp4')&&!existsSync(destination),'choose a new local MP4 path');destination=resolve(destination);
  const buffer=Buffer.concat(frames.map((f,i)=>overlayFrame(f,annotations[i])));const fps=1/(dt*slow);need(fps>=1&&fps<=240,'unsupported review playback rate');
  run('ffmpeg',['-v','error','-nostdin','-n','-f','rawvideo','-pix_fmt','rgb24','-video_size',`${w}x${h}`,'-framerate',String(fps),'-protocol_whitelist','file,pipe','-i','pipe:0','-an','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','-metadata','title=HBNF RESEARCH ONLY - unvalidated tracking / pose',destination],{input:buffer});
  return {path:destination,frames:frames.length,playbackFPS:fps,slowFactor:slow,publicMetrics:{},status:'research-only'};
}
export function reviewDiscClip(file,config){
  need(config?.consentToLocalReview===true&&config?.backgroundConfirmedClear===true,'explicit local review consent and confirmed clear reference required');
  const meta=probeClip(file),{firstFrame,frameCount,backgroundFrame,crop,setup}=config;
  need(integer(firstFrame)&&firstFrame>=0&&integer(frameCount)&&frameCount>=6&&frameCount<=60&&integer(backgroundFrame)&&(backgroundFrame<firstFrame||backgroundFrame>=firstFrame+frameCount),'invalid frame selection/reference');
  const selected=Array.from({length:frameCount},(_,i)=>firstFrame+i),all=[backgroundFrame,...selected].sort((a,b)=>a-b),decoded=decodeFrames(meta,all,crop),bg=decoded.find(f=>f.frameIndex===backgroundFrame),frames=decoded.filter(f=>f.frameIndex!==backgroundFrame);
  const result=track(frames,bg.image,setup),observations=result.observations.map((o,i)=>({...o,frameIndex:frames[i].frameIndex,pts:frames[i].pts}));
  const report={schema:'hbnf-video-review-v1',sourceSHA256:meta.sha256,timestampBasis:meta.timestampBasis,timeBase:meta.timeBase,sourceDimensions:[meta.width,meta.height],crop:crop??{x:0,y:0,width:meta.width,height:meta.height},backgroundFrame,frameIndices:selected,framePTS:frames.map(f=>f.pts),track:{...result,observations},publicMetrics:{},coaching:[],requiresCaptureTimeQualification:true};
  if(config.reviewMP4){const rgb=decodeFrames(meta,selected,crop,{rgb:true}),byIndex=new Map(observations.map(o=>[o.frameIndex,o]));report.review=writeReview(rgb,rgb.map(f=>({disc:byIndex.get(f.frameIndex)})),config.reviewMP4,{slow:config.slowFactor??4})}
  need(createHash('sha256').update(readFileSync(meta.path)).digest('hex')===meta.sha256,'source changed during review');return report;
}
export function reviewFormClip(file,poseEvidence,config,pose3DEvidence){
  need(config?.consentToLocalReview===true,'explicit local review consent required');const meta=probeClip(file),report=reviewPose(meta,poseEvidence,config.setup,pose3DEvidence);
  const result={schema:'hbnf-form-video-review-v1',sourceSHA256:meta.sha256,sourceDimensions:[meta.width,meta.height],...report};
  if(config.reviewMP4){const a=report.frames;const first=config.firstPoseIndex??0,count=config.poseCount??Math.min(90,a.length-first);need(integer(first)&&first>=0&&integer(count)&&count>=2&&count<=180&&first+count<=a.length,'invalid pose review selection');const selected=a.slice(first,first+count),rgb=decodeFrames(meta,selected.map(f=>f.frameIndex),null,{rgb:true});result.review=writeReview(rgb,selected.map(f=>({pose:f})),config.reviewMP4,{slow:config.slowFactor??2})}
  need(createHash('sha256').update(readFileSync(meta.path)).digest('hex')===meta.sha256,'source changed during review');return result;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){try{const [file,configPath,output]=process.argv.slice(2);need(file&&configPath&&output&&!existsSync(output),'usage: node video_review.mjs clip.mov config.json new-report.json');const config=JSON.parse(readFileSync(configPath,'utf8'));const pose3D=config.pose3DJSON?JSON.parse(readFileSync(config.pose3DJSON,'utf8')):undefined;const report=config.poseJSON?reviewFormClip(file,JSON.parse(readFileSync(config.poseJSON,'utf8')),config,pose3D):reviewDiscClip(file,config);writeFileSync(output,JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(report.track?`${report.track.status}: ${report.track.observations.length}/${report.frameIndices.length} candidate frames; no public measurements`:`${report.status}: ${report.frames.length} pose frames; no public measurements`)}catch(e){console.error(e.message);process.exitCode=1}}
