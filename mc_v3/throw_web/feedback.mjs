// Feedback engine. Pure logic, no DOM, no network. Targets are the middle 80 percent of about 950 throws from 177 coach videos (Drive expert_ranges_v6.json).
// Wording and impact weights are PROPOSED by Claude and not yet approved by Andrew. Order of PHASE follows the throw: reach-back, X-step, weight, plant, balance, finish.
export const EFFECT = {
  run_up: "Distance and timing: a smooth approach builds momentum without breaking your balance or timing.",
  reach_back: "Distance and power: the pull path is where the disc gains speed.",
  x_step: "Distance and timing: the X-step builds the momentum the pull turns into disc speed.",
  weight_transfer: "Distance and consistency: moving your hips into the plant turns body speed into disc speed.",
  plant_foot: "Accuracy, consistency and joint safety: a firm planted front leg gives your hips and arm something to rotate around.",
  posture_balance: "Accuracy and consistency: a steady head and balanced posture keep your release point repeatable.",
  follow_through: "Accuracy and shoulder health: a full finish shows the arm kept accelerating through release.",
  power_pocket: "Distance and arm health: a bent elbow close to the chest stores the whip that the forearm releases, so the arm is not forced to muscle the disc.",
  chest_path: "Accuracy and distance: a compact pull close to the chest keeps the disc on a flat line and stops the arm swinging wide.",
  hip_rotation: "Distance and consistency: the hips start the turn, so the shoulders and arm follow with speed you did not have to muscle.",
  shoulder_rotation: "Distance and shoulder health: the shoulders following the hips open the chest to the target and let the arm accelerate freely.",
  release: "Accuracy and consistency: releasing from the same spot in front of your body keeps the disc angle and line repeatable.",
  arm_extension: "Distance and accuracy: reaching out through the release adds speed and keeps the disc on line.",
  arm_speed: "Distance: hand speed at release is what gives the disc its speed.",
  release_timing: "Distance and consistency: letting go while the hand is still speeding up passes the most speed to the disc.",
  plant_timing: "Distance and timing: planting just before the arm fires lets the hips and shoulders turn around a firm front leg.",
  stride: "Balance and power: a last step that matches your speed gives a stable base to rotate over."
};
const W = { run_up: 1.0, reach_back: 1.0, x_step: 1.0, weight_transfer: 1.2, plant_foot: 1.2, posture_balance: 1.1, follow_through: 0.8, power_pocket: 1.2, chest_path: 1.0, hip_rotation: 1.2, shoulder_rotation: 1.0, release: 1.0, arm_extension: 1.0, arm_speed: 1.0, release_timing: 0.9, plant_timing: 1.0, stride: 1.0 };
// Reliability weights (PROPOSED by Claude): share of flagged coach events whose flag stayed on the same side when the release frame moved by one frame, at the page code with the steadier windows (page_variants_v1 V2, 1819 clips), divided by 90 percent, capped at 1. Unsteady checks rank lower so a one-frame shift cannot promote them over steadier checks.
const RELI = { wrist_fwd_v3: 0.91, release_after_peak_s_v4: 0.73, shoulder_open_deg_v3: 0.93, hip_speed_v3: 0.82, hip_open_deg_v3: 0.91, head_drift: 0.85, plant_knee_deg_v3: 1, arm_ext_torso_v4: 0.94, head_off: 0.91, plant_fwd_v3: 0.99, ft_wrist_cross: 0.93, hip_travel: 0.96, trunk_lean_deg: 0.96, elbow_win_deg_v3: 0.95 };
export const FB = {
  runup_speed: { fam: "run_up", phase: 0, label: "Run-up speed",
    low: { title: "Add a smooth run-up", fix: "You barely move before you reach back. A short, controlled approach builds momentum for the throw.", drill: "Take three or four relaxed steps into every throw and let the speed build without rushing." },
    high: { title: "Slow the run-up for control", fix: "You approach very fast, so your form has to rush to keep up. A slower, controlled approach keeps your timing and balance.", drill: "Throw at half your run-up speed and match the timing. Add speed only while the form stays the same." } },
  trunk_lean_deg: { fam: "posture_balance", phase: 5, label: "Upper body lean at release",
    low: { title: "Stay tall at release, do not lean back", fix: "Your upper body tips away from the target at release. Keep your chest stacked over your hips and front leg.", drill: "Finish each rep balanced on the front foot with your chest over it, without falling backward." },
    high: { title: "Stay stacked, do not fall forward", fix: "Your upper body falls toward the target at release. Stay tall so your hips can rotate and your weight stays over the plant leg.", drill: "Hold the finish for two seconds on the front foot. If you tip forward, shorten the last step." } },
  reach_amp: { fam: "reach_back", phase: 1, label: "Reach-back distance",
    low: { title: "Take the disc further back", fix: "Reach back until your arm is long and fully extended behind you before the pull starts.", drill: "Pause drill: stop for one second at full reach-back, then pull through." },
    high: { title: "Shorten the reach-back", fix: "You reach back farther than most coaches teach. Stop where your chest can stay closed and your hips can still lead the pull.", drill: "Slow-motion reps with a mirror or phone video, stopping the reach where your shoulders stay square to the target line." } },
  x_step_spread: { fam: "x_step", phase: 2, label: "Foot spread in the X-step",
    low: { title: "Widen the X-step", fix: "Cross your back foot farther behind your front foot so your feet spread wider in the last stride.", drill: "Walk-through X-step: three slow steps, exaggerating the cross-behind, then add speed." },
    high: { title: "Keep the X-step controlled", fix: "Your feet spread very wide in the last stride. Shorten the cross-behind so you can land balanced.", drill: "Place two markers where your plant foot should land and rehearse stopping on them." } },
  hip_travel: { fam: "weight_transfer", phase: 3, label: "Hip travel toward the target",
    low: { title: "Drive your hips toward the target", fix: "Your hips barely move forward between reach-back and release. Push them toward the target before the arm comes through.", drill: "Step-and-throw drill: plant, then feel your belt buckle point at the target before you let the arm go." },
    high: { title: "Stop sliding past your plant", fix: "Your hips travel a long way. Brace on the front leg so your hips stop and rotate instead of drifting forward.", drill: "Throw from a stand-still plant and hold the finish for two seconds." } },
  ankle_sep_v3: { fam: "plant_foot", phase: 4, label: "Feet apart at release",
    low: { title: "Plant with a wider base", fix: "Your feet are close together when the disc leaves your hand. Land with a wider stance for a stable base.", drill: "Draw two lines on the ground shoulder-width-plus apart and land one foot on each." },
    high: { title: "Narrow your plant", fix: "Your feet are very far apart at release. A slightly shorter plant lets your hips rotate freely.", drill: "Practice the plant with a shorter last step." } },
  plant_fwd_v3: { fam: "plant_foot", phase: 4, label: "Front foot position",
    low: { title: "Plant your front foot farther forward", fix: "Your front foot lands under or behind your hips. Reach it toward the target so you can brace against it.", drill: "Heel-first plant drill: land the front heel pointing at the target, then rotate." },
    high: { title: "Land the front foot closer", fix: "Your front foot lands far ahead of your hips, which makes you overstride and lose power.", drill: "Shorten the last step by a shoe length and repeat." } },
  plant_knee_deg_v3: { fam: "plant_foot", phase: 4, label: "Front knee at release",
    low: { title: "Firm up the front leg", fix: "Your front knee is very bent at release, so it absorbs power. Brace it firmer as the disc comes out.", drill: "Plant-and-stiffen drill: land with a soft knee, then press the front leg firm as you rotate." },
    high: { title: "Soften the front knee", fix: "Your front leg is locked straight at release. Keep a slight bend to protect the knee and stay balanced.", drill: "Land on the front foot with a small knee bend and hold." } },
  head_off: { fam: "posture_balance", phase: 5, label: "Head over hips at release",
    low: { title: "Stay over your front foot", fix: "Your head is behind your hips at release, which pulls your weight backward. Keep your head over your plant leg.", drill: "Throw while keeping your nose over your front knee until the disc is out." },
    high: { title: "Stay tall at release", fix: "Your head is well ahead of your hips, so you are lunging at the target. Stay tall and let the hips lead.", drill: "Finish each rep balanced on the front leg for two seconds." } },
  head_drift: { fam: "posture_balance", phase: 5, label: "Head steadiness",
    low: { title: "Keep your head from moving back", fix: "Your head moves backward relative to your hips during the pull. Keep it steady and level.", drill: "Film from the side and keep your head at the same height and position through the pull." },
    high: { title: "Keep your head steady", fix: "Your head moves a lot relative to your hips between reach-back and release. Keep it quiet so your release point repeats.", drill: "Put a marker on a wall at head height and keep your head still against it." } },
  ft_wrist_h: { fam: "follow_through", phase: 6, label: "Hand height after release",
    low: { title: "Finish higher", fix: "Your throwing hand drops below your shoulder right after release. Let it continue along the line of the throw toward shoulder height.", drill: "Throw with a towel and finish with your hand pointing at the target." },
    high: { title: "Finish lower and along the line", fix: "Your hand finishes very high. Follow through level, toward the target, instead of lifting.", drill: "Finish with your hand pointing at the target, not over your head." } },
  ft_wrist_cross: { fam: "follow_through", phase: 6, label: "Hand toward the target after release",
    low: { title: "Reach through toward the target", fix: "Your hand stops behind your shoulders after release. Extend it toward the target.", drill: "Hold your finish and check your hand is out in front of your chest." },
    high: { title: "Keep the finish on the line", fix: "Your hand wraps far across your body. Finish toward the target.", drill: "Place a marker in front and finish pointing at it." } },
  ft_ext_v3: { fam: "follow_through", phase: 6, label: "Arm extension after release",
    low: { title: "Extend through the release", fix: "Your arm folds in right after release. Let it extend through the disc.", drill: "Slow throws, finishing with a long arm." },
    high: { title: "Keep the finish compact", fix: "Your arm over-extends after release. Finish with a controlled, shorter arm.", drill: "Practice finishing with a relaxed arm." } }
,
  // v7 measures, stable on the full pose model (R12_RESULT 2026-12-31). Expert-range checks, NOT a coach classifier (coach-separation AUC failed). Ranges: middle 80 percent of coach events (events_measures_v4). Only the direction a coach teaches against has advice; the other direction counts as already good.
  elbow_win_deg_v3: { fam: "power_pocket", phase: 3, label: "Elbow bend in the pull",
    low: { title: "Let the forearm unfold into the throw", fix: "Your elbow is still folded very tight just before release, so the arm has not started to whip out. After you reach the power pocket, let the forearm open as your hips turn.", drill: "Pocket-and-whip drill: pause in the power pocket with the elbow near 90 degrees, then let the forearm fire out as you turn." },
    high: { title: "Bend the elbow into the power pocket", fix: "Your arm is almost straight well before release, so the pull misses the power pocket and loses whip. Bend the elbow to about 90 degrees close to your chest, then extend late.", drill: "Pull the disc to your chest with the elbow bent at about 90 degrees, hold one second, then throw from there." } },
  chest_dist_min_v3: { fam: "chest_path", phase: 3, label: "Hand close to chest in the pull",
    high: { title: "Pull the disc in close to your chest", fix: "Your hand never gets close to your chest on the pull, so the arm swings wide. Pull the disc across your chest in a tight line before you extend.", drill: "Pull-through drill: brush the disc past your chest on every rep in slow motion, then add speed." } },
  hip_speed_v3: { fam: "weight_transfer", phase: 3, label: "Hip drive before release",
    low: { title: "Drive your hips before the arm", fix: "Your hips are nearly still in the last third of a second before release, so the arm has to make all the speed. Push your hips toward the target as you plant, then let the arm follow.", drill: "Step-and-turn drill: plant and turn your belt buckle toward the target before the arm moves." },
    high: { title: "Brace instead of sliding past your plant", fix: "Your hips rush forward right up to release. Brace on the front leg so the hips stop and rotate instead of drifting.", drill: "Throw from a firm plant and hold the finish for two seconds." } },
  hip_open_deg_v3: { fam: "hip_rotation", phase: 3, label: "Hips turning through the pull",
    low: { title: "Start the throw with your hips", fix: "Your hips turn less than coaches show between the reach-back and release. Start the throw by turning your hips toward the target, then let the shoulders and arm follow.", drill: "Hips-first drill: from the reach-back, turn your belt buckle to the target before you move the arm." } },
  shoulder_open_deg_v3: { fam: "shoulder_rotation", phase: 4, label: "Shoulders turning through the pull",
    low: { title: "Let the shoulders follow the hips open", fix: "Your shoulders turn less than coaches show between the reach-back and release. After the hips fire, let the shoulders open to the target so the arm can accelerate.", drill: "Hips-then-shoulders drill: turn the hips first, keep the shoulders closed for a beat, then open them through the throw." } },
  wrist_fwd_v3: { fam: "release", phase: 5, label: "Hand position at release",
    low: { title: "Get the hand out in front at release", fix: "Your throwing hand is still behind your hips when the disc comes out, so the arm is late to the throw. Let the elbow lead and the hand arrive out in front of your body as the disc leaves.", drill: "Slow-motion pull-through: stop with the hand just ahead of your front hip, then throw from that point." },
    high: { title: "Release closer to your body", fix: "Your hand is far out in front of your hips at release, so you are reaching for the throw. Keep the elbow in front of your body and release closer to it.", drill: "Throw with the elbow close to your side until the hips have turned, then let the arm extend." } },
  arm_ext_torso_v4: { fam: "arm_extension", phase: 5, label: "Reach through the release",
    low: { title: "Reach out through the release", fix: "Your throwing arm stays close to your body as the disc comes out, so it is not finishing the throw. Let the arm extend toward the target as your hips turn.", drill: "Slow-motion pull-through: finish with the arm reaching toward your target, then add speed." } },
  peak_wrist_speed_v4: { fam: "arm_speed", phase: 5, label: "Hand speed into the release",
    low: { title: "Build more hand speed", fix: "Your hand moves slower into the release than in the coach throws. Let the hips and shoulders turn first, then let the arm whip through instead of pushing it.", drill: "Throw at half effort with a relaxed arm and feel the hand speed up last." } },
  release_after_peak_s_v4: { fam: "release_timing", phase: 5, label: "Release at peak hand speed",
    high: { title: "Release at the fastest point of the arm", fix: "Your hand is already slowing down by the time the disc comes out. Hold the disc a moment longer so it leaves while the hand is still speeding up.", drill: "Short-step throws: let go at the moment the arm feels fastest, not after it." } },
  // v25 measures: stable on coach clips at the page's own code (page_exact_coach_ranges_v1, about 98 percent within one frame). Ranges: middle 80 percent of coach events. Wording PROPOSED by Claude.
  plant_before_release_s: { fam: "plant_timing", phase: 4, label: "Time from plant to release",
    low: { title: "Plant your front foot before you throw", fix: "Your front foot lands at almost the same moment the disc comes out, so the hips have no firm leg to turn around. Get the front foot down a beat earlier and let the arm follow the plant.", drill: "Plant-then-throw drill: take the X-step, stick the front foot, count one, then throw." },
    high: { title: "Keep moving from the plant into the throw", fix: "There is a long pause between planting your front foot and the release, so the speed from your run-up fades. Stay moving into the plant and let the throw follow right away.", drill: "Walk-through throws: take a smooth step into the plant and throw without stopping." } },
  stride_L: { fam: "stride", phase: 4, label: "Length of the last step",
    low: { title: "Step out to a wider base at the plant", fix: "Your feet land nearly on top of each other at the plant, so you have a narrow base to turn on. Step out so the front foot lands out toward the target.", drill: "Step-out drill: take the X-step and land the front foot out toward the target, then throw from that base." },
    high: { title: "Shorten the last step", fix: "Your last step is very long, so the plant slides and the timing gets late. Shorten the step so you stay balanced over the front leg.", drill: "Short-step throws: take a shorter last step and hold the finish for two seconds." } }
};
const FAM_LABEL = { run_up: "run-up", reach_back: "reach-back", x_step: "X-step", weight_transfer: "weight transfer", plant_foot: "plant foot", posture_balance: "posture and balance", follow_through: "follow-through", power_pocket: "power pocket", chest_path: "chest path", hip_rotation: "hip rotation", shoulder_rotation: "shoulder rotation", release: "release", arm_extension: "arm extension", arm_speed: "hand speed", release_timing: "release timing", plant_timing: "plant timing", stride: "last step" };
const r2 = (x) => Math.round(x * 100) / 100;
export function buildFeedback(e, rules, cues, boost) {
  const items = [], good = [], near = [];
  for (const [k, def] of Object.entries(FB)) {
    if (k === "ft_wrist_h") continue; // finish height depends on shot type (hyzer up, flat across, anhyzer down); shot type is not detected, so no advice from it
    const v = e[k], rl = rules[k];
    if (v === undefined || v === null || !rl) continue;
    const span = rl.p90 - rl.p10;
    let dev = 0, side = null;
    if (v < rl.p10) { dev = (rl.p10 - v) / span; side = "low"; } else if (v > rl.p90) { dev = (v - rl.p90) / span; side = "high"; }
    if (side && !def[side]) side = null;
    if (side) {
      const sc = dev * W[def.fam] * (RELI[k] || 1) * (1 + ((boost && boost[k + "|" + side]) || 0));
      items.push({ key: k, side, dev: r2(dev), score: sc, phase: def.phase, fam: def.fam, label: def.label, value: v, target: [rl.p10, rl.p90], ...def[side] });
    } else {
      const dl = (v - rl.p10) / span, dh = (rl.p90 - v) / span, s2 = dl < dh ? "low" : "high";
      if (def[s2]) near.push({ key: k, side: s2, edge: Math.min(dl, dh), phase: def.phase, fam: def.fam, label: def.label, value: v, target: [rl.p10, rl.p90], def });
      good.push({ key: k, label: def.label, value: v, fam: def.fam });
    }
  }
  items.sort((a, b) => b.score - a.score || a.phase - b.phase);
  let list = items.slice(0, 6);
  if (!list.length && near.length) {
    near.sort((a, b) => a.edge - b.edge);
    const n = near[0], d = n.def[n.side];
    list = [{ key: n.key, side: n.side, dev: 0, fine_tune: true, phase: n.phase, fam: n.fam, label: n.label, value: n.value, target: n.target, title: "Fine-tune: " + d.title.toLowerCase(), fix: "Your form is inside the coach range on every check. Your " + n.label.toLowerCase() + " is closest to the " + (n.side === "low" ? "low" : "high") + " edge, so this is the best next gain. " + d.fix, drill: d.drill }];
  }
  const used = new Set();
  const dir = (cues && cues.dir) || {};
  list.forEach((it, i) => {
    it.rank = i + 1; it.effect = EFFECT[it.fam]; it.family_label = FAM_LABEL[it.fam];
    const D = dir[it.key + "|" + it.side] || { how: [], mistake: [] };
    const pick = (arr) => arr.find((c) => !used.has(c.url));
    const pool = ((cues && cues[it.fam] && cues[it.fam].top) || []).filter((c) => !used.has(c.url));
    // Mistake clip only when a coach clip about this exact direction exists. Never a clip about the opposite error.
    const mis = pick(D.mistake);
    const how = pick(D.how) || pool.find((c) => c.kind === "good" && !(mis && c.url === mis.url));
    it.clips = [how && { ...how, role: "How to do it" }, mis && { ...mis, role: "What the mistake looks like", direction_matched: true }].filter(Boolean);
    for (const c of it.clips) used.add(c.url);
  });
  const sGood = good.sort((a, b) => a.fam.localeCompare(b.fam));
  return { items: list, working: sGood };
}
