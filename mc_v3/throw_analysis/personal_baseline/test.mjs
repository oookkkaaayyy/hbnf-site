import assert from "node:assert/strict";
import {interval} from "./events.mjs";
import {buildReference} from "./reference.mjs";
import {compare} from "./compare.mjs";
import {feedback} from "./feedback.mjs";
import {playbackEvidence} from "./playback.mjs";
import {verifiedHand,excludedClip,releaseEvidence,ownerExamples} from "./handedness.mjs";
const spec={id:"ref",player:"Andrew",throwType:"backhand",viewId:"side-v1",poseVersion:"v1",hand:"right"};
const f={value:.2,unit:"s",kind:"observed timing",frames:[1,2]};
const row={...spec,id:"a",sessionId:"garage",videoId:"v",videoSHA256:"a".repeat(64),handReview:{hand:"right",source:"visual-review",reviewer:"test",videoId:"v"},identityReviewed:true,viewReviewed:true,techDiscId:"t",pairReviewed:true,referenceApproved:true,features:{timing:f}};
const ref=buildReference([row],spec);
const clip={...spec,id:"b",sessionId:"course",videoId:"w",videoSHA256:"b".repeat(64),handReview:{hand:"right",source:"visual-review",reviewer:"test",videoId:"w"},identityReviewed:true,viewReviewed:true,features:{timing:{...f,value:.3}}};
assert.equal(compare(clip,ref,"timing").status,"descriptive-only");
assert.equal(compare({...clip,viewId:"wrong"},ref,"timing").status,"withheld");
assert.equal(compare({...clip,sessionId:"garage"},ref,"timing").status,"withheld");
assert.equal(compare(clip,ref,"missing").status,"withheld");
assert.throws(()=>buildReference([row,row],spec));
assert.throws(()=>buildReference([{...row,pairReviewed:false}],spec));
assert.equal(interval({},"plant","release"),null);
assert.equal(feedback(compare(clip,ref,"timing")).corrections.length,0);
assert.equal(playbackEvidence(compare(clip,ref,"timing")).markers.length,2);
assert.equal(compare({...clip,handReview:null},ref,"timing").status,"withheld");
assert.equal(compare({...clip,handReview:{...clip.handReview,hand:"left"}},ref,"timing").status,"withheld");
assert.equal(verifiedHand({...clip,handReview:{...clip.handReview,videoId:"other"}}),"unknown");
assert.equal(verifiedHand({...clip,handReview:{...clip.handReview,source:"pose"}}),"unknown");
for(const id of ["1778965480","1778965585","1778970129","1778969014","1771716142","1768696146","1768696752","1768696904","1768696993"]) {
 assert.equal(excludedClip({techDiscId:id}),true);
 assert.throws(()=>buildReference([{...row,techDiscId:id}],spec));
}
for(const [id,hand] of Object.entries(ownerExamples)) {
 const reviewed={...row,techDiscId:id,handReview:{...row.handReview,hand}};
 assert.equal(verifiedHand(reviewed),hand);
 assert.equal(verifiedHand({...reviewed,handReview:{...reviewed.handReview,hand:hand==="left"?"right":"left"}}),"unknown");
}
assert.equal(excludedClip({techDiscId:"1778038544"}),false);
assert.equal(releaseEvidence({t:1,frame:2}).status,"withheld");
assert.equal(releaseEvidence({t:1,frame:2,reviewed:true}).status,"reviewed");
assert.equal(releaseEvidence({t:1,frame:-1,reviewed:true}).status,"withheld");
console.log("9 original + 30 handedness assertions passed (synthetic policy tests, owner labels as fixtures; no pose accuracy claim)");
