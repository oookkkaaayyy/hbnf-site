// OFFLINE fixtures only. No provider calls, live locks, agents or production policy.
// 30 minutes is a provisional synthetic freshness parameter, not live quota policy.
function route(i) {
  const t=i.task||{}, ps=i.platforms||{}, now=i.now;
  if(t.scopeAuthorized!==true||t.production||t.hardware||t.spend||t.externalMessage) return "PARK_AUTHORITY";
  if(t.writerStopped!==true||t.worktreeReconciled!==true||t.lockReconciled!==true) return "PARK_RECONCILE";
  if(t.transfer===true&&t.checkpointVerified!==true) return "PARK_CHECKPOINT";
  // A recommendation is not dispatch authority. Preserve the existing lane owner.
  if(t.delegation===true&&(t.delegationAuthorized!==true||t.existingBudgetGatePassed!==true)) return "PARK_DELEGATION";
  if(t.reviewRequired===true&&t.reviewPassed!==true) return "PARK_REVIEW";
  if(!["UNASSIGNED","SCRIPT","CHAT","CODEX","CLAUDE"].includes(t.assignedOwner)) return "PARK_OWNER";
  if(t.assignedOwner!=="UNASSIGNED"&&t.current&&t.current!==t.assignedOwner) return "PARK_OWNER";
  function eligible(name) {
    const p=ps[name];
    return !!p && p.capable===true && p.authorized===true && p.available===true && p.noPaidFallback===true && Number.isFinite(now) && Number.isFinite(p.observedAt) && p.observedAt<=now && now-p.observedAt<=30*60*1000 && (!p.reserveOnly||t.exclusive===name||t.critical===true);
  }
  function compatible(name) {
    if(!["SCRIPT","CHAT","CODEX","CLAUDE"].includes(name))return false;
    return eligible(name)&&(!t.exclusive||t.exclusive===name)&&(name!=="SCRIPT"||t.deterministic===true)&&(name!=="CHAT"||t.boundedChat===true);
  }
  if(t.assignedOwner!=="UNASSIGNED"){
    if(compatible(t.assignedOwner))return t.assignedOwner;
    if(t.transfer!==true||t.transferAuthorized!==true||t.checkpointVerified!==true)return "PARK_OWNER";
  }
  if(t.exclusive) return compatible(t.exclusive)?t.exclusive:"PARK_EXCLUSIVE";
  if(compatible("SCRIPT")) return "SCRIPT";
  if(compatible("CHAT")) return "CHAT";
  if(["CODEX","CLAUDE"].includes(t.current)&&compatible(t.current)) return t.current;
  for(const name of t.preference||["CODEX","CLAUDE"]) if(["CODEX","CLAUDE"].includes(name)&&compatible(name)) return name;
  return "PARK_LIMIT";
}
function checkCheckpoint(c, observed) {
  if(!c||!observed||!c.authority||!c.workOrder||!c.repo||!c.ref||!c.sourceCommit||!c.next||!c.evidence||!c.rollback||!c.exclusions||!c.acceptance) return "PARK_INCOMPLETE";
  if(!/^[a-f0-9]{40}$/.test(c.sourceCommit)||!c.writer||!c.scope||!c.deadline||!c.workOrder)return "PARK_INCOMPLETE";
  if(c.repo!==observed.repo||c.ref!==observed.ref||c.sourceCommit!==observed.sourceCommit||c.writer!==observed.previousWriter||c.workOrder!==observed.workOrder) return "PARK_DRIFT";
  if(observed.previousWriterStopped!==true||observed.localChangesReconciled!==true||observed.lockReconciled!==true) return "PARK_RECONCILE";
  if(observed.reviewRequired!==false&&!(observed.reviewRequired===true&&observed.reviewPassed===true)) return "PARK_REVIEW";
  return "READY_FOR_BOUNDED_RESUME";
}
function run() {
  const now=10000000;
  const ready={capable:true,authorized:true,available:true,noPaidFallback:true,observedAt:now};
  const off={...ready,available:false};
  const baseTask={scopeAuthorized:true,writerStopped:true,worktreeReconciled:true,lockReconciled:true,assignedOwner:"UNASSIGNED"};
  const base={now,platforms:{CHAT:ready,CODEX:ready,CLAUDE:ready,SCRIPT:ready}};
  const cases=[
    ["both exhausted, bounded chat",{task:{boundedChat:true},platforms:{CHAT:ready,CODEX:off,CLAUDE:off}},"CHAT"],
    ["both exhausted, agent required",{task:{},platforms:{CHAT:ready,CODEX:off,CLAUDE:off}},"PARK_LIMIT"],
    ["script instead of model",{task:{deterministic:true}},"SCRIPT"],
    ["script unavailable",{task:{deterministic:true,current:"CLAUDE"},platforms:{SCRIPT:off,CLAUDE:ready}},"CLAUDE"],
    ["script unauthorized",{task:{deterministic:true},platforms:{SCRIPT:{...ready,authorized:false}}},"PARK_LIMIT"],
    ["retain current context",{task:{current:"CLAUDE"}},"CLAUDE"],
    ["safe failover",{task:{current:"CLAUDE",assignedOwner:"CLAUDE",transfer:true,transferAuthorized:true,checkpointVerified:true},platforms:{CODEX:ready,CLAUDE:off}},"CODEX"],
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
    ["chat cannot be forced on agentic task",{task:{preference:["CHAT"],current:"CHAT"}},"PARK_LIMIT"],
    ["existing owner retained over chat",{task:{assignedOwner:"CLAUDE",boundedChat:true}},"CLAUDE"],
    ["owner unavailable no transfer",{task:{assignedOwner:"CLAUDE"},platforms:{CLAUDE:off,CODEX:ready}},"PARK_OWNER"],
    ["transfer needs explicit authority",{task:{assignedOwner:"CLAUDE",transfer:true,checkpointVerified:true},platforms:{CLAUDE:off,CODEX:ready}},"PARK_OWNER"],
    ["unknown ownership",{task:{assignedOwner:undefined}},"PARK_OWNER"],
    ["inconsistent current owner",{task:{assignedOwner:"CLAUDE",current:"CODEX"}},"PARK_OWNER"],
    ["delegation requires task approval",{task:{delegation:true}},"PARK_DELEGATION"],
    ["delegation budget denial",{task:{delegation:true,delegationAuthorized:true,existingBudgetGatePassed:false}},"PARK_DELEGATION"],
    ["delegation budget evidence missing",{task:{delegation:true,delegationAuthorized:true}},"PARK_DELEGATION"],
    ["delegation budget accepted only as input",{task:{delegation:true,delegationAuthorized:true,existingBudgetGatePassed:true}},"CODEX"],
    ["mandatory review cannot be bypassed",{task:{reviewRequired:true}},"PARK_REVIEW"],
    ["exclusive chat needs bounded scope",{task:{exclusive:"CHAT"}},"PARK_EXCLUSIVE"]
  ];
  const c={authority:"existing issue",workOrder:"bounded",repo:"private",ref:"review",sourceCommit:"a".repeat(40),writer:"CLAUDE",scope:"review only",deadline:"0.5h",next:"inspect",evidence:"test",rollback:"close draft",exclusions:"production",acceptance:"review"};
  const observed={repo:c.repo,ref:c.ref,sourceCommit:c.sourceCommit,previousWriter:c.writer,workOrder:c.workOrder,previousWriterStopped:true,localChangesReconciled:true,lockReconciled:true,reviewRequired:true,reviewPassed:true};
  const handoffs=[
    ["complete",c,observed,"READY_FOR_BOUNDED_RESUME"],
    ["missing evidence",{...c,evidence:null},observed,"PARK_INCOMPLETE"],
    ["changed head",c,{...observed,sourceCommit:"def"},"PARK_DRIFT"],
    ["wrong repo",c,{...observed,repo:"other"},"PARK_DRIFT"],
    ["writer unknown",c,{...observed,previousWriterStopped:undefined},"PARK_RECONCILE"],
    ["local changes unknown",c,{...observed,localChangesReconciled:undefined},"PARK_RECONCILE"],
    ["lock unknown",c,{...observed,lockReconciled:undefined},"PARK_RECONCILE"],
    ["mandatory review pending",c,{...observed,reviewPassed:false},"PARK_REVIEW"],
    ["unknown review applicability",c,{...observed,reviewRequired:undefined},"PARK_REVIEW"],
    ["invalid source",{...c,sourceCommit:"main"},{...observed,sourceCommit:"main"},"PARK_INCOMPLETE"],
    ["wrong work order",c,{...observed,workOrder:"different"},"PARK_DRIFT"],
    ["wrong writer",c,{...observed,previousWriter:"CODEX"},"PARK_DRIFT"]
  ];
  const failures=[];
  for(const [label,over,want] of cases){const got=route({...base,...over,task:{...baseTask,...over.task}});if(got!==want)failures.push({label,got,want});}
  for(const [label,cp,o,want] of handoffs){const got=checkCheckpoint(cp,o);if(got!==want)failures.push({label,got,want});}
  return {pass:cases.length+handoffs.length-failures.length,total:cases.length+handoffs.length,failures};
}
const result=run(); console.log(JSON.stringify(result)); if(result.failures.length) process.exitCode=1;
