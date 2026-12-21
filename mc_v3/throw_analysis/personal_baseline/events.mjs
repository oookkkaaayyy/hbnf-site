// Reviewed event bounds; never coerce an interval to its midpoint.
export function bounds(e) {
 if(e?.reviewed!==true)return null;
 if(Number.isFinite(e.t)&&e.t>=0&&Number.isInteger(e.frame)&&e.frame>=0)return {lo:e.t,hi:e.t,frames:[e.frame,e.frame]};
 if(Number.isFinite(e.startT)&&Number.isFinite(e.endT)&&e.startT>=0&&e.endT>=e.startT&&Number.isInteger(e.startFrame)&&Number.isInteger(e.endFrame)&&e.startFrame>=0&&e.endFrame>=e.startFrame)return {lo:e.startT,hi:e.endT,frames:[e.startFrame,e.endFrame]};
 return null;
}
export function interval(events,start,end) {
 const a=bounds(events?.[start]),b=bounds(events?.[end]);
 if(!a||!b||b.lo<=a.hi)return null;
 const lo=b.lo-a.hi,hi=b.hi-a.lo;
 return {...(lo===hi?{value:lo}:{range:[lo,hi]}),unit:"s",kind:"observed timing",frames:[a.frames[0],b.frames[1]]};
}
