import {reviewFormClip} from './video_review.mjs';
import {readFileSync} from 'node:fs';

const clip = process.argv[2];
const poseFile = process.argv[3];
const releaseT = Number(process.argv[4]);
const hand = process.argv[5];
const plantFoot = process.argv[6];
const throwDirection = Number(process.argv[7]);
const bodyScale = Number(process.argv[8]);

const pose = JSON.parse(readFileSync(poseFile,'utf8'));
const config = {
  consentToLocalReview: true,
  setup: { stationary: true, view: 'side', hand, plantFoot, throwDirection, bodyScale, releaseMediaTime: releaseT }
};
try {
  const r = reviewFormClip(clip, pose, config);
  console.log(JSON.stringify({reachback: r.formCandidates.reachback, ankleSettling: r.formCandidates.ankleSettling, releaseChecks: r.releaseChecks}, null, 2));
} catch(e) {
  console.log('ERROR:', e.message);
}
