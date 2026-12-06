// OFFLINE fixtures only. No provider calls, live locks, agents or production policy.
// 30 minutes is a provisional synthetic freshness parameter, not live quota policy.
function route(i) {
  const t=i.task||{}, ps=i.platforms||{}, now=i.now;
  if(t.scopeAuthorized!==true||t.production||t.hardware||t.spend||t.externalMessage) return "PARK_AUTHORITY";
  if(t.writerStopped!==true||t.worktreeReconciled!==true||t.lockReconciled!==true) return "PARK_RECONCILE";
  if(t.transfer===true&&t.checkpointVerified!==true) return "PARK_CHECKPOINT";
  function eligible(name) {
    const p=ps[name];
    return !!p && p.capable===true && p.authorized===true && p.available===true && p.noPaidFallback===true && Number.isFinite(now) && Number.isFinite(p.observedAt) && p.observedAt<=now && now-p.observedAt<=30*60*1000 && (!p.reserveOnly||t.exclusive===name||t.critical===true);
  }
  if(t.exclusive) return eligible(t.exclusive)?t.exclusive:"PARK_EXCLUSIVE";
  if(t.deterministic===true&&eligible("SCRIPT")) return "SCRIPT";
  if(t.boundedChat===true&&eligible("CHAT")) return "CHAT";
  if(["CODEX","CLAUDE"].includes(t.current)&&eligible(t.current)) return t.current;
  for(const name of t.preference||["CODEX","CLAUDE"]) if(["CODEX","CLAUDE"].includes(name)&&eligible(name)) return name;
  return "PARK_LIMIT";
}
function checkCheckpoint(c, observed) {
  if(!c||!observed||!c.authority||!c.workOrder||!c.repo||!c.ref||!c.sourceCommit||!c.next||!c.evidence||!c.rollback||!c.exclusions||!c.acceptance) return "PARK_INCOMPLETE";
  if(c.repo!==observed.repo||c.ref!==observed.ref||c.sourceCommit!==observed.sourceCommit) return "PARK_DRIFT";
  if(observed.previousWriterStopped!==true||observed.localChangesReconciled!==true||observed.lockReconciled!==true) return "PARK_RECONCILE";
  if(observed.reviewRequired===true&&observed.reviewPassed!==true) return "PARK_REVIEW";
  return "READY_FOR_BOUNDED_RESUME";
}
function run() {
  const now=10000000;
  const ready={capable:true,authorized:true,available:true,noPaidFallback:true,observedAt:now};
  const off={...ready,available:false};
  const baseTask={scopeAuthorized:true,writerStopped:true,worktreeReconciled:true,lockReconciled:true};
  const base={now,platforms:{CHAT:ready,CODEX:ready,CLAUDE:ready,SCRIPT:ready}};
  const cases=[
    ["both exhausted, bounded chat",{task:{boundedChat:true},platforms:{CHAT:ready,CODEX:off,CLAUDE:off}},"CHAT"],
    ["both exhausted, agent required",{task:{},platforms:{CHAT:ready,CODEX:off,CLAUDE:off}},"PARK_LIMIT"],
    ["script instead of model",{task:{deterministic:true}},"SCRIPT"],
    ["script unavailable",{task:{deterministic:true,current:"CLAUDE"},platforms:{SCRIPT:off,CLAUDE:ready}},"CLAUDE"],
    ["script unauthorized",{task:{deterministic:true},platforms:{SCRIPT:{...ready,authorized:false}}},"PARK_LIMIT"],
    ["retain current context",{task:{current:"CLAUDE"}},"CLAUDE"],
    ["safe failover",{task:{current:"CLAUDE",transfer:true,checkpointVerified:true},platforms:{CODEX:ready,CLAUDE:off}},"CODEX"],
    ["no checkpoint",{task:{transfer:true,checkpointVerified:false}},"PARK_CHECKPOINT"],
    ["active writer",{task:{writerStopped:false,boundedChat:true}},"PARK_RECONCILE"],
    ["dirty abandoned checkout",{task:{worktreeReconciled:false}},"PARK_RECONCILE"],
    ["stale lock not auto stolen",{task:{lockReconciled:false}},"PARK_RECONCILE"],
    ["unknown writer",{task:{writerStopped:undefined}},"PARK_RECONCILE"],
    ["unknown authority",{task:{scopeAuthorized:undefined}},"PARK_AUTHORITY"],
    ["exclusive openai unavailable",{task:{exclusive:"CODEX"},platforms:{CODEX:off,CLAUDE:ready}},"PARK_EXCLUSIVE"],
    ["exclusive not bypassed by script",{task:{exclusive:"CODEX",deterministic:true},platforms:{CODEX:off,SCRIPT:ready}},"PARK_EXCLUSIVE"],
    ["reserve protected",{task:{},platforms:{CODEX:{...ready,reserveOnly:true},CLAUDE:ready}},"CLAUDE"],
    ["unknown paid fallback",{task:{},platforms:{CODEX:{...ready,noPaidFallback:false},CLAUDE:off}},"PARK_LIMIT"],
    ["stale telemetry",{task:{},platforms:{CODEX:{...ready,observedAt:now-1800001},CLAUDE:off}},"PARK_LIMIT"],
    ["unknown capability",{task:{},platforms:{CODEX:{...ready,capable:false},CLAUDE:off}},"PARK_LIMIT"],
    ["production excluded",{task:{production:true,boundedChat:true}},"PARK_AUTHORITY"],
    ["spend excluded",{task:{spend:true}},"PARK_AUTHORITY"],
    ["future telemetry invalid",{task:{},platforms:{CODEX:{...ready,observedAt:now+1},CLAUDE:off}},"PARK_LIMIT"],
    ["no live inputs",{task:{},platforms:{}},"PARK_LIMIT"],
    ["chat cannot be forced on agentic task",{task:{preference:["CHAT"],current:"CHAT"}},"PARK_LIMIT"]
  ];
  const c={authority:"existing issue",workOrder:"bounded",repo:"private",ref:"review",sourceCommit:"abc",next:"inspect",evidence:"test",rollback:"close draft",exclusions:"production",acceptance:"review"};
  const observed={repo:c.repo,ref:c.ref,sourceCommit:c.sourceCommit,previousWriterStopped:true,localChangesReconciled:true,lockReconciled:true,reviewRequired:true,reviewPassed:true};
  const handoffs=[
    ["complete",c,observed,"READY_FOR_BOUNDED_RESUME"],
    ["missing evidence",{...c,evidence:null},observed,"PARK_INCOMPLETE"],
    ["changed head",c,{...observed,sourceCommit:"def"},"PARK_DRIFT"],
    ["wrong repo",c,{...observed,repo:"other"},"PARK_DRIFT"],
    ["writer unknown",c,{...observed,previousWriterStopped:undefined},"PARK_RECONCILE"],
    ["local changes unknown",c,{...observed,localChangesReconciled:undefined},"PARK_RECONCILE"],
    ["lock unknown",c,{...observed,lockReconciled:undefined},"PARK_RECONCILE"],
    ["mandatory review pending",c,{...observed,reviewPassed:false},"PARK_REVIEW"]
  ];
  const failures=[];
  for(const [label,over,want] of cases){const got=route({...base,...over,task:{...baseTask,...over.task}});if(got!==want)failures.push({label,got,want});}
  for(const [label,cp,o,want] of handoffs){const got=checkCheckpoint(cp,o);if(got!==want)failures.push({label,got,want});}
  return {pass:cases.length+handoffs.length-failures.length,total:cases.length+handoffs.length,failures};
}
const result=run(); console.log(JSON.stringify(result)); if(result.failures.length) process.exitCode=1;
