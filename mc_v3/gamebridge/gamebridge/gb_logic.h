// GameBridge decisions: which controller plays which seat, menu buttons, the request queue and the
// cart status parser. Pure C++ (no Arduino, no sockets) so the host test drives it against the real
// cart game engine (mc_v3/gamebridge/test/elite_sim.cjs).
#pragma once
#include "gb_map.h"
#include <stdlib.h>

namespace gb {

static const uint32_t CID[2] = {770301u, 770302u};  // the two fixed cart client ids (Mission Control seats them)

// One request to the cart: GET /hbnf/g?o=<o>&i=<CID[who]>&<x>
struct Req { uint8_t who = 0; char o[8] = {}; char x[40] = {}; uint8_t key = 0; };

// Ordered queue; t=, v= and h= values replace a pending value of the same kind for the same seat,
// so a slow link never builds a backlog of stale paddle positions.
struct Queue {
  static const int N = 24; Req q[N]; int n = 0; uint32_t dropped = 0;
  static uint8_t keyOf(const char* o, const char* x) {
    if (strcmp(o, "in")) return 0;
    if (x[1] != '=' || strchr(x, '&')) return 0;
    return x[0] == 't' ? 1 : x[0] == 'v' ? 2 : x[0] == 'h' ? 3 : 0;
  }
  void push(uint8_t who, const char* o, const char* x) {
    uint8_t k = keyOf(o, x);
    if (k) for (int i = 0; i < n; i++) if (q[i].key == k && q[i].who == who) { strncpy(q[i].x, x, sizeof q[i].x - 1); return; }
    if (n == N) { memmove(q, q + 1, sizeof(Req) * (N - 1)); n--; dropped++; }
    Req& r = q[n++]; r = Req(); r.who = who; r.key = k; strncpy(r.o, o, sizeof r.o - 1); strncpy(r.x, x, sizeof r.x - 1);
  }
  bool pop(Req& r) { if (!n) return false; r = q[0]; memmove(q, q + 1, sizeof(Req) * (n - 1)); n--; return true; }
};

// Cart status JSON: {"s":3,"g":2,"n":2,"a":1,"b":1,"me":0,"p1":..,"l":..,"r":..,"e":..}
inline bool jsonInt(const char* j, const char* k, int& v) {
  char pat[12]; snprintf(pat, sizeof pat, "\"%s\":", k);
  const char* p = strstr(j, pat); if (!p) return false;
  v = (int)strtol(p + strlen(pat), nullptr, 10); return true;
}
inline bool parseStatus(const char* body, Status& S) {
  const char* j = strchr(body, '{'); if (!j) return false;
  Status t; if (!jsonInt(j, "s", t.s) || !jsonInt(j, "g", t.g) || !jsonInt(j, "me", t.me)) return false;
  jsonInt(j, "n", t.n); jsonInt(j, "l", t.l); jsonInt(j, "b", t.b); jsonInt(j, "r", t.r); jsonInt(j, "p1", t.p1); jsonInt(j, "p2", t.p2); jsonInt(j, "w", t.w);
  const char* pe = strstr(j, "\"e\":"); if (pe) t.e = (uint32_t)strtoul(pe + 4, nullptr, 10);
  int pause=0;t.pauseSupported=jsonInt(j,"z",pause);
  S = t; return true;
}

struct Bridge {
  St st[2]; Snap prev[2]; bool had[2] = {false, false};
  Status S; int playId = 0, lastS = 0; double lastNow = -1; uint32_t seedState = 0x2545F491u;
  Queue out;

  // Status as seen by CID[0]. me==0 means a controllers game is running.
  void status(const Status& s) { if (s.s == 3 && lastS != 3) playId++; lastS = s.s; S = s; }
  bool ours() const { return S.me == 0 && S.s != 0; }
  uint32_t seed(double now) { seedState ^= (uint32_t)now; seedState ^= seedState << 13; seedState ^= seedState >> 17; seedState ^= seedState << 5; return (seedState % 2000000000u) + 1; }

  // conn: controller present in each seat. Called at about 60 Hz.
  void frame(const bool conn[2], const Snap snap[2], double now) {
    double dt = lastNow < 0 ? 0 : (now - lastNow) / 1000.0; if (dt > .05) dt = .05; if (dt < 0) dt = 0; lastNow = now;
    const bool two = S.n >= 2;
    for (int seat = 0; seat < 2; seat++) {
      if (!conn[seat]) { had[seat] = false; continue; }
      const Snap& c = snap[seat]; const Snap p = had[seat] ? prev[seat] : c; prev[seat] = c; had[seat] = true;
      // Either connected controller can play a one-player game; two-player games keep fixed seats.
      int slot = two ? seat : 0;
      if (slot < 0 || !ours()) continue;
      auto e = [&](int i) { return c.b[i] && !p.b[i]; };
      if (e(16)) { out.push((uint8_t)slot, "exit", ""); continue; }  // Home leaves the game
      const bool playing = S.s == 3 || (S.s == 2 && heldGame(S.g));
      if (playing) {
        if (e(9)&&S.pauseSupported) { out.push((uint8_t)slot, "pause", ""); continue; }  // Start toggles cart-game pause
        Out o; play(st[slot], slot, c, p, S, playId, now, dt, o);
        for (int i = 0; i < o.n; i++) out.push((uint8_t)slot, "in", o.cmd[i]);
        continue;
      }
      if (!(e(0) || e(1) || e(9))) continue;
      const int bit = 1 << slot;
      if (S.s == 1 && two && S.b && !(S.r & bit)) { out.push((uint8_t)slot, "ready", ""); S.r |= bit; }
      else if (S.s == 4 && !(S.r & bit)) {
        char x[24]; snprintf(x, sizeof x, "e=%lu", (unsigned long)(S.r ? (uint32_t)S.e : seed(now)));
        out.push((uint8_t)slot, "again", x); S.r |= bit;
      }
    }
  }
};

}  // namespace gb
