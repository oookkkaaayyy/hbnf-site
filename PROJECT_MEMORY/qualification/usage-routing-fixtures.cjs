// OFFLINE qualification fixture only; not an agent launcher, live telemetry collector, lock manager, or production policy.
// 30 minute freshness is a provisional test parameter. Never invoke provider APIs or spend money.
function route(i) {
  const task=i.task||{}, ps=i.platforms||{}, now=i.now;
  if(task.production||task.hardware||task.spend||task.externalMessage) return "PARK_AUTHORITY";
  if(task.activeWriter||task.unreconciledChanges||task.staleLock) return "PARK_RECONCILE";
  if(task.transfer&&!task.checkpointVerified) return "PARK_CHECKPOINT";
  if(task.deterministic&&task.deterministicAvailable) return "SCRIPT";
  function eligible(name) {
    const p=ps[name];
    return !!p && p.capable===true && p.authorized===true && p.available===true && p.noPaidFallback===true && Number.isFinite(now) && Number.isFinite(p.observedAt) && p.observedAt<=now && now-p.observedAt<=30*60*1000 && (!p.reserveOnly||task.exclusive===name||task.critical===true);
  }
  if(task.exclusive) return eligible(task.exclusive)?task.exclusive:"PARK_EXCLUSIVE";
  if(task.boundedChat&&eligible("CHAT")) return "CHAT";
  if(task.current&&eligible(task.current)) return task.current;
  for(const name of task.preference||["CODEX","CLAUDE"]) if(eligible(name)) return name;
  return "PARK_LIMIT";
}
function run() {
  const now=10000000;
  const ready={capable:true,authorized:true,available:true,noPaidFallback:true,observedAt:now};
  const off={...ready,available:false};
  const baseline={now,platforms:{CHAT:ready,CODEX:ready,CLAUDE:ready}};
  const cases=[
    ["both exhausted, bounded chat",{task:{boundedChat:true},platforms:{CHAT:ready,CODEX:off,CLAUDE:off}},"CHAT"],
    ["both exhausted, agent required",{task:{},platforms:{CHAT:ready,CODEX:off,CLAUDE:off}},"PARK_LIMIT"],
    ["script instead of model",{task:{deterministic:true,deterministicAvailable:true}},"SCRIPT"],
    ["script unavailable",{task:{deterministic:true,deterministicAvailable:false,current:"CLAUDE"}},"CLAUDE"],
    ["retain current context",{task:{current:"CLAUDE"}},"CLAUDE"],
    ["safe failover",{task:{current:"CLAUDE",transfer:true,checkpointVerified:true},platforms:{CODEX:ready,CLAUDE:off}},"CODEX"],
    ["no checkpoint",{task:{transfer:true,checkpointVerified:false}},"PARK_CHECKPOINT"],
    ["active writer",{task:{activeWriter:true,boundedChat:true}},"PARK_RECONCILE"],
    ["dirty abandoned checkout",{task:{unreconciledChanges:true}},"PARK_RECONCILE"],
    ["stale lock not auto stolen",{task:{staleLock:true}},"PARK_RECONCILE"],
    ["exclusive openai unavailable",{task:{exclusive:"CODEX"},platforms:{CODEX:off,CLAUDE:ready}},"PARK_EXCLUSIVE"],
    ["reserve protected",{task:{},platforms:{CODEX:{...ready,reserveOnly:true},CLAUDE:ready}},"CLAUDE"],
    ["unknown paid fallback",{task:{},platforms:{CODEX:{...ready,noPaidFallback:false},CLAUDE:off}},"PARK_LIMIT"],
    ["stale telemetry",{task:{},platforms:{CODEX:{...ready,observedAt:now-1800001},CLAUDE:off}},"PARK_LIMIT"],
    ["unknown capability",{task:{},platforms:{CODEX:{...ready,capable:false},CLAUDE:off}},"PARK_LIMIT"],
    ["production excluded",{task:{production:true,boundedChat:true}},"PARK_AUTHORITY"],
    ["spend excluded",{task:{spend:true}},"PARK_AUTHORITY"],
    ["future telemetry invalid",{task:{},platforms:{CODEX:{...ready,observedAt:now+1},CLAUDE:off}},"PARK_LIMIT"],
    ["no live inputs",{task:{},platforms:{}},"PARK_LIMIT"]
  ];
  let failures=0;
  for(const [label,over,want] of cases){const got=route({...baseline,...over});if(got!==want)failures++; }
  return {pass:cases.length-failures,total:cases.length,failures};
}
const result=run(); console.log(JSON.stringify(result)); if(result.failures) process.exitCode=1;
