// GameBridge input mapping. A line-for-line port of PAD.play() in mc_v3/site/arcade.js
// (the browser Gamepad path), so a controller on the bridge behaves exactly like the same
// controller on a phone. Pure C++ (no Arduino), so it is unit tested on the host against the
// JavaScript original (mc_v3/gamebridge/test).
#pragma once
#include <stdint.h>
#include <string.h>
#include <stdio.h>
#include <math.h>

namespace gb {

// Standard Gamepad API button order: 0 A(bottom) 1 B(right) 2 X(left) 3 Y(top) 4 L 5 R 6 ZL 7 ZR
// 8 minus 9 plus 10 L3 11 R3 12 up 13 down 14 left 15 right 16 home
struct Snap { double x = 0, y = 0; bool b[17] = {}; };

struct Status { int s = 0, g = 0, n = 1, l = 0, me = -1, b = 0, r = 0, p1 = 0, p2 = 0, w = 0; uint32_t e = 0; bool pauseSupported=false; };

static const char* const NAMES[22] = {"", "snake", "pong", "breakout", "tetris", "flappy", "snake2", "tetris2", "breakout2", "flappy2",
  "invaders", "invaders2", "frogger", "maze", "moto", "racer", "four", "dino", "tron", "hockey", "putt", "lander"};

enum Base { B_NONE, B_SNAKE, B_MAZE, B_TRON, B_FROGGER, B_PONG, B_BREAKOUT, B_INVADERS, B_TETRIS, B_FLAPPY, B_FOUR, B_DINO, B_HOCKEY, B_PUTT, B_RACER, B_LANDER };

inline Base baseOf(int g) {
  if (g < 1 || g > 21) return B_NONE;
  char n[16]; const char* s = NAMES[g]; size_t j = 0;
  for (size_t i = 0; s[i] && j < sizeof(n) - 1; i++) if (s[i] != '2') n[j++] = s[i];  // JS: g.replace('2','') (names hold at most one '2')
  n[j] = 0;
  static const struct { const char* k; Base b; } T[] = {{"snake", B_SNAKE}, {"maze", B_MAZE}, {"tron", B_TRON}, {"frogger", B_FROGGER}, {"pong", B_PONG},
    {"breakout", B_BREAKOUT}, {"invaders", B_INVADERS}, {"tetris", B_TETRIS}, {"flappy", B_FLAPPY}, {"four", B_FOUR}, {"dino", B_DINO},
    {"hockey", B_HOCKEY}, {"putt", B_PUTT}, {"racer", B_RACER}, {"lander", B_LANDER}};
  for (auto& t : T) if (!strcmp(n, t.k)) return t.b;
  return B_NONE;
}

// The pedal game also reads input during the countdown (arcade.js held_()).
inline bool heldGame(int g) { return g >= 1 && g <= 21 && !strcmp(NAMES[g], "racer"); }

struct Out {
  char cmd[8][40]; int n = 0;
  void add(const char* fmt, long a = 0, long b = 0) { if (n < 8) { snprintf(cmd[n], sizeof cmd[n], fmt, a, b); n++; } }
};

inline double jsRound(double v) { return floor(v + 0.5); }
inline double clampd(double v, double lo, double hi) { return v < lo ? lo : v > hi ? hi : v; }

// Per-player state, reset at the start of every play (JS: st.pid!==playId).
struct St {
  int pid = -1;
  double pos = 15.5; int col = 3, aim = 20, pw = 12;
  int t = -9999; double ts = 0;
  int h = -9;  // tetris/four horizontal: -9 = unset, 0 none, -1 left, 1 right
  bool aHeld = false; double chargeAt = 0;
  double hn = 0, dn = 0, an = 0, pn = 0; int ah = 0, pu = 0;
  bool hasXY = false; double hx = 0, hy = 0; int v = -1;
  int m = -1; double z = 0;
};

inline char dirOf(const Snap& c) {
  double X = fabs(c.x), Y = fabs(c.y);
  if (X >= Y && X > .5) return c.x > 0 ? 'r' : 'l';
  if (Y > .5) return c.y > 0 ? 'd' : 'u';
  return 0;
}

// One frame for one player. sl: seat 0/1; gs: game slot of that seat; now in ms; dt in seconds (<=0.05).
inline void play(St& st, int gs, const Snap& c, const Snap& p, const Status& S, int playId, double now, double dt, Out& o) {
  Base base = baseOf(S.g);
  if (st.pid != playId) { st = St(); st.pid = playId; st.pos = base == B_PONG ? 7.5 : 15.5; }
  auto e = [&](int i) { return c.b[i] && !p.b[i]; };
  auto up = [&]() { return c.y < -.5 && !(p.y < -.5); };
  auto dn = [&]() { return c.y > .5 && !(p.y > .5); };
  bool ab = e(0) || e(1);
  char d = dirOf(c), pd = dirOf(p);
  switch (base) {
    case B_SNAKE: case B_MAZE: case B_TRON:
      if (d && d != pd) o.add("d=%c", d); return;
    case B_FROGGER:
      if (d && d != pd) o.add("d=%c", d);
      if (ab) o.add("d=u"); return;
    case B_PONG: case B_BREAKOUT: case B_INVADERS: {
      bool pg = base == B_PONG; double mx = pg ? 15 : 31, v = pg ? c.y : c.x;
      if (v != 0) st.pos = clampd(st.pos + v * dt * (pg ? 24 : 36), 0, mx);
      int r = (int)jsRound(st.pos);
      if (r != st.t && now - st.ts >= 35) { st.t = r; st.ts = now; o.add("t=%ld", r); }
      return; }
    case B_TETRIS: {
      int h = c.x < -.5 ? -1 : c.x > .5 ? 1 : 0;
      if (h) {
        if (h != st.h) { st.h = h; st.hn = now + 170; o.add("d=%c", h < 0 ? 'l' : 'r'); }
        else if (now >= st.hn) { st.hn = now + 50; o.add("d=%c", h < 0 ? 'l' : 'r'); }
      } else st.h = 0;
      if (c.y > .5) { if (now >= st.dn) { st.dn = now + 50; o.add("d=d"); } } else st.dn = 0;
      if (ab) o.add("d=u");
      if (up()) o.add("d=x");
      return; }
    case B_FLAPPY:
      if (ab || up()) o.add("d=u"); return;
    case B_FOUR: {
      int h = c.x < -.5 ? -1 : c.x > .5 ? 1 : 0;
      if (h && (h != st.h || now >= st.hn)) { st.hn = now + (h != st.h ? 260 : 150); st.col = (int)clampd(st.col + h, 0, 6); o.add("t=%ld", st.col); }
      st.h = h;
      if ((ab || dn()) && S.s == 3 && S.l == gs + 1) { o.add("t=%ld", st.col); o.add("d=x"); }
      return; }
    case B_DINO:
      if (ab || up()) o.add("d=u");
      if (c.y > .5) { if (now >= st.dn) { st.dn = now + 300; o.add("d=d"); } } else st.dn = 0;
      return;
    case B_HOCKEY: {
      double lo = gs ? 16 : 0, hi = gs ? 30 : 14;
      if (!st.hasXY) { st.hasXY = true; st.hx = gs ? 27 : 3; st.hy = 7; }
      if (c.x != 0 || c.y != 0) { st.hx = clampd(st.hx + c.x * dt * 26, lo, hi); st.hy = clampd(st.hy + c.y * dt * 26, 0, 14); }
      int v = (int)jsRound(st.hx) * 16 + (int)jsRound(st.hy);
      if (v != st.v && now - st.ts >= 40) { st.v = v; st.ts = now; o.add("v=%ld", v); }
      return; }
    case B_PUTT: {
      bool mine = S.n < 2 || S.l == gs + 1, ch = false;
      int h = c.x < -.5 ? -1 : c.x > .5 ? 1 : 0;
      if (h && now >= st.an) { st.an = now + (st.ah == h ? 70 : 220); st.aim = (int)clampd(st.aim + h, 0, 40); ch = true; }
      st.ah = h; if (!h) st.an = 0;
      bool aDown = c.b[0], aUp = !c.b[0] && p.b[0];
      if (aDown && !st.aHeld) { st.aHeld = true; st.chargeAt = now; st.pw = 0; }
      if (aDown && st.aHeld) {
        st.pw = (int)clampd(floor((now - st.chargeAt) / 24.0), 0, 63);
        if (mine) o.add("v=%ld", st.aim * 64 + st.pw);
      }
      if (aUp && st.aHeld) {
        st.aHeld = false;
        st.pw = (int)clampd(floor((now - st.chargeAt) / 24.0), 0, 63);
        if (mine) o.add("d=x&v=%ld", st.aim * 64 + st.pw);
        st.chargeAt = 0;
        return;
      }
      if (mine && ch) o.add("v=%ld", st.aim * 64 + st.pw);
      return; }
    case B_RACER: case B_LANDER: {
      bool cr = base == B_LANDER; int m = 0;
      if (c.b[0] || c.b[1] || c.b[5] || c.b[7] || (cr && c.y < -.5)) m |= 16;
      if (!cr && (c.b[2] || c.b[3] || c.b[4] || c.b[6] || c.y > .5)) m |= 32;
      if (c.x < -.35) m |= 4; else if (c.x > .35) m |= 8;
      if (m != st.m || (m && now - st.ts > 250) || (!m && st.z != 0 && now >= st.z)) {
        if (!m && st.m > 0) st.z = now + 120; else if (!m) st.z = 0;
        st.m = m; st.ts = now; o.add("h=%ld", m);
      }
      return; }
    default: return;
  }
}

}  // namespace gb
