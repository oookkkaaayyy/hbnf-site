"use strict";
// Reproducible navigation qualification against the historical, immutable source snapshot.
// These are literal evidence checks, not independent semantic or live-state verification.
const {execFileSync}=require("node:child_process");
const assert=require("node:assert/strict");
const {test}=require("node:test");
const {navigate}=require("./context-navigator.cjs");
const commit="a8cd294f11e38f083d25d776dfca56c3c5d103c2";
const sources=Object.fromEntries(["LEDGER.md","DECISIONS.md","INVENTORY.md"].map(f=>[f,execFileSync("git",["show",commit+":PROJECT_MEMORY/"+f],{encoding:"utf8",maxBuffer:8*1024*1024})]));
const cases=[
 ["HBNF incident rollback and completion",["hbnf_oneoff_close_stale"],["f0c44554","udisc_finished","oneoff_rounds_backup_20261205"]],
 ["Cart controller current and historical evidence",["gamebridge_merged_gb4.bin","gb4 on the board"],["gamebridge_merged_gb2_prev.bin","HBNF_GB_DNAT","5 V feed"]],
 ["Local Roots sync provenance",["lr-sync-hbnf"],["Events need provenance rows before publish","8 disabled"]],
 ["D&U stencil fixture physical gate",["stencil application fixture"],["11-in clear opening","Not built or physically validated","sacrificial-disc"]],
 ["Good Work historical release identity",["Good Work Site v125","Good Work v125 session restoration"],["f0155251493dbdd5063f4d9e141be1dac66c88a3","Site v124","sb-wtymjxscneufjlkkywyg-auth-token"]],
 ["Broad query must not silently omit",["Good Work"],null],
 ["Unknown query must not claim absence",["nonexistent-aks-fixture-20261205"],null]
];
for(const [label,terms,expected] of cases)test(label,()=>{
 const result=navigate({sources,terms,commit});
 if(!expected){assert.equal(result.status,"FALLBACK_REQUIRED");assert.deepEqual(result.sections,[]);return;}
 assert.equal(result.status,"NAVIGATION_ONLY");
 const combined=result.sections.map(s=>s.text).join("\n").toLowerCase();
 for(const value of expected)assert.ok(combined.includes(value.toLowerCase()),"Expected evidence: "+value);
 for(const s of result.sections)assert.equal(s.text,sources[s.path.replace("PROJECT_MEMORY/","")].split(/\r?\n/).slice(s.start-1,s.end).join("\n"));
});
