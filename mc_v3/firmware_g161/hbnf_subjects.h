// HBNF subject engine (g63): turns "wash" kernels into ONE readable, beat-driven subject on black.
// The kernel still supplies colour/texture; this header supplies the FORM (mask 0..1 per pixel).
// Archetypes: 0 metaball blobs, 1 lava lamp, 2 aurora ribbons, 3 orbiting comets with trails, 4 beat-origin ripples.
// Beat changes size/shape/position of the subject, never the global brightness. Standalone (math/stdint only).
#pragma once
#include <math.h>
#include <stdint.h>
#include <string.h>

namespace hbnf {

struct SubjIn {
  float bass, mid, treble, energy;          // 0..1 pulses
  float bassBody, midBody, trebleBody;      // 0..1 slow bodies
  float beatEnv, bpm, conf;                 // tracker envelope, tempo, confidence 0..1
  bool beat, downbeat; uint32_t beatCount; float dt; bool calm;
};

class SubjectEngine {
 public:
  static constexpr uint8_t NONE = 255;
  void render(uint8_t arch, const SubjIn& in, uint8_t* mask) {
    const float dt = in.dt < 0.002f ? 0.002f : (in.dt > 0.08f ? 0.08f : in.dt);
    es_ += (in.energy - es_) * (1.0f - expf(-dt / 0.9f));
    if (in.calm) { const float k = 1.0f - expf(-dt / 1.1f); p_[0] += (in.bass - p_[0]) * k; p_[1] += (in.mid - p_[1]) * k; p_[2] += (in.treble - p_[2]) * k; p_[3] += (in.beatEnv - p_[3]) * k; }   // g136: layers ride sustained levels, no peak-hold
    else { follow_(p_[0], in.bass, dt); follow_(p_[1], in.mid, dt); follow_(p_[2], in.treble, dt); follow_(p_[3], in.beatEnv, dt); }
    { float d = p_[0] > p_[1] ? p_[0] : p_[1]; if (p_[2] * 0.7f > d) d = p_[2] * 0.7f; drv_ += (d - drv_) * (1.0f - expf(-dt / (in.calm ? 1.6f : (d > drv_ ? 0.07f : 0.40f)))); }   // sound-driven clock for every subject
    if (arch != lastArch_) { memset(trail_, 0, sizeof(trail_)); nRing_ = 0; lastArch_ = arch; }
    switch (arch) {
      case 0: blobs_(in, dt, mask, 4, 1.0f, 1.0f); break;
      case 1: blobs_(in, dt, mask, 3, 0.35f, 1.45f); break;
      case 2: ribbons_(in, dt, mask); break;
      case 3: comets_(in, dt, mask); break;
      default: if (in.calm) blobs_(in, dt, mask, 3, 0.5f, 1.2f); else ripples_(in, dt, mask); break;   // g136: no spawned rings in calm mode
    }
  }

 private:
  float drv_ = 0.0f, es_ = 0.3f, p_[4] = {0, 0, 0, 0}, th_[4] = {0.0f, 1.7f, 3.4f, 5.1f}, ph_[3] = {0, 2.1f, 4.2f}, ang_[4] = {0, 1.6f, 3.1f, 4.7f};
  uint8_t trail_[512]; uint32_t lastBc_ = 0; float prevBass_ = 0.0f, idle_ = 0.0f; uint8_t lastArch_ = 255;
  struct Ring { float x, y, age, life, str; } ring_[6]; uint8_t nRing_ = 0; float cool_ = 0.0f;

  static float fsqrt_(float x) { if (x < 1e-6f) return 0.0f; union { float f; uint32_t i; } u; u.f = x; u.i = 0x5f3759dfu - (u.i >> 1); float y = u.f; y = y * (1.5f - 0.5f * x * y * y); return x * y; }
  static float fg_(float x2) { return 1.0f / (1.0f + x2 + 0.5f * x2 * x2); }   // cheap gaussian-like falloff (no expf per pixel)
  static uint8_t q_(float v) { return (uint8_t)((v < 0 ? 0 : (v > 1 ? 1 : v)) * 255.0f + 0.5f); }
  static void follow_(float& s, float v, float dt) { const float d = s * expf(-dt / 0.14f); s = v > d ? v : d; }
  static float sstep_(float a, float b, float x) { float t = (x - a) / (b - a); t = t < 0 ? 0 : (t > 1 ? 1 : t); return t * t * (3.0f - 2.0f * t); }
  static uint32_t hash_(uint32_t x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }

