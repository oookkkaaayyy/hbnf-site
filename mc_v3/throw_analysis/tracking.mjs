// Research-only seeded image tracking. No camera I/O or public measurements.
function makeTracker(){
  const finite=Number.isFinite, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const fail=(reason,observations=[])=>({status:"withheld",reason,observations,publicMetrics:{}});
  const validImage=i=>i&&Number.isInteger(i.width)&&Number.isInteger(i.height)&&i.width>=32&&i.height>=32&&i.width*i.height<=5000000&&i.pixels&&i.pixels.length===i.width*i.height;
  function median(a){const b=[...a].sort((x,y)=>x-y);return b[Math.floor(b.length/2)]}
  // A fixed-camera reference, a manually identified starting disc, and an
  // expected search region are required. A foreground blob is not an object ID.
  function components(image,bg,roi,threshold){
    const w=image.width,h=image.height,x0=clamp(Math.floor(roi.x0),0,w-1),y0=clamp(Math.floor(roi.y0),0,h-1),x1=clamp(Math.ceil(roi.x1),x0+1,w),y1=clamp(Math.ceil(roi.y1),y0+1,h),rw=x1-x0,rh=y1-y0;
    const p=image.pixels,b=bg.pixels,mask=new Uint8Array(rw*rh),stack=new Int32Array(rw*rh);
    // Reject non-finite image inputs. Background comparison is luminance-based;
    // no claim of resilience to moving people, grass, shadows, camera pan.
    for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){const n=(y+y0)*w+x+x0,a=p[n],c=b[n];if(!finite(a)||!finite(c)||a<0||a>255||c<0||c>255)return null;mask[y*rw+x]=Math.abs(a-c)>=threshold?1:0}
    const out=[];
    for(let i=0;i<mask.length;i++){
      if(mask[i]!==1)continue;let top=0;stack[top++]=i;mask[i]=2;let n=0,sx=0,sy=0,sxx=0,syy=0,sxy=0,minX=rw,maxX=0,minY=rh,maxY=0;
      while(top){const k=stack[--top],x=k%rw,y=(k/rw)|0;n++;sx+=x;sy+=y;sxx+=x*x;syy+=y*y;sxy+=x*y;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
        if(x>0&&mask[k-1]===1){mask[k-1]=2;stack[top++]=k-1}if(x+1<rw&&mask[k+1]===1){mask[k+1]=2;stack[top++]=k+1}
        if(y>0&&mask[k-rw]===1){mask[k-rw]=2;stack[top++]=k-rw}if(y+1<rh&&mask[k+rw]===1){mask[k+rw]=2;stack[top++]=k+rw}
      }
      if(n<24||minX===0||minY===0||maxX===rw-1||maxY===rh-1)continue;
      const cx=sx/n,cy=sy/n,xx=sxx/n-cx*cx,yy=syy/n-cy*cy,xy=sxy/n-cx*cy,spread=Math.hypot(xx-yy,2*xy),major=2*Math.sqrt(Math.max(0,(xx+yy+spread)/2)),minor=2*Math.sqrt(Math.max(0,(xx+yy-spread)/2));
      if(major<3||minor<2||minor/major<.18)continue;
      const fill=n/(Math.PI*major*minor);
      if(!finite(fill)||fill<.72||fill>1.25)continue;
      out.push({x:cx+x0,y:cy+y0,major,minor,theta:.5*Math.atan2(2*xy,xx-yy),area:n,fill});
    }return out;
  }
  function track(frames,bg,setup){
    if(!validImage(bg)||!Array.isArray(frames)||frames.length<6||frames.length>60||!setup||setup.stationary!==true||setup.fixedExposure!==true||setup.seedConfirmed!==true||!setup.seed||!finite(setup.seed.x)||!finite(setup.seed.y)||!finite(setup.seed.major)||setup.seed.major<5||setup.seed.major>150||!finite(setup.maxPixelsPerSecond)||setup.maxPixelsPerSecond<1||setup.maxPixelsPerSecond>20000||!finite(setup.threshold)||setup.threshold<15||setup.threshold>100)return fail("unqualified capture, background, seed or search bounds");
    const s=setup.seed,obs=[];let vx=0,vy=0,typicalArea=0;
    for(let i=0;i<frames.length;i++){
      const f=frames[i];
      if(!f||!validImage(f.image)||f.image.width!==bg.width||f.image.height!==bg.height||!finite(f.t)||(i&&(!(f.t>frames[i-1].t)||f.t-frames[i-1].t>.012)))return fail("invalid, missing or mismatched frames",obs);
      const last=obs.at(-1),dt=i?f.t-frames[i-1].t:0,pred=last?{x:last.x+vx*dt,y:last.y+vy*dt}:{x:s.x,y:s.y};
      const maxTravel=setup.maxPixelsPerSecond*dt,gate=i===0?Math.max(3,s.major*.6):i===1?maxTravel+3:Math.max(4,last.major*.6,maxTravel*.30);
      const padding=gate+s.major*2+3;
      const all=components(f.image,bg,{x0:pred.x-padding,y0:pred.y-padding,x1:pred.x+padding,y1:pred.y+padding},setup.threshold);
      if(!all)return fail("invalid pixels",obs);
      const plausible=all.filter(c=>distance(c,pred)<=gate&&c.major>=s.major*.7&&c.major<=s.major*1.35&&(!last||(c.area/typicalArea>=.67&&c.area/typicalArea<=1.5&&distance(c,last)<=maxTravel+3)));
      const ranked=plausible.map(c=>({c,score:distance(c,pred)/gate+(last?Math.abs(Math.log(c.area/typicalArea))*.5:Math.abs(Math.log(c.major/s.major))*.5)})).sort((a,b)=>a.score-b.score);
      // Abstain rather than hop to a different blob. No interpolation over
      // missing observations; the downstream speed core requires continuity.
      if(!ranked.length)return fail("disc not uniquely visible",obs);
      if(ranked.length>1&&ranked[1].score-ranked[0].score<.45)return fail("ambiguous foreground candidates",obs);
      const c=ranked[0].c;
      if(last){const nx=(c.x-last.x)/dt,ny=(c.y-last.y)/dt;
        if(i>=3&&Math.hypot(nx-vx,ny-vy)>Math.max(300,setup.maxPixelsPerSecond*.22))return fail("inconsistent track velocity",obs);
        vx=i===1?nx:.65*nx+.35*vx;vy=i===1?ny:.65*ny+.35*vy;
      }
      typicalArea=last?.8*typicalArea+.2*c.area:c.area;
      // This is a heuristic observation score, NOT a calibrated probability.
      // Do not feed directly into the previous measurement gate as confidence.
      obs.push({...c,t:f.t,observationScore:clamp(1-ranked[0].score*.3,0,1),identityVerified:false});
    }
    const duration=obs.at(-1).t-obs[0].t;
    if(duration<.035||distance(obs[0],obs.at(-1))<s.major*1.2)return fail("insufficient visible displacement or duration",obs);
    return {status:"research-only",observations:obs,publicMetrics:{},requiresIdentityReview:true,requiresPhysicalCalibration:true};
  }
  // Diagnostic affine face patch. Not a physically validated disc-face
  // rectification. Never marks rectified:true or faceGeometryVerified:true.
  // Near-circular ellipse axes are unstable; use fixed image axes in that case.
  function patch(image,o,size=64){
    if(!validImage(image)||!o||!finite(o.x)||!finite(o.y)||!finite(o.major)||!finite(o.minor)||!finite(o.theta)||o.minor<5||o.major<8||o.minor/o.major<.4||!Number.isInteger(size)||size<32||size>128)return null;
    const w=image.width,h=image.height,p=image.pixels,r=size*.4,nearCircle=o.minor/o.major>.92,angle=nearCircle?0:o.theta,major=nearCircle?(o.major+o.minor)/2:o.major,minor=nearCircle?major:o.minor;
    const ct=Math.cos(angle),st=Math.sin(angle),pixels=new Uint8Array(size*size),mid=(size-1)/2;
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const u=(x-mid)/r*major,v=(y-mid)/r*minor,px=o.x+u*ct-v*st,py=o.y+u*st+v*ct;
      if(px<0||py<0||px>=w-1||py>=h-1)return null;
      const a=Math.floor(px),b=Math.floor(py),fx=px-a,fy=py-b;
      const z=(1-fy)*((1-fx)*p[b*w+a]+fx*p[b*w+a+1])+fy*((1-fx)*p[(b+1)*w+a]+fx*p[(b+1)*w+a+1]);
      if(!finite(z))return null;pixels[y*size+x]=clamp(Math.round(z),0,255);
    }
    return {image:{width:size,height:size,pixels},disc:{x:mid,y:mid,radius:r,rectified:false},status:"diagnostic-only",reason:"affine ellipse crop; true geometry, identity and temporal orientation not qualified"};
  }
  return {track,patch};
}
export const {track,patch}=makeTracker();
