import {excludedClip,verifiedHand} from "./handedness.mjs";
// RFC-style quoted fields, escaped quotes and embedded newlines.
export function parseCSV(text) {
 const rows=[]; let row=[],field="",quoted=false,closed=false;
 const push=()=>{row.push(field);field="";closed=false;};
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else field+=c;continue;}
  if(c===','){push();continue;}
  if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;push();if(row.some(Boolean))rows.push(row);row=[];continue;}
  if(closed)throw Error("invalid CSV after quote");
  if(c==='"'){if(field)throw Error("invalid CSV quote");quoted=true;}else field+=c;
 }
 if(quoted)throw Error("unterminated CSV quote");
 if(field||row.length||closed){push();rows.push(row);}
 const header=rows.shift()??[];header[0]=header[0]?.replace(/^\uFEFF/,"");
 if(new Set(header).size!==header.length||!["id","primaryThrowType","speedMph","spinRpm"].every(k=>header.includes(k)))throw Error("invalid CSV header");
 const index=new Map();
 for(const cells of rows){if(cells.length!==header.length)throw Error("CSV width mismatch");const r=Object.fromEntries(header.map((k,i)=>[k,cells[i]]));if(!/^\d+$/.test(r.id)||index.has(r.id))throw Error("invalid or duplicate throw ID");index.set(r.id,r);}
 return index;
}
export function importPair(index, review, pose) {
 const reject=reason=>({status:"withheld",reason});
 if(!review||excludedClip(review))return reject("excluded or missing review");
 const row=index.get(review.techDiscId);
 if(!row)return reject("unknown exact TechDisc ID");
 if(!review.id||!review.videoId||!review.sessionId||!review.player||!review.viewId||!review.poseVersion||!review.reviewer||review.pairReviewed!==true||review.identityReviewed!==true||review.viewReviewed!==true||verifiedHand(review)==="unknown")return reject("incomplete reviewed pairing");
 if(!/^[a-f0-9]{64}$/.test(review.videoSHA256??"")||pose?.sourceSHA256!==review.videoSHA256||pose.schema!==review.poseVersion)return reject("pose/video provenance mismatch");
 if(!["backhand","forehand"].includes(review.throwType)||row.primaryThrowType.toLowerCase()!==review.throwType)return reject("throw type mismatch");
 const metrics={};for(const k of ["speedMph","spinRpm","launchAngle","noseAngle","hyzerAngle","wobbleAngle"]){if(row[k]?.trim()&&Number.isFinite(Number(row[k])))metrics[k]=Number(row[k]);}
 return {status:"paired",record:{...structuredClone(review),referenceApproved:false,features:{},garageOutcome:metrics,source:"TechDisc CSV exact ID"}};
}