  void blobs_(const SubjIn& in, float dt, uint8_t* m, int n, float speed, float size) {
    static const float w[4] = {0.71f, 0.53f, 0.91f, 0.37f}, ax[4] = {1.0f, 0.8f, 0.9f, 0.6f};
    
    float cx[4], cy[4], r2[4], sx[4], sy[4];
    for (int i = 0; i < n; i++) {
      th_[i] += dt * w[i] * speed * (0.03f + 1.0f * drv_);
      cx[i] = 16.0f + 12.0f * ax[i] * sinf(th_[i] + 0.9f * i);
      cy[i] = 8.0f + 5.0f * sinf(th_[i] * 1.31f + 1.7f * i);
      const float s = p_[i & 3] * (speed < 0.5f ? 0.45f : 1.0f);
      const float r = (1.9f + 2.4f * s) * size;
      r2[i] = r * r;
      const float sq = 0.42f * s;                    // kick squashes/stretches the body: shape, not brightness
      if (i & 1) { sx[i] = 1.0f - 0.5f * sq; sy[i] = 1.0f + sq; } else { sx[i] = 1.0f + sq; sy[i] = 1.0f - 0.5f * sq; }
    }
    for (int y = 0; y < 16; y++) for (int x = 0; x < 32; x++) {
      const float px = x + 0.5f, py = y + 0.5f; float f = 0.0f;
      for (int i = 0; i < n; i++) {
        const float dx = (px - cx[i]) / sx[i], dy = (py - cy[i]) / sy[i];
        f += r2[i] / (dx * dx + dy * dy + 0.9f);
      }
      m[y * 32 + x] = q_(sstep_(0.55f, 1.15f, f));
    }
  }

  void ribbons_(const SubjIn& in, float dt, uint8_t* m) {
    for (int i = 0; i < 3; i++) ph_[i] += dt * (0.7f + 0.3f * i) * (0.03f + 1.05f * drv_);
    float amp[3], th[3];
    for (int i = 0; i < 3; i++) { const float s = p_[i]; amp[i] = 2.8f + 3.2f * s; th[i] = 1.5f + 1.9f * s; }
    for (int x = 0; x < 32; x++) {
      float yc[3];
      for (int i = 0; i < 3; i++) yc[i] = 8.0f + (i - 1) * 2.4f + amp[i] * sinf(0.21f * (1.0f + 0.35f * i) * x + ph_[i]) + 0.9f * sinf(0.33f * x - ph_[i] * 1.3f);
      for (int y = 0; y < 16; y++) {
        const float py = y + 0.5f; float v = 0.0f;
        for (int i = 0; i < 3; i++) { const float d = (py - yc[i]) / th[i]; const float e = fg_(d * d); if (e > v) v = e; }
        m[y * 32 + x] = q_(v);
      }
    }
  }

