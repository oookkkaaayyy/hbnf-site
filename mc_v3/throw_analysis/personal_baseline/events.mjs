// Human-reviewed events only until a detector is validated on held-out video.
export function interval(events, start, end) {
  const a=events?.[start], b=events?.[end];
  if (![a,b].every(e=>e?.reviewed===true && Number.isFinite(e.t) && e.t>=0) || b.t<=a.t) return null;
  return {value:b.t-a.t,unit:"s",kind:"observed timing",frames:[a.frame,b.frame]};
}
