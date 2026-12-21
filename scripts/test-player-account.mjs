import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source = await readFile(new URL("../player-account.js", import.meta.url), "utf8");
class FakeElement {
  constructor(id) { this.id=id;this.hidden=true;this.disabled=false;this.value="";this.type="";this.className="";this.attrs={};this.handlers={};this._text="";this.items=[];this.parent=null; }
  addEventListener(name, fn) { this.handlers[name]=fn; }
  setAttribute(name,value) { this.attrs[name]=value; }
  appendChild(child) { child.parent=this;this.items.push(child);return child; }
  get children() { return this.items; }
  set textContent(value) { this._text=String(value);this.items=[]; }
  get textContent() { return this._text+this.items.map((x)=>x.textContent).join(""); }
  remove() { if(this.parent)this.parent.items=this.parent.items.filter((x)=>x!==this); }
}
function harness({session=null,claim=null,reviewer=false,reviewQueue=[],tagResult={player_id:"player-uuid",display_name:"Andrew",tag_number:42,tag_updated_at:"2026-01-01T00:00:00Z",authority_revision:7},saveResult={status:"saved"}}={}) {
  const ids=["signedOut","signedIn","profileState","tagEditor","officialTag","tagForm","tagNumber","saveTag","claimForm","playerChoice","requestLink","signInForm","email","sendLink","signOut","reviewerPanel","reviewQueue","status"];
  const nodes=Object.fromEntries(ids.map((id)=>[id,new FakeElement(id)]));
  const calls={otp:[],insert:[],rpc:[],authUser:[],fetch:[]};
  const user={id:"account-uuid",app_metadata:{roles:reviewer?["hbnf_account_reviewer"]:[]}};
  const client={auth:{
    getSession:async()=>({data:{session:session?{...session,user}:null},error:null}),
    signInWithOtp:async(arg)=>{calls.otp.push(arg);return {error:null}},
    getUser:async()=>{calls.authUser.push(true);return {data:{user},error:null}},
    signOut:async()=>({error:null}),
  },rpc:async(name,args)=>{calls.rpc.push({name,args});if(name==="arcade_account_profile_v1")return {data:[tagResult],error:null};if(name==="arcade_account_profile_set_tag_v1")return {data:saveResult,error:null};return {data:[{player_id:"player-uuid",display_name:"Andrew"}],error:null}},
  from:(table)=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:claim,error:null})})}),insert:async(value)=>{calls.insert.push({table,value});return {error:null}}})};
  const win={document:{getElementById:(id)=>nodes[id],createElement:()=>new FakeElement("created")},APP_CONFIG:{SUPABASE_URL:"https://example.supabase.co",SUPABASE_ANON_KEY:"public-key"},location:{href:"https://hbnightflyers.com/player-account.html"}};
  const fetch=async(url,opts)=>{calls.fetch.push({url,opts});return {ok:true,json:async()=>opts.method==="POST"?{status:JSON.parse(opts.body).decision==="approve"?"approved":"rejected"}:{claims:reviewQueue}}};
  win.supabase={createClient:()=>client};
  vm.runInNewContext(source,{window:win,fetch,Promise,Array,String});
  return {nodes,calls,win};
}
const tick=()=>new Promise((resolve)=>setTimeout(resolve,0));

const signedOut=harness();
await tick();
assert.equal(signedOut.nodes.signedOut.hidden,false);
signedOut.nodes.email.value="player@example.test";
signedOut.nodes.signInForm.handlers.submit({preventDefault(){}});
await tick();
assert.equal(signedOut.calls.otp[0].email,"player@example.test");
assert.equal(signedOut.calls.otp[0].options.emailRedirectTo,signedOut.win.location.href);

const player=harness({session:true});
await tick();
assert.equal(player.nodes.claimForm.hidden,false);
assert.equal(player.nodes.playerChoice.children.length,1);
player.nodes.playerChoice.value="player-uuid";
player.nodes.claimForm.handlers.submit({preventDefault(){}});
await tick();
assert.equal(player.calls.insert[0].table,"arcade_account_claims");
assert.equal(player.calls.insert[0].value.auth_user_id,"account-uuid");
assert.equal(player.calls.insert[0].value.player_id,"player-uuid");
assert.equal(player.calls.insert[0].value.status,"pending");
assert.equal(player.nodes.claimForm.hidden,true);
assert.match(player.nodes.profileState.textContent,/waiting for an organizer/);

const approved=harness({session:true,claim:{player_id:"player-uuid",status:"approved"}});
await tick();
assert.match(approved.nodes.profileState.textContent,/linked to Andrew/);
assert.equal(approved.nodes.tagEditor.hidden,false);
assert.match(approved.nodes.officialTag.textContent,/#42/);
assert.equal(approved.nodes.tagForm.hidden,true);

const reviewerProfile=harness({session:true,reviewer:true,claim:{player_id:"player-uuid",status:"approved"}});
await tick();
assert.equal(reviewerProfile.nodes.tagForm.hidden,false);
assert.equal(reviewerProfile.nodes.tagNumber.value,42);
reviewerProfile.nodes.tagNumber.value="43";
reviewerProfile.nodes.tagForm.onsubmit({preventDefault(){}});
await tick();
assert.equal(reviewerProfile.calls.rpc.find((call)=>call.name==="arcade_account_profile_set_tag_v1").name,"arcade_account_profile_set_tag_v1");
assert.deepEqual(JSON.parse(JSON.stringify(reviewerProfile.calls.rpc.find((call)=>call.name==="arcade_account_profile_set_tag_v1").args)),{p_tag_number:43,p_expected_authority_revision:7,p_expected_tag_updated_at:"2026-01-01T00:00:00Z"});
assert.match(reviewerProfile.nodes.officialTag.textContent,/#42/);

const conflictProfile=harness({session:true,reviewer:true,claim:{player_id:"player-uuid",status:"approved"},saveResult:{status:"conflict",reason:"tag_taken"}});
await tick();
conflictProfile.nodes.tagNumber.value="44";
conflictProfile.nodes.tagForm.onsubmit({preventDefault(){}});
await tick();
assert.match(conflictProfile.nodes.status.textContent,/already held/);
assert.match(conflictProfile.nodes.officialTag.textContent,/#42/);

const reviewer=harness({session:true,reviewer:true,reviewQueue:[{auth_user_id:"claim-uuid",player_id:"player-uuid",arcade_players:{name:"Andrew"}}]});
await tick();
await tick();
assert.equal(reviewer.nodes.reviewQueue.children.length,1);
const approve=reviewer.nodes.reviewQueue.children[0].children[1].children[0];
approve.handlers.click();
await tick();
assert.equal(reviewer.calls.fetch[0].opts.method,"GET");
assert.equal(reviewer.calls.fetch[1].opts.method,"POST");
assert.deepEqual(JSON.parse(reviewer.calls.fetch[1].opts.body),{claim_auth_user_id:"claim-uuid",decision:"approve"});
assert.equal(reviewer.nodes.reviewQueue.textContent,"No pending identity reviews.");

console.log("HBNF player claim and reviewer queue tests passed.");
