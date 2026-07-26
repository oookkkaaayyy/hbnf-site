import assert from "node:assert/strict";

const {
  normalizedLeaderboardUrl,
  normalizedScorecardUrl,
  normalizedUDiscTarget,
  parseScorecardPage,
} = await import("../src/udisc.ts");

const scorecardUrl = "https://udisc.com/scorecards/scorecard_obdgaocynrlj0wn91w6xaor9";
assert.equal(normalizedUDiscTarget(scorecardUrl).kind, "scorecard");
assert.equal(normalizedScorecardUrl(`${scorecardUrl}?ignored=true#fragment`).href, scorecardUrl);

const eventUrl = normalizedLeaderboardUrl(
  "https://www.udisc.com/events/hb-night-flyers-test/leaderboard?round=2",
);
assert.equal(eventUrl.href, "https://udisc.com/events/hb-night-flyers-test/leaderboard?round=2");

assert.throws(
  () => normalizedUDiscTarget("https://example.com/scorecards/scorecard_obdgaocynrlj0wn91w6xaor9"),
  /Only public/,
);
assert.throws(
  () => normalizedUDiscTarget("https://udisc.com/scorecards/not-a-scorecard"),
  /public UDisc event or shared scorecard/,
);
assert.throws(() => normalizedScorecardUrl("https://udisc.com/events/test"), /shared UDisc scorecard/);

const fixture = `<!doctype html>
<html>
  <head>
    <meta name="description" content="View the scorecard for alpha, bravo at Test Course on Jul 25, 2026">
  </head>
  <body>
    <a href="/courses/test-course-Ab12"><h1>Test Course</h1></a>
    <a href="/courses/test-course-Ab12/layouts/123/caddie-book">Long Layout</a>
    <span class="text-sm">Jul 25, 2026 10:21 AM</span>
    <table>
      <thead><tr>
        <th>Pos</th><th>Name</th>
        <th><div><div><div>1</div><div>300</div><div>3</div></div></div></th>
        <th><div><div><div>2</div><div>450</div><div>4</div></div></div></th>
        <th><div><div><div>3</div><div>225</div><div>3</div></div></div></th>
        <th><div><div><div>Total</div><div>975</div><div>10</div></div></div></th>
      </tr></thead>
      <tbody>
        <tr>
          <td>1</td><td>Alpha @<!-- -->alpha_user</td>
          <td><span>3</span></td><td><span>3</span></td><td><span>2</span></td>
          <td><div>-2</div><div>(<!-- -->8<!-- -->)</div></td>
        </tr>
        <tr>
          <td>2</td><td>Bravo @<!-- -->bravo_user</td>
          <td><span>4</span></td><td><span>4</span></td><td><span>-</span></td>
          <td><div>+1</div><div>(<!-- -->8<!-- -->)</div></td>
        </tr>
      </tbody>
    </table>
  </body>
</html>`;

const parsed = parseScorecardPage(fixture);
assert.equal(parsed.sourceType, "scorecard");
assert.equal(parsed.date, "2026-07-25");
assert.equal(parsed.courseName, "Test Course");
assert.equal(parsed.layoutName, "Long Layout");
assert.equal(parsed.holes.length, 3);
assert.equal(parsed.coursePar, 10);
assert.deepEqual(parsed.holes[1], { number: 2, distance: 450, par: 4 });
assert.equal(parsed.players.length, 2);
assert.deepEqual(parsed.players[0], {
  name: "Alpha",
  username: "alpha_user",
  position: "1",
  scores: [3, 3, 2],
  total: 8,
  relativeToPar: -2,
});
assert.deepEqual(parsed.players[1].scores, [4, 4, ""]);
assert.equal(parsed.players[1].relativeToPar, 1);

console.log("UDisc Worker parser tests passed.");
