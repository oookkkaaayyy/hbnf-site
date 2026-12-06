// Proves the poller reads UDisc's finished and deleted flags. Run: node scripts/oneoff/test_scorecard_state.mjs
import assert from 'node:assert/strict';
import {scorecardState} from '../../worker/hbnf-oneoff/worker.js';
const ID='scorecard_aaaaaaaaaaaaaaaaaaaa', OTHER='scorecard_bbbbbbbbbbbbbbbbbbbb';
const page=(id,fin,del)=>{const arr=[{_1:2,_3:4,...(del===undefined?{}:{_5:6}),_7:8},'_id',id,'isFinished',fin,'isDeleted',del,'endDate',fin?['D',1796522372910]:'',];
  return `<html><script>window.__reactRouterContext.streamController.enqueue(${JSON.stringify(JSON.stringify(arr)+'\n')});</script></html>`;};
const cases=[
 ['in progress',page(ID,false),{found:true,finished:false,deleted:false}],
 ['finished in UDisc',page(ID,true),{found:true,finished:true,deleted:false}],
 ['deleted in UDisc',page(ID,false,true),{found:true,finished:false,deleted:true}],
 ['finished then deleted',page(ID,true,true),{found:true,finished:true,deleted:true}],
 ['another card on the page',page(OTHER,true,true),{found:false,finished:false,deleted:false}],
 ['UDisc not-found page','<title>Page not found | UDisc</title>',{found:false,finished:false,deleted:false}],
];
for(const [name,html,want] of cases){assert.deepEqual(scorecardState(html,ID),want,name);console.log('PASS',name);}