  void comets_(const SubjIn& in, float dt, uint8_t* m) {
    const float bpm = (in.bpm > 40.0f && in.conf > 0.3f) ? in.bpm : 100.0f;
    const float rev = 6.2831853f * bpm / 60.0f / 4.0f;        // one lap per 4 beats
    const float dec = expf(-dt / (0.34f + 0.2f * (1.0f - in.conf)));
    for (int i = 0; i < 512; i++) trail_[i] = (uint8_t)((float)trail_[i] * dec);
    if (in.calm) {   // g144: each comet IS a layer: c0 hats/texture (small, quick), c1 lead, c2 harmony, c3 bass (big, slow). It travels only as fast as its layer is playing and brightens with it.
      static const float spd[4] = {1.35f, 0.85f, 0.50f, 0.34f};
      const float lv[4] = {p_[2], p_[1], p_[3], p_[0]};
      for (int c = 0; c < 4; c++) {
        const float L = lv[c] < 0 ? 0 : (lv[c] > 1 ? 1 : lv[c]);
        ang_[c] += dt * spd[c] * ((c & 1) ? -1.0f : 1.0f) * (0.08f + 1.2f * L);
        const float rx = 6.0f + 3.2f * c, ry = 3.0f + 1.3f * c, tilt = 0.35f * c, ca = cosf(ang_[c]), sa = sinf(ang_[c]);
        const float ox = rx * ca, oy = ry * sa;
        const float hx = 16.0f + ox * cosf(tilt) - oy * sinf(tilt), hy = 8.0f + ox * sinf(tilt) + oy * cosf(tilt);
        const float hd = 0.8f + 1.0f * L, amp = 0.15f + 0.85f * L;
        const int x0 = (int)(hx - 3), x1 = (int)(hx + 3), y0 = (int)(hy - 3), y1 = (int)(hy + 3);
        for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
          if (x < 0 || x > 31 || y < 0 || y > 15) continue;
          const float dx = x + 0.5f - hx, dy = y + 0.5f - hy, g = fg_((dx * dx + dy * dy) / (hd * hd)) * amp;
          const uint8_t gq = q_(g); if (gq > trail_[y * 32 + x]) trail_[y * 32 + x] = gq;
        }
      }
      for (int i = 0; i < 512; i++) m[i] = q_(sstep_(0.04f, 0.7f, trail_[i] * (1.0f / 255.0f)));
      return;
    }
    const float head = 1.0f + 1.5f * in.beatEnv;
    for (int c = 0; c < 4; c++) {
      const float dir = (c & 1) ? -1.0f : 1.0f; ang_[c] += dt * rev * dir * (0.8f + 0.25f * c) * (0.03f + 1.05f * drv_);
      const float rx = (6.0f + 3.2f * c) * (1.0f + 0.28f * in.bassBody + 0.2f * p_[0]);
      const float ry = (3.0f + 1.3f * c) * (1.0f + 0.2f * in.midBody);
      const float tilt = 0.35f * c, ca = cosf(ang_[c]), sa = sinf(ang_[c]);
      const float ox = rx * ca, oy = ry * sa;
      const float hx = 16.0f + ox * cosf(tilt) - oy * sinf(tilt), hy = 8.0f + ox * sinf(tilt) + oy * cosf(tilt);
      const int x0 = (int)(hx - 3), x1 = (int)(hx + 3), y0 = (int)(hy - 3), y1 = (int)(hy + 3);
      for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
        if (x < 0 || x > 31 || y < 0 || y > 15) continue;
        const float dx = x + 0.5f - hx, dy = y + 0.5f - hy, g = fg_((dx * dx + dy * dy) / (head * head));
        const uint8_t gq = q_(g); if (gq > trail_[y * 32 + x]) trail_[y * 32 + x] = gq;
      }
    }
    for (int i = 0; i < 512; i++) m[i] = q_(sstep_(0.04f, 0.7f, trail_[i] * (1.0f / 255.0f)));
  }

  __attribute__((noinline)) void ripples_(const SubjIn& in, float dt, uint8_t* m) {
    cool_ -= dt;
    const bool newBeat = in.beatCount != lastBc_; lastBc_ = in.beatCount;
    const float rise = in.bass - prevBass_; prevBass_ = in.bass; idle_ += dt;
    const bool spawn = cool_ <= 0.0f && ((newBeat && in.conf > 0.25f) || (rise > 0.10f && in.bass > 0.22f) || in.bass > 0.55f);
    if (spawn) idle_ = 0.0f;
    if (spawn) {
      Ring r; const uint32_t h = hash_(in.beatCount * 2654435761u + 77u);
      if (in.downbeat || (newBeat && (in.beatCount & 3u) == 0u)) { r.x = 16.0f; r.y = 8.0f; r.str = 1.0f; r.life = 2.0f; }
      else { r.x = 6.0f + (float)(h & 255) * (20.0f / 255.0f); r.y = 3.0f + (float)((h >> 8) & 255) * (10.0f / 255.0f); r.str = 0.5f + 0.4f * in.bass; r.life = 1.5f; }
      r.age = 0.0f; cool_ = 0.22f;
      if (nRing_ < 6) ring_[nRing_++] = r; else { memmove(ring_, ring_ + 1, sizeof(Ring) * 5); ring_[5] = r; }
    }
    const float sp = 13.0f * (0.6f + es_);
    for (int i = 0; i < nRing_;) { ring_[i].age += dt; if (ring_[i].age > ring_[i].life) { ring_[i] = ring_[--nRing_]; } else i++; }
    float rw_[6], irw_[6], ilife_[6], lo2_[6], hi2_[6];
    for (int i = 0; i < nRing_; i++) { const Ring& r = ring_[i]; rw_[i] = 0.9f + 0.7f * r.str; irw_[i] = 1.0f / rw_[i]; ilife_[i] = 1.0f / r.life; const float rad = r.age * sp, lo = rad - 5.0f * rw_[i], hi = rad + 5.0f * rw_[i]; lo2_[i] = lo > 0.0f ? lo * lo : 0.0f; hi2_[i] = hi * hi; }
    for (int y = 0; y < 16; y++) for (int x = 0; x < 32; x++) {
      const float px = x + 0.5f, py = y + 0.5f; float v = 0.0f;
      for (int i = 0; i < nRing_; i++) {
        const Ring& r = ring_[i]; const float dx = px - r.x, dy = (py - r.y) * 1.15f, d2 = dx * dx + dy * dy;
        const bool near = r.age < 0.25f;
        if (!near && (d2 < lo2_[i] || d2 > hi2_[i])) continue;
        const float d = fsqrt_(d2);
        const float rad = r.age * sp, e = (d - rad) * irw_[i], fade = 1.0f - r.age * ilife_[i];
        float t = fg_(e * e) * fade * (0.55f + 0.45f * r.str);
        const float core = near ? (1.0f - r.age * 4.0f) * fg_(d2 / (4.0f + 6.0f * r.str)) : 0.0f;   // origin flash
        t += core; if (t > v) v = t;
      }
      { const float gx = px - 16.0f, gy = (py - 8.0f) * 1.3f; const float rest = fg_((gx * gx + gy * gy) / 26.0f) * (0.22f + 0.45f * drv_); if (rest > v) v = rest; }   // resting core: never an empty screen between hits
      m[y * 32 + x] = q_(v);
    }
  }
};

}  // namespace hbnf
