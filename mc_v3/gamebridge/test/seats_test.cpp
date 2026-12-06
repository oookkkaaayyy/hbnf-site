// Seats by Bluetooth address: player 1/2 follow the controller, not the wake order.
#include "../gamebridge/gb_seats.h"
#include <cstdio>
#include <cstdlib>
static int bad = 0;
#define CHECK(c, m) do { if (c) printf("PASS %s\n", m); else { printf("FAIL %s\n", m); bad = 1; } } while (0)
int main() {
  const uint8_t A[6] = {1, 2, 3, 4, 5, 6}, B[6] = {9, 8, 7, 6, 5, 4}, C[6] = {7, 7, 7, 7, 7, 7};
  gb::Seats s; bool o[2] = {false, false};
  CHECK(s.pick(A, o) == 0, "first paired controller is player 1"); o[0] = true;
  CHECK(s.pick(B, o) == 1, "second paired controller is player 2"); o[1] = true;
  CHECK(s.dirty, "new addresses marked for saving"); s.dirty = false;
  CHECK(s.pick(C, o) == -1, "third controller refused while both play");
  o[0] = o[1] = false;  // power cycle; B wakes first
  CHECK(s.pick(B, o) == 1, "player 2 wakes first and stays player 2"); o[1] = true;
  CHECK(s.pick(A, o) == 0, "player 1 reconnects as player 1"); o[0] = true;
  CHECK(!s.dirty, "reconnects do not rewrite flash");
  gb::Seats r; memcpy(&r, &s, sizeof r); bool none[2] = {false, false};
  CHECK(r.pick(B, none) == 1, "saved seats survive a restart");
  o[0] = false;  // player 1's controller lost; a replacement pairs
  CHECK(s.pick(C, o) == 0 && s.dirty, "replacement takes the absent seat");
  s.swap(); bool z[2] = {false, false};
  CHECK(s.pick(B, z) == 0, "swap makes player 2 player 1");
  s.clear(); bool z2[2] = {false, false};
  CHECK(s.pick(B, z2) == 0, "forget restarts seating");
  if (!bad) puts("SEATS PASS"); return bad;
}
