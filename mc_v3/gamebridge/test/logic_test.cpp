// Unit checks for gb_logic.h: queue coalescing, game-over rematch, lobby ready, status parsing.
#include "../gamebridge/gb_logic.h"
static int f = 0; static void ck(bool ok, const char* w) { printf("%s %s\n", ok ? "PASS" : "FAIL", w); f += !ok; }
int main() {
  gb::Queue q; q.push(0, "in", "t=3"); q.push(0, "in", "d=x"); q.push(0, "in", "t=5"); q.push(1, "in", "t=9");
  ck(q.n == 3 && !strcmp(q.q[0].x, "t=5") && !strcmp(q.q[1].x, "d=x"), "t= replaces the pending value in place, order kept");
  q.push(0, "in", "d=x&v=100"); ck(q.q[3].key == 0, "putt shot (d=x&v=) is never merged");
  gb::Status s; ck(gb::parseStatus("{\"s\":4,\"g\":2,\"n\":2,\"a\":1,\"b\":1,\"me\":0,\"p1\":11,\"p2\":3,\"w\":1,\"cd\":0,\"l\":0,\"x\":0,\"r\":0,\"e\":4000000000}", s)
     && s.s == 4 && s.n == 2 && s.me == 0 && s.e == 4000000000u, "status parse incl. 32-bit seed");
  gb::Bridge b; b.status(s); bool c[2] = {true, true}; gb::Snap p[2];
  b.frame(c, p, 1000); p[1].b[0] = true; b.frame(c, p, 1016);
  ck(b.out.n == 1 && !strcmp(b.out.q[0].o, "again") && b.out.q[0].who == 1, "game over: A on controller 2 asks for a rematch as player 2");
  gb::Req r; b.out.pop(r); gb::Status s2 = s; s2.r = 2; b.status(s2); p[0].b[1] = true; b.frame(c, p, 1032);
  char want[24]; snprintf(want, sizeof want, "e=%lu", 4000000000ul);
  ck(b.out.n == 1 && !strcmp(b.out.q[0].x, want), "second rematch keeps the same seed (same course)");
  gb::Bridge l; gb::Status ls; ls.s = 1; ls.n = 2; ls.b = 1; ls.me = 0; l.status(ls); gb::Snap z[2]; l.frame(c, z, 0); z[0].b[9] = true; l.frame(c, z, 16); z[0].b[9] = false; l.frame(c, z, 32); z[0].b[9] = true; l.frame(c, z, 48);
  ck(l.out.n == 1 && !strcmp(l.out.q[0].o, "ready"), "lobby: Plus marks ready once");
  gb::Bridge o; gb::Status os; os.s = 3; os.g = 5; os.me = -1; o.status(os); gb::Snap y[2]; o.frame(c, y, 0); y[0].b[0] = true; o.frame(c, y, 16);
  ck(o.out.n == 0, "someone else's game (me=-1): controllers send nothing");
  gb::Bridge solo; gb::Status ss; ss.s = 3; ss.n = 1; ss.me = 0; solo.status(ss); gb::Snap a[2]; solo.frame(c, a, 0); a[1].b[16] = true; solo.frame(c, a, 16);
  ck(solo.out.n == 1 && !strcmp(solo.out.q[0].o, "exit") && solo.out.q[0].who == 0, "either controller routes single-player controls through player 1");
  gb::Bridge pause; gb::Status ps; ps.s = 3; ps.n = 1; ps.me = 0; ps.pauseSupported=true; pause.status(ps); gb::Snap pp[2]; pause.frame(c, pp, 0); pp[1].b[9] = true; pause.frame(c, pp, 16);
  ck(pause.out.n == 1 && !strcmp(pause.out.q[0].o, "pause") && pause.out.q[0].who == 0, "Controller 2 Start toggles solo cart pause through player 1");
  printf("%s\n", f ? "LOGIC FAIL" : "LOGIC PASS"); return f;
}
