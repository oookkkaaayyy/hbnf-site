// Host test for gb_rumble.h: which controller rumbles, and when, for each kind of game event.
#include "../gamebridge/gb_logic.h"
#include "../gamebridge/gb_rumble.h"
#include <assert.h>
using namespace gb;

static int fails = 0;
#define CHECK(c, m) do { if (!(c)) { printf("FAIL %s\n", m); fails++; } } while (0)

static Status st(int s, int g, int n, int p1, int p2, int l = 0, int w = 0) { Status t; t.s = s; t.g = g; t.n = n; t.p1 = p1; t.p2 = p2; t.l = l; t.w = w; t.me = 0; return t; }
static bool strong(const Buzz& b) { return b.n && b.p[0].strong >= 0x80; }

int main() {
  Buzz o[2]; Rumble r; double t = 0;
  // Pong, two players (g=2): start, P1 scores, P2 scores, P1 wins.
  r.step(st(2, 2, 2, 0, 0), true, t += 100, o);
  CHECK(r.step(st(3, 2, 2, 0, 0), true, t += 100, o) && o[0].n && o[1].n, "go rumbles both players");
  r.step(st(3, 2, 2, 1, 0), true, t += 300, o);
  CHECK(o[0].n == 1 && o[0].p[0].strong > o[0].p[0].weak && o[1].n == 1 && o[1].p[0].weak > o[1].p[0].strong, "P1 point: P1 sharp, P2 dull");
  CHECK(!r.step(st(3, 2, 2, 1, 0), true, t += 300, o), "same status: no rumble");
  r.step(st(3, 2, 2, 1, 1), true, t += 300, o);
  CHECK(o[0].p[0].weak > o[0].p[0].strong && o[1].p[0].strong > o[1].p[0].weak, "P2 point: P1 dull, P2 sharp");
  r.step(st(4, 2, 2, 7, 5, 0, 1), true, t += 300, o);
  CHECK(o[0].n == 3 && o[1].n == 1 && o[1].p[0].dur >= 400, "result: winner triple pulse, loser long");

  // Breakout solo (g=3): bricks silent, lost ball rumbles, end rumbles.
  Rumble b; b.step(st(3, 3, 1, 0, 0, 3), true, t += 100, o);
  CHECK(!b.step(st(3, 3, 1, 10, 0, 3), true, t += 300, o), "brick points stay silent");
  CHECK(b.step(st(3, 3, 1, 10, 0, 2), true, t += 300, o) && strong(o[0]) && !o[1].n, "lost ball: strong on the player only");
  CHECK(b.step(st(4, 3, 1, 10, 0, 0), true, t += 300, o) && o[0].n == 1, "game over rumbles once");

  // Maze (g=13): dots silent.
  Rumble m; m.step(st(3, 13, 1, 0, 0, 3), true, t += 100, o);
  CHECK(!m.step(st(3, 13, 1, 10, 0, 3), true, t += 300, o), "maze dots silent");

  // Grand Prix (g=15): lap double pulse, crash strong, braking to 0 slowly is not a crash.
  Rumble g; g.step(st(3, 15, 1, 0, 120, 1), true, t += 100, o);
  CHECK(g.step(st(3, 15, 1, 500, 0, 1), true, t += 300, o) && o[0].p[0].strong == 0xFF, "crash at speed: full rumble");
  g.step(st(3, 15, 1, 500, 40, 1), true, t += 300, o);
  g.step(st(3, 15, 1, 500, 90, 1), true, t += 300, o);
  CHECK(!g.step(st(3, 15, 1, 500, 0, 1), true, t += 900, o), "slow stop: no crash rumble");
  CHECK(g.step(st(3, 15, 1, 900, 60, 2), true, t += 300, o) && o[0].n == 2, "lap: double pulse");

  // Pong vs CPU (one player): CPU point rumbles the player.
  Rumble c; c.step(st(3, 2, 1, 0, 0), true, t += 100, o);
  CHECK(c.step(st(3, 2, 1, 0, 1), true, t += 300, o) && o[0].n && !o[1].n, "CPU point rumbles the solo player");

  // Not our game (phone players on the cart): never rumbles, and resumes cleanly.
  Rumble n; n.step(st(3, 2, 2, 0, 0), true, t += 100, o);
  CHECK(!n.step(st(3, 2, 2, 1, 0), false, t += 300, o), "not ours: silent");
  CHECK(!n.step(st(3, 2, 2, 2, 0), true, t += 300, o), "first status after resuming: silent");

  // Game switch: no carry-over event.
  CHECK(!n.step(st(3, 3, 1, 0, 0, 3), true, t += 300, o), "game change: silent");

  // Seats: solo game plays the lowest connected controller.
  bool both[2] = {true, true}, only2[2] = {false, true};
  CHECK(seatOfSlot(0, false, both) == 0 && seatOfSlot(0, false, only2) == 1 && seatOfSlot(1, false, both) == -1, "solo seat");
  CHECK(seatOfSlot(1, true, both) == 1 && seatOfSlot(0, true, only2) == -1, "two-player seats");

  // Status parser reads the score and winner fields.
  Status p; parseStatus("HTTP/1.1 200\r\n\r\n{\"s\":4,\"g\":2,\"n\":2,\"a\":1,\"b\":1,\"me\":0,\"p1\":7,\"p2\":5,\"w\":1,\"cd\":0,\"l\":0,\"x\":0,\"r\":0,\"e\":9}", p);
  CHECK(p.p1 == 7 && p.p2 == 5 && p.w == 1 && p.s == 4, "parser p1 p2 w");

  if (fails) { printf("RUMBLE_TEST FAILED %d\n", fails); return 1; }
  printf("RUMBLE_TEST PASS\n"); return 0;
}
