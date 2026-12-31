# THROW PASS GATE (2026-12-30, from owner's 21:06 ET question). Mandatory at the START and END of every stage, task and build.
Copy the filled answers into the task header or the Drive note. A stage that skips this is not done. Drive copy: expert-corpus/analysis/THROW_PASS_GATE.md

1. OUTCOME: Which of R1-R13 does this serve? What exactly will Andrew or a friend SEE on the phone and in the Drive folder because of this step?
2. OUTPUT FIRST: Is there a realistic sample of the final user-facing output (a real throw, real report) that this step feeds? If not, build the sample first and show it before building the engine.
3. PROXY CHECK: Does my test measure the owner-visible outcome, or only a number I invented (threshold, parity, AUC)? A passing proxy never counts as done.
4. REAL INPUT CHECK: Does the test data match real use (native iPhone video, any camera angle, any shot type, any thrower, left or right hand, daylight)? Name every way my test data differs from real use.
5. HEDGE CHECK: Did I show "can't tell", a range, a soft word or a blank anywhere? Each one is a defect to fix now (R6, R10).
6. RED TEAM: List 5 ways Andrew would reject this output on sight (wrong advice, vague advice, missing phase, bad clip link, unreadable report, slow, needs the Mac or internet). Fix or schedule each before moving on.
7. SCOPE CHECK: Does this still match the contract, the plan and the history (START_HERE, continue file, Drive notes)? State what I re-read.
8. DEPENDENCY CHECK: Does anything at runtime need the Mac or a server (other than the optional Drive upload)?
9. RECORD: Drive note written (new file), repo records committed.
