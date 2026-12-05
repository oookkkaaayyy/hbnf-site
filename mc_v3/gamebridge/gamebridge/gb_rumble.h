// GameBridge controller vibration. Decides, from the cart status the bridge already reads, when each
// controller rumbles. Same events as the phone sound and haptics layer (FX.st in mc_v3/site/arcade.js):
// start, own point and opponent point in duels, lost life, Grand Prix crash and lap, result.
// Frequent events (maze dots, bricks, invader hits, frogger hops) stay silent.
// Pure C++ (no Arduino), unit tested on the host (test/rumble_test.cpp).
#pragma once
#include "gb_map.h"

namespace gb {

struct Pulse { uint16_t at = 0, dur = 0; uint8_t weak = 0, strong = 0; };  // at: ms after the event
struct Buzz {
  Pulse p[3]; int n = 0;
  void add(uint16_t at, uint16_t dur, uint8_t weak, uint8_t strong) { if (n < 3) { Pulse& q = p[n++]; q.at = at; q.dur = dur; q.weak = weak; q.strong = strong; } }
};

// Patterns: weak motor = low rumble, strong motor = sharp buzz.
enum Fx { FX_GO, FX_PT, FX_OPP, FX_LIFE, FX_CRASH, FX_LAP, FX_WIN, FX_LOSE, FX_END, FX_TEST };
inline void pattern(Fx f, Buzz& b) {
  switch (f) {
    case FX_GO:    b.add(0, 110, 0x50, 0x50); break;
    case FX_PT:    b.add(0, 60, 0x20, 0x90); break;
    case FX_OPP:   b.add(0, 170, 0xA0, 0x30); break;
    case FX_LIFE:  b.add(0, 280, 0xC0, 0xC0); break;
    case FX_CRASH: b.add(0, 380, 0xFF, 0xFF); break;
    case FX_LAP:   b.add(0, 70, 0x50, 0x60); b.add(160, 70, 0x50, 0x60); break;
    case FX_WIN:   b.add(0, 90, 0x80, 0x90); b.add(170, 90, 0x80, 0x90); b.add(340, 160, 0x80, 0xA0); break;
    case FX_LOSE:  b.add(0, 450, 0xA0, 0x50); break;
    case FX_END:   b.add(0, 220, 0x90, 0x60); break;
    case FX_TEST:  b.add(0, 150, 0x80, 0x80); b.add(300, 150, 0x80, 0x80); break;
  }
}

struct Rumble {
  Status pv; bool has = false; double pvAt = 0;
  static bool same(const Status& a, const Status& b) {
    return a.s == b.s && a.g == b.g && a.n == b.n && a.l == b.l && a.me == b.me && a.p1 == b.p1 && a.p2 == b.p2 && a.w == b.w;
  }
  static bool duelBase(Base b) { return b == B_PONG || b == B_FOUR || b == B_TRON || b == B_HOCKEY; }
  static bool livesBase(Base b) { return b == B_BREAKOUT || b == B_INVADERS || b == B_FROGGER || b == B_MAZE || b == B_LANDER; }

  // s: status as seen by the bridge (Bridge::S). ours: a controllers game is running (Bridge::ours()).
  // Fills one Buzz per game slot (slot 0 = player 1 / solo, slot 1 = player 2). Returns true if any.
  bool step(const Status& s, bool ours, double now, Buzz out[2]) {
    out[0].n = out[1].n = 0;
    if (!ours) { has = false; return false; }
    if (has && same(s, pv)) return false;
    const Status p = pv; const double gap = now - pvAt; const bool had = has;
    pv = s; pvAt = now; has = true;
    if (!had || p.g != s.g) return false;
    const Base b = baseOf(s.g); const bool two = s.n >= 2, duel = two || duelBase(b);
    const int slots = two ? 2 : 1;
    if (s.s == 3 && p.s == 2) for (int k = 0; k < slots; k++) pattern(FX_GO, out[k]);
    if (s.s == 3 && p.s == 3) {
      if (b == B_RACER) {
        // p2 is speed in km/h; a crash holds it at 0 for 2.2 s. Braking from 80 to 0 takes about 0.5 s.
        if (p.p2 >= 80 && s.p2 == 0 && gap < 450) pattern(FX_CRASH, out[0]);
        else if (s.l > p.l && p.l > 0) pattern(FX_LAP, out[0]);
      } else {
        for (int k = 0; k < slots; k++) {
          const int mine = k ? s.p2 : s.p1, was = k ? p.p2 : p.p1, their = k ? s.p1 : s.p2, theirW = k ? p.p1 : p.p2;
          if (duel && their > theirW && (b != B_PUTT || two)) pattern(FX_OPP, out[k]);
          else if (duel && mine > was && b != B_FOUR) pattern(FX_PT, out[k]);
        }
        if (livesBase(b) && s.l < p.l) pattern(FX_LIFE, out[0]);
      }
    }
    if (s.s == 4 && p.s == 3) {
      if (duel) for (int k = 0; k < slots; k++) pattern(s.w == k + 1 ? FX_WIN : FX_LOSE, out[k]);
      else pattern(FX_END, out[0]);
    }
    return out[0].n || out[1].n;
  }
};

// Which controller seat plays a game slot: two-player games seat = slot; one-player games the lowest
// connected seat plays (same rule as Bridge::frame). Returns -1 if none.
inline int seatOfSlot(int slot, bool two, const bool conn[2]) {
  if (two) return conn[slot] ? slot : -1;
  if (slot) return -1;
  return conn[0] ? 0 : conn[1] ? 1 : -1;
}

}  // namespace gb
