// HBNF layers (g121): real-time multi-layer listening, song-part memory and the shared layer stage.
// Input: one spectrum frame per AudioReactive FFT (22050 Hz, 512-point, hop 512, ~43 frames/s):
//   s[64] = bins 1..64 (43 Hz .. 2756 Hz), value = 2 x dB (offset-invariant: everything below is relative).
// Pure C++ (no Arduino), compiled both into the firmware and into the host simulator.
#pragma once
#include <math.h>
#include <stdint.h>
#include <string.h>
#if __has_include("hbnf_layer_model.h")
#include "hbnf_layer_model.h"
#define HBNF_LAY_MODEL 1
#endif

namespace hbnf {

static constexpr int LAY_N = 64;
static inline float fexp_(float x) {   // g122f: Schraudolph exp with one correction term
  if (x < -80.0f) x = -80.0f; else if (x > 80.0f) x = 80.0f;
  union { float f; int32_t i; } v; v.i = (int32_t)(12102203.0f * x + 1065353216.0f - 366393.0f); return v.f; }

static constexpr float LAY_FPS = 22050.0f / 512.0f;   // 43.07 spectrum frames per second


struct LayerOut {
  float kick, snare, hat;          // percussive event envelopes 0..1
  float bass, bassPitch;           // bass line level 0..1 and register 0..1 (low..high)
  float lead, leadOn, pitch;       // vocal/lead activity 0..1, syllable onset envelope 0..1, register 0..1
  float bed, chord;                // harmonic bed level 0..1, chord-change pulse 0..1
  float tex, energy;               // percussion texture amount 0..1, overall loudness 0..1
  uint16_t chordCount, leadCount;  // event counters (visual phases follow them)
  uint8_t part, partCount;         // current song part id (0..5) and parts remembered in this song
  bool boundary;                   // true for one frame when a new part starts
  bool knownPart;                  // boundary went to a part heard earlier in the song
  bool newSong;                    // true for one frame when the song memory was cleared
  float build, drop, mood, inten;         // g126: tension rise 0..1 (breakdown or swell), drop pulse 0..1, slow intensity 0..1
  float novelty;                   // part-change novelty (debug)
  float pres[4];                   // model presence: vocals, bass, other/harmony, drums
};

// adaptive onset detector: returns 0..1 event strength
struct LayOnset {
  float mu = 0, dev = 1, prev = 0; bool init = false;
  float step(float v, float dtau) {   // dtau = 1 - exp(-dt / 2 s)
    if (!init) { mu = v; dev = 1.0f; init = true; }
    const float z = (v - mu) / (dev + 0.6f);
    mu += (v - mu) * dtau; dev += (fabsf(v - mu) - dev) * dtau;
    const bool rising = v >= prev; prev = v;
    float s = (z - 1.6f) / 3.0f; if (!rising) s *= 0.5f;
    return s < 0 ? 0 : (s > 1 ? 1 : s);
  }
};
// adaptive range: fast-attack max, slow-decay max, slow-rise min
struct LayRange {
  float lo = 0, hi = 1; bool init = false;
  float norm(float v, float dt, float span = 8.0f) {
    if (!init) { lo = v - 10.0f; hi = v; init = true; }
    if (v > hi) hi = v; else hi += (v - hi) * (1.0f - expf(-dt / span));
    if (v < lo) lo += (v - lo) * (1.0f - expf(-dt / 0.6f)); else lo += (v - lo) * (1.0f - expf(-dt / (span * 1.5f)));
    float r = hi - lo; if (r < 9.0f) r = 9.0f;
    float n = (v - (hi - r)) / r; return n < 0 ? 0 : (n > 1 ? 1 : n);
  }
};

class Layers {
 public:
  void reset() { memset(this, 0, sizeof(*this)); NOV_T = 0.12f; NOV_K = 0.5f; MATCH_T = 0.6f; MIN_GAP = 12.0f; forgetSong(); }   // g126: memset zeroed the part thresholds (no min gap, no part matching)

  // Feed one spectrum frame. dt = seconds since the previous frame (nominally 1/43).
  const LayerOut& update(const uint8_t* s, float dt) {
    if (dt <= 0.0f || dt > 0.25f) dt = 1.0f / LAY_FPS;
    out_.boundary = false; out_.newSong = false; out_.knownPart = false;
    float x[LAY_N]; for (int i = 0; i < LAY_N; i++) x[i] = s[i] * 0.5f;
    // history ring (5 frames) for harmonic median and lagged flux
    memcpy(hist_[hp_], s, LAY_N); hp_ = (hp_ + 1) % 5; if (hn_ < 5) hn_++;
    auto H = [&](int age, int i) -> float { return hist_[(hp_ + 4 - age) % 5][i] * 0.5f; };  // age 0 = current
    // --- harmonic / percussive split (causal median HPSS in dB) ---
    float mask[LAY_N], p[LAY_N];
    for (int i = 0; i < LAY_N; i++) {
      float a[5]; int n = hn_; for (int k = 0; k < n; k++) a[k] = H(k, i);
      const float hm = med(a, n);
      float b[5]; int m = 0; for (int j = i - 2; j <= i + 2; j++) if (j >= 0 && j < LAY_N) b[m++] = x[j];
      const float pm = med(b, m);
      const float d = hm - pm; mask[i] = 1.0f / (1.0f + fexp_(-0.35f * d));
      p[i] = fexp_(x[i] * 0.2302585f);   // 10^(dB/10); g122f: fast exp (about 2% error, 128 calls per frame)
    }
    // --- per-bin normalised level and lagged flux (inputs of the learned layer models) ---
    float z[LAY_N], fl[LAY_N];
    { const float a = 1.0f - expf(-dt / 4.0f); for (int i = 0; i < LAY_N; i++) { if (!muInit_) mu_[i] = x[i]; mu_[i] += (x[i] - mu_[i]) * a; z[i] = x[i] - mu_[i]; } muInit_ = true; }
    for (int i = 0; i < LAY_N; i++) {
      if (hn_ < 3) { fl[i] = 0; continue; }
      float ref = H(2, i); if (i > 0 && H(2, i - 1) > ref) ref = H(2, i - 1); if (i < LAY_N - 1 && H(2, i + 1) > ref) ref = H(2, i + 1);
      const float f = x[i] - ref; fl[i] = f > 0 ? f : 0;
    }
    // pooled model features: 40 bands (bins 0..15 single, then pairs), per band level z, smoothed level, flux, harmonicity
    float F[200]; float xb[40];
    { const float as = 1.0f - expf(-dt / 0.20f);
      for (int b = 0; b < 40; b++) {
        const int i0 = b < 16 ? b : 16 + (b - 16) * 2, n = b < 16 ? 1 : 2;
        float zz = 0, ff = 0, hh = 0; for (int i = i0; i < i0 + n; i++) { zz += z[i]; ff += fl[i]; hh += mask[i]; }
        zz /= n; ff /= n; hh /= n; zs_[b] += (zz - zs_[b]) * as;
        float xx = 0; for (int i = i0; i < i0 + n; i++) xx += x[i]; xb[b] = xx / n;
        F[b] = zz * 0.1f; F[40 + b] = zs_[b] * 0.1f; F[80 + b] = ff * 0.1f; F[120 + b] = hh;
      }
      float mx = 0; for (int b = 0; b < 40; b++) mx += xb[b]; mx /= 40.0f;
      for (int b = 0; b < 40; b++) { const float v = xb[b] - mx; sh_[b] += (v - sh_[b]) * as; F[160 + b] = sh_[b] * 0.05f; } }
    { const float a1 = 1.0f - expf(-dt / 0.07f), a2 = 1.0f - expf(-dt / 0.28f);
      for (int i = 0; i < 200; i++) { float u = e1_[i] * (1.0f / 4096.0f), v = e2_[i] * (1.0f / 4096.0f); u += (F[i] - u) * a1; v += (F[i] - v) * a2;
        e1_[i] = (int16_t)fmaxf(-32767.0f, fminf(32767.0f, u * 4096.0f)); e2_[i] = (int16_t)fmaxf(-32767.0f, fminf(32767.0f, v * 4096.0f)); } }
    if (dump_) { memcpy(dump_, F, 200 * sizeof(float)); for (int i = 0; i < 200; i++) { dump_[200 + i] = F[i] - e1_[i] * (1.0f / 4096.0f); dump_[400 + i] = e2_[i] * (1.0f / 4096.0f); } }
#ifdef HBNF_LAY_MODEL
    { // learned layer model: presence of vocals, bass, other (harmony), drums; onsets of kick, snare, vocal syllables
      if ((mlpT_++ & 1u) == 0u) {   // g129: run the learned model every other frame (halves flash reads; outputs are smoothed anyway)
      float h[LAYM_H]; for (int j = 0; j < LAYM_H; j++) h[j] = 0;
      for (int i = 0; i < 600; i++) {   // g122e: one pass over the inputs, weights read sequentially (transposed)
        const int r = i < 200 ? i : (i < 400 ? i - 200 : i - 400);
        const float v = i < 200 ? F[r] : (i < 400 ? F[r] - e1_[r] * (1.0f / 4096.0f) : e2_[r] * (1.0f / 4096.0f));
        if (v == 0.0f) continue;
        const int8_t* w = LAYM_W1T + i * LAYM_H; for (int j = 0; j < LAYM_H; j++) h[j] += w[j] * v; }
      for (int j = 0; j < LAYM_H; j++) { const float a = LAYM_B1[j] + LAYM_S1[j] * h[j]; h[j] = a > 0 ? a : 0; }
      for (int k = 0; k < 7; k++) { const float* w = LAYM_W2 + k * LAYM_H; float a = LAYM_B2[k]; for (int j = 0; j < LAYM_H; j++) a += w[j] * h[j]; mo_[k] = a; }
      }
      for (int k = 0; k < 4; k++) { const float v = mo_[k] < 0 ? 0 : (mo_[k] > 1 ? 1 : mo_[k]); ps_[k] += (v - ps_[k]) * (1.0f - expf(-dt / (v > ps_[k] ? 0.05f : 0.20f))); out_.pres[k] = ps_[k]; }
    }
#endif
    // --- band powers ---
    float pBass = 0, pBassH = 0, cBass = 0, pLeadH = 0, pLeadP = 0, pUp = 0, pAll = 0, wl = 0, cl = 0;
    float pBC = 0; for (int i = 0; i < 6; i++) { pBass += p[i]; pBassH += p[i] * mask[i]; }
    for (int i = 0; i < 8; i++) { const float w = p[i] * mask[i]; cBass += w * (float)i; pBC += w; }
    for (int i = 3; i < 32; i++) { const float h = p[i] * mask[i]; pLeadH += h; pLeadP += p[i] - h; wl += h; cl += h * log2f((i + 1) * 43.0664f); }
    for (int i = 33; i < LAY_N; i++) pUp += p[i];
    for (int i = 0; i < LAY_N; i++) pAll += p[i];
    const float eps = 1e-3f;
    const float dbAll = 10.0f * log10f(pAll + eps), dbBass = 10.0f * log10f(pBassH + eps), dbLead = 10.0f * log10f(pLeadH + eps);
    // silence / new song: total level far below its running loudness for 0.7 s
    loud_ += (dbAll - loud_) * (1.0f - expf(-dt / (dbAll > loud_ ? 2.0f : 20.0f)));
    const bool quiet = dbAll < loud_ - 22.0f || pAll < 1.0f;
    quietS_ = quiet ? quietS_ + dt : 0.0f;
    if (quietS_ > 0.7f && partN_ > 0) { forgetSong(); out_.newSong = true; }
    const float dtau2 = 1.0f - expf(-dt / 2.0f);
    // --- onsets (SuperFlux-style: lag 2, max-filter across 3 bins) ---
    float fK = 0, fS = 0, fH = 0; int sBreadth = 0;
    if (hn_ >= 3) {
      for (int i = 0; i < LAY_N; i++) {
        float ref = H(2, i); if (i > 0 && H(2, i - 1) > ref) ref = H(2, i - 1); if (i < LAY_N - 1 && H(2, i + 1) > ref) ref = H(2, i + 1);
        const float f = x[i] - ref; if (f <= 0) continue;
        if (i < 3) fK += f;
        else if (i <= 40) { fS += f * (1.0f - mask[i]); if (f > 3.0f && mask[i] < 0.5f) sBreadth++; }
        else fH += f * (1.0f - mask[i]);
      }
    }
    fK /= 3.0f; fS /= 38.0f; fH /= 23.0f;
#ifdef HBNF_LAY_MODEL
    const float sK = oK_.step(mo_[4] * 12.0f, dtau2), sS = oS_.step(mo_[5] * 12.0f, dtau2), sH = oH_.step(fH, dtau2);
    (void)fK; (void)fS; (void)sBreadth;
#else
    const float sK = oK_.step(fK, dtau2), sS = oS_.step(fS * (0.4f + sBreadth / 12.0f), dtau2), sH = oH_.step(fH, dtau2);
#endif
    // harmonic (lead) onset: rise of harmonic lead level
    const float dl = dbLead - leadLag_[(lp_ + 1) % 3]; leadLag_[lp_] = dbLead; lp_ = (lp_ + 1) % 3;
    const float sL = oL_.step(dl > 0 ? dl : 0, dtau2);   // harmonic (melodic/vocal) onsets: the handcrafted detector tracks vocal syllables best
    env(out_.kick, sK, dt, 0.13f); env(out_.snare, sS, dt, 0.16f); env(out_.hat, sH, dt, 0.07f); env(out_.leadOn, sL, dt, 0.14f);
    if (sL > 0.35f && !leadArm_) { out_.leadCount++; leadArm_ = true; } else if (sL < 0.1f) leadArm_ = false;
    // --- continuous layers ---
    const float bassN = rB_.norm(dbBass, dt);
    out_.bass = bassN > out_.bass ? bassN : out_.bass + (bassN - out_.bass) * (1.0f - expf(-dt / 0.12f));
    const float bp = pBC > eps ? cBass / (pBC + eps) / 7.0f : out_.bassPitch;
    out_.bassPitch += (bp - out_.bassPitch) * (1.0f - expf(-dt / 0.10f));
    // lead = harmonic lead energy riding above its own slow bed (vocal phrasing, melody), plus absolute presence
    leadF_ += (dbLead - leadF_) * (1.0f - expf(-dt / (dbLead > leadF_ ? 0.02f : 0.10f)));
    leadS_ += (dbLead - leadS_) * (1.0f - expf(-dt / 1.6f));
    const float leadMod = rLm_.norm(leadF_ - leadS_, dt, 6.0f);
    const float leadAbs = rL_.norm(leadF_, dt);
    const float harmRatio = pLeadH / (pLeadH + pLeadP + eps);
#ifdef HBNF_LAY_MODEL
    // vocal presence (model) shaped by its own recent range, with the harmonic phrasing riding on top
    const float vN = rV_.norm(10.0f * log10f(ps_[0] + 0.02f), dt, 10.0f);
    const float vg = ps_[0] <= 0.15f ? 0.0f : (ps_[0] >= 0.5f ? 1.0f : (ps_[0] - 0.15f) / 0.35f);   // g124: vocal presence gate, silence between phrases reads as 0
    float lead = (0.75f * vN * vN + 0.25f * leadMod) * (vg * vg * (3.0f - 2.0f * vg)); (void)leadAbs; (void)harmRatio;
#else
    float lead = (0.55f * leadMod + 0.45f * leadAbs) * (0.35f + 0.65f * harmRatio);
#endif
    out_.lead += (lead - out_.lead) * (1.0f - expf(-dt / (lead > out_.lead ? 0.03f : 0.12f)));
    if (wl > eps) {   // register of the harmonic lead (log-frequency centroid 200..1200 Hz)
      float pc = (cl / wl - 7.64f) / 2.58f; pc = pc < 0 ? 0 : (pc > 1 ? 1 : pc);
      const float a = (1.0f - expf(-dt / 0.09f)) * (0.3f + 0.7f * out_.lead);
      out_.pitch += (pc - out_.pitch) * a;
    }
    bedS_ += (dbLead - bedS_) * (1.0f - expf(-dt / 1.5f));
#ifdef HBNF_LAY_MODEL
    out_.bed = rBed_.norm(10.0f * log10f(ps_[2] + 0.02f) + 0.3f * bedS_ * 0.0f, dt, 20.0f);
    out_.bass *= 0.55f + 0.45f * (ps_[1] > 0.5f ? 1.0f : ps_[1] * 2.0f);
#else
    out_.bed = rBed_.norm(bedS_, dt, 20.0f);
#endif
    out_.energy = rE_.norm(dbAll, dt, 15.0f);
    // texture = how busy the high percussion is (0.6 s)
    out_.tex += (sH - out_.tex) * (1.0f - expf(-dt / 0.6f));
    // --- chord / harmony change: harmonic spectral shape now vs 0.7 s ago ---
    for (int i = 3; i < 41; i++) { const float v = x[i] * (mask[i] > 0.5f ? 1.0f : 0.0f); shp_[i - 3] += (v - shp_[i - 3]) * (1.0f - expf(-dt / 0.30f)); }
    shT_ += dt;
    if (shT_ >= 0.35f) {
      shT_ = 0; float mean = 0; for (int i = 0; i < 38; i++) mean += shp_[i]; mean /= 38.0f;
      float d = 0; const int8_t* old = snap_[(sp_ + 1) % 3];
      for (int i = 0; i < 38; i++) { const float v = shp_[i] - mean; d += fabsf(v - old[i]); }
      d /= 38.0f; for (int i = 0; i < 38; i++) { float v = shp_[i] - mean; snap_[sp_][i] = (int8_t)(v < -127 ? -127 : (v > 127 ? 127 : v)); }
      sp_ = (sp_ + 1) % 3; if (snN_ < 3) snN_++;
      const float c = snN_ >= 3 ? oC_.step(d, 1.0f - expf(-0.35f / 6.0f)) : 0.0f;
      chordCool_ -= 0.35f;
      if (c > 0.25f && chordCool_ <= 0 && out_.bed > 0.2f) { out_.chordCount++; chordCool_ = 1.4f; out_.chord = 1.0f; }
    }
    out_.chord *= expf(-dt / 0.7f);
    if (quiet) { out_.lead *= 0.8f; out_.bass *= 0.8f; out_.bed *= 0.9f; out_.energy *= 0.8f; out_.leadOn *= 0.8f; }   // silence: layers settle to zero
    // --- g126 build / drop / mood ---
    { const float bT = out_.bass * 0.6f + out_.kick * 0.4f; bF_ += (bT - bF_) * (1.0f - expf(-dt / 0.5f));
      eS_ += (out_.energy - eS_) * (1.0f - expf(-dt / 2.5f)); eL_ += (out_.energy - eL_) * (1.0f - expf(-dt / 14.0f));
      moodS_ += ((0.6f * out_.energy + 0.4f * bF_) - moodS_) * (1.0f - expf(-dt / 10.0f));
      out_.drop *= expf(-dt / 0.6f);
      bM_ += (bF_ - bM_) * (1.0f - expf(-dt / 12.0f));
      if (!quiet && bM_ > 0.25f) {
        if (bF_ < 0.55f * bM_) { lowT_ += dt; if (lowT_ > 1.0f) brk_ = true; }
        else if (bF_ > 0.85f * bM_) { if (brk_ && lowT_ > 1.0f) out_.drop = 1.0f; lowT_ = 0; brk_ = false; }
      } else { lowT_ = 0; brk_ = false; }
      float b = brk_ ? (lowT_ - 1.0f) / 6.0f : (eS_ - eL_) * 4.0f; b = b < 0 ? 0 : (b > 1 ? 1 : b);
      out_.build += (b - out_.build) * (1.0f - expf(-dt / 0.8f)); out_.mood = moodS_ < 0 ? 0 : (moodS_ > 1 ? 1 : moodS_);
      { // g145: intensity = how much the layers are doing TOGETHER (level and pace of change in bass, lead, harmony), stretched to this song's own range so a swell reads as a swell
        const float cs = 0.30f * out_.bass + 0.28f * out_.lead + 0.28f * out_.bed + 0.14f * out_.tex;
        const float ddt = dt > 0.001f ? dt : 0.03f;
        const float act = (fabsf(out_.bass - pB_) + fabsf(out_.lead - pL_) + fabsf(out_.bed - pD_)) / ddt; pB_ = out_.bass; pL_ = out_.lead; pD_ = out_.bed;
        actI_ += (act - actI_) * (1.0f - expf(-ddt / 5.0f)); actMax_ = actI_ > actMax_ * expf(-ddt / 90.0f) ? actI_ : actMax_ * expf(-ddt / 90.0f);
        const float an = actMax_ > 0.05f ? actI_ / actMax_ : 0.0f;
        { const float tgt = 0.80f * cs + 0.20f * an * cs * 1.6f + 0.35f * out_.build * cs; iS_ += (tgt - iS_) * (1.0f - expf(-ddt / (tgt > iS_ ? 0.7f : 3.0f))); }   // g150: level leads, pace only adds; a swell is followed within ~2 s (g145 lagged ~11 s and read a smooth crescendo as calming)
        if (hi_ <= lo_) { hi_ = iS_ + 0.08f; lo_ = iS_ - 0.08f; }
        const float rate = (hi_ - lo_) * ddt / 120.0f; if (iS_ >= hi_) hi_ = iS_; else hi_ -= rate; if (iS_ <= lo_) lo_ = iS_; else lo_ += rate;
        float span = hi_ - lo_; if (span < 0.18f) span = 0.18f; float x = (iS_ - lo_) / span; x = x < 0 ? 0 : (x > 1 ? 1 : x);
        x = x * x * (3.0f - 2.0f * x); { const float xl = x + 1.2f * (x - iO_) * 0.0f; (void)xl; iO_ += (x - iO_) * (1.0f - expf(-ddt / (x > iO_ ? 0.6f : 2.0f))); } out_.inten = iO_; } }
    // --- song parts ---
#ifdef HBNF_LAY_MODEL
    partStep(dt, dbAll, ps_[1] * 12.0f, ps_[0] * 12.0f, ps_[3] * 12.0f, ps_[2] * 0.36f, sK, sS, sH, sL);
#else
    partStep(dt, dbAll, dbBass - dbAll, dbLead - dbAll, 10.0f * log10f(pUp + eps) - dbAll, harmRatio, sK, sS, sH, sL);
#endif
    return out_;
  }
  const LayerOut& out() const { return out_; }

  uint32_t seq, downMs, extMs; uint8_t nb, ns;
  float* dump_;   // host tools: 600 model features per frame   // firmware bookkeeping kept on the heap
  // part identity storage (the firmware stores a look per part)
  uint8_t partCount() const { return partN_; }

 private:
  static float med(float* a, int n) {   // tiny insertion sort median (n <= 5)
    for (int i = 1; i < n; i++) { float v = a[i]; int j = i - 1; while (j >= 0 && a[j] > v) { a[j + 1] = a[j]; j--; } a[j + 1] = v; }
    return n ? a[n / 2] : 0.0f;
  }
  static void env(float& e, float s, float dt, float tau) { e *= expf(-dt / tau); if (s > e) e = s; }

  // Song-part tracker (v2). Every 0.5 s a feature vector (melody, bass, harmony, drums presence; loudness; onset rates)
  // feeds a fast (1.5 s) and a slow (8 s) average. A part change is a local peak of |fast - slow| above an adaptive
  // threshold (min gap MIN_GAP). Identity is decided 1.5 s later from the new material: a remembered part of this song
  // (distance < MATCH_T) or a new one.
  static constexpr int PF = 8;
  void forgetSong() { novN_ = 0; novM_ = 0; novD_ = 0; partN_ = 0; curPart_ = 0; sinceB_ = 0; songT_ = 0; decideIn_ = -1; nPrev_ = nPrev2_ = 0; fInit_ = false; memset(acc_, 0, sizeof(acc_)); accN_ = 0; accT_ = 0; }
  void partStep(float dt, float dbAll, float rB, float rL, float rU, float harm, float k, float sn, float h, float l) {
    acc_[0] += dbAll - loud_; acc_[1] += rB; acc_[2] += rL; acc_[3] += rU; acc_[4] += harm;
    acc_[5] += k > 0.3f ? 1.0f : 0.0f; acc_[6] += (sn > 0.3f ? 1.0f : 0.0f) + (h > 0.3f ? 0.5f : 0.0f); acc_[7] += l > 0.3f ? 1.0f : 0.0f;
    accN_++; accT_ += dt;
    if (accT_ < 0.5f) return;
    const float SC[PF] = {4.0f, 3.0f, 3.0f, 3.0f, 0.12f, 2.0f, 2.5f, 2.0f};
    float f[PF]; const float inv = 1.0f / (float)accN_;
    for (int i = 0; i < 5; i++) f[i] = acc_[i] * inv / SC[i];
    for (int i = 5; i < PF; i++) f[i] = (acc_[i] / accT_) / SC[i];
    const float step = accT_; memset(acc_, 0, sizeof(acc_)); accN_ = 0; accT_ = 0;
    if (quietS_ > 0.2f) return;
    songT_ += step; sinceB_ += step;
    if (!fInit_) { memcpy(fF_, f, sizeof(f)); memcpy(fS_, f, sizeof(f)); fInit_ = true; }
    const float af = 1.0f - expf(-step / 1.5f), as = 1.0f - expf(-step / 8.0f);
    for (int i = 0; i < PF; i++) { fF_[i] += (f[i] - fF_[i]) * af; fS_[i] += (f[i] - fS_[i]) * as; }
    if (partN_ == 0) { partN_ = 1; curPart_ = 0; memcpy(cen_[0], fF_, sizeof(fF_)); cnt_[0] = 1; }
    // running centroid of the current part once settled
    if (sinceB_ > 3.0f && decideIn_ < 0) { if (cnt_[curPart_] < 40) cnt_[curPart_]++; const float a = 1.0f / cnt_[curPart_]; for (int i = 0; i < PF; i++) cen_[curPart_][i] += (fF_[i] - cen_[curPart_][i]) * a; }
    const float nov = dist(fF_, fS_); out_.novelty = nov;
    if (novN_ < 16) { novN_++; novM_ += (nov - novM_) / novN_; novD_ += (fabsf(nov - novM_) - novD_) / novN_; }
    else { novM_ += (nov - novM_) * 0.02f; novD_ += (fabsf(nov - novM_) - novD_) * 0.02f; }
    const float thr = fmaxf(NOV_T, novM_ + NOV_K * novD_);
    // local peak of novelty one step ago (nPrev_) above threshold
    if (decideIn_ < 0 && songT_ > 20.0f && sinceB_ > MIN_GAP && nPrev_ > thr && nPrev_ >= nPrev2_ && nPrev_ >= nov) { decideIn_ = 1.5f; sinceB_ = 0; }
    nPrev2_ = nPrev_; nPrev_ = nov;
    if (decideIn_ >= 0) {
      decideIn_ -= step;
      if (decideIn_ <= 0) {
        decideIn_ = -1;
        int best = -1; float bd = 1e9f; for (int p = 0; p < partN_; p++) { if (p == curPart_) continue; const float d = dist(fF_, cen_[p]); if (d < bd) { bd = d; best = p; } }
        const float dSelf = dist(fF_, cen_[curPart_]);
        if (dSelf < MATCH_T * 0.6f && (best < 0 || dSelf < bd)) { /* same part continues: no change */ }
        else if (best >= 0 && bd < MATCH_T) { curPart_ = best; out_.boundary = true; out_.knownPart = true; }
        else {
          int id; if (partN_ < 6) id = partN_++; else { id = 0; uint16_t lo = 0xffff; for (int p = 0; p < 6; p++) if (p != curPart_ && cnt_[p] < lo) { lo = cnt_[p]; id = p; } }
          memcpy(cen_[id], fF_, sizeof(fF_)); cnt_[id] = 1; curPart_ = id; out_.boundary = true; out_.knownPart = false;
        }
        out_.part = (uint8_t)curPart_; out_.partCount = partN_;
      }
    }
  }
  static float dist(const float* a, const float* b) { float d = 0; for (int i = 0; i < PF; i++) { const float v = a[i] - b[i]; d += v * v; } return sqrtf(d / PF); }
 public:
  float NOV_T = 0.12f, NOV_K = 0.5f, MATCH_T = 0.6f, MIN_GAP = 12.0f;   // tuned 2026-11-30 on 14 course tracks
 private:
  uint8_t mlpT_;
  float iO_, iS_, iL_, pB_, pL_, pD_, actI_, actMax_, hi_, lo_, bM_, bF_, eS_, eL_, moodS_, lowT_; bool brk_;
  float novM_, novD_; uint16_t novN_;

  LayerOut out_;
  float mu_[LAY_N]; bool muInit_;
  float zs_[40], sh_[40]; int16_t e1_[200], e2_[200]; float mo_[7], ps_[4]; LayRange rV_;
  uint8_t hist_[5][LAY_N]; uint8_t hp_, hn_;
  LayOnset oK_, oS_, oH_, oL_, oC_;
  LayRange rB_, rL_, rLm_, rBed_, rE_;
  float leadLag_[3]; uint8_t lp_; bool leadArm_;
  float leadF_, leadS_, bedS_, loud_, quietS_;
  float shp_[38]; int8_t snap_[3][38]; uint8_t sp_, snN_; float shT_, chordCool_;
  float acc_[PF]; uint16_t accN_; float accT_;
  float fF_[PF], fS_[PF]; bool fInit_; float nPrev_, nPrev2_, songT_, decideIn_;
  float cen_[6][PF]; uint16_t cnt_[6]; uint8_t partN_; int curPart_;
  float sinceB_;
};
// ---------------------------------------------------------------------------------------------
// Layer stage: applied to every look after the beat stage. Each musical layer gets its own job:
//   kick = punch, bass = zoom breathing and tilt with the bass line, snare = ripple from the centre,
//   hats = fine grain inside the lit pixels (never white), lead/vocal = sway and register lift plus a light band
//   that rides the voice, harmony = hue turns on chord changes and colour depth with the bed.
struct LayerLook { float amt; float vox, bass, perc, harm; };   // per-part emphasis (0..1.5)
class LayerStage {
 public:
  uint8_t tapW[3] = {0, 0, 0};
  static inline float frecip_(float a) { union { float f; uint32_t i; } v; v.f = a; v.i = 0x7EF311C2u - v.i; float r = v.f; r *= 2.0f - a * r; r *= 2.0f - a * r; return r; }   // g159: reciprocal without the software divide (a >= 1)
  __attribute__((optimize("O3"))) void apply(uint8_t* rgb, const LayerOut& L, const LayerLook& lk, float dt, uint8_t* scratch /*1536*/, uint32_t frame) {
    { const float d0 = (dt <= 0 || dt > 0.2f) ? 0.03f : dt; aS_ += (lk.amt - aS_) * (1.0f - expf(-d0 / 1.2f)); }   // g140: the whole stage fades in and out (quiet-room / mode changes never pop)
    if (aS_ <= 0.01f) { hueA_ *= 0.98f; return; }
    if (dt <= 0 || dt > 0.2f) dt = 0.03f;
    const float A = 0.75f * aS_ * (0.40f + 1.00f * L.inten) * (1.0f + 0.5f * sBuild_);
    // g128: every layer drives a slow, bounded morph of the subject (no impulses, no whole-display blasts)
    { const float a4 = 1.0f - expf(-dt / 0.45f), a6 = 1.0f - expf(-dt / 0.7f), a12 = 1.0f - expf(-dt / 1.2f);
      sBass_ += (L.bass - sBass_) * a4; sLead_ += (L.lead - sLead_) * a4; sPitch_ += (L.pitch - sPitch_) * (1.0f - expf(-dt / 0.28f));   // g151: the melody band glides with the pitch contour (still continuous, about 8 frames to settle)
      sBP_ += (L.bassPitch - sBP_) * a6;
      sBed_ += (L.bed - sBed_) * a12; sKick_ += (L.kick - sKick_) * (1.0f - expf(-dt / 0.30f)); sTex_ += (L.tex - sTex_) * a6; sBuild_ += (L.build - sBuild_) * a6; sMood_ += (L.mood - sMood_) * a12; }
    ambPh_ += dt * 0.11f;   // g150: a quiet passage keeps a slow living drift (never static), scaled down as the music itself takes over
    voxPh_ += dt * (0.12f + 0.45f * sLead_);
    sHat_ += (L.hat - sHat_) * (1.0f - expf(-dt / 0.25f));
    bassPh_ += dt * (0.2f + 0.7f * sBass_); hatPh_ += dt * (0.6f + 1.5f * sHat_ + 1.0f * sTex_); harmPh_ += dt * (0.07f + 0.3f * sBed_) ;
    if (L.chordCount != lastChord_) { lastChord_ = L.chordCount; hueT_ += 0.16f; chordT_ += 3.0f; }   // about 9 degrees per chord change, glided
    hueA_ += (hueT_ - hueA_) * (1.0f - expf(-dt / 1.6f));
    chordA_ += (chordT_ - chordA_) * (1.0f - expf(-dt / 2.5f));   // g149: a chord change turns the harmony drift, glided over seconds
    if (L.snare > snPrev_ + 0.25f) { snT_ = 0.0f; }
    snPrev_ = L.snare; snT_ += dt;
    if (L.hat > 0.3f && frame - grainF_ > 2) { grainF_ = frame; grainSeed_ = grainSeed_ * 1664525u + 1013904223u; }
    memcpy(scratch, rgb, 1536);
    // geometry
    const float vA = A * lk.vox * sLead_;
    const float amb = 0.55f * (1.0f - 0.6f * L.inten) * (aS_ > 1.0f ? 1.0f : aS_);
    const float sway = 1.6f * vA, lift = (sPitch_ - 0.5f) * 2.2f * vA;
    const float bwA = 1.6f * A * lk.bass * sBass_, hwA = 0.30f * A * lk.perc * (0.4f * sTex_ + 0.6f * sHat_), mwA = 1.4f * A * lk.harm * sBed_;   // g129: motion layers: bass = slow vertical swell wave, hats = fine shimmer, harmony = diagonal drift
    const float bA = A * lk.bass;
    const float zoom = 1.0f - 0.014f * amb * sinf(ambPh_ * 0.6f) - 0.030f * bA * sBass_ - 0.015f * A * sBuild_ - 0.040f * aS_ * (L.inten - 0.5f);   // g148: swells draw in, mellow parts ease out (inten is already a 6 s average)
    const float rot = (sBP_ - 0.45f) * 0.05f * bA * sBass_;
    const float cr = cosf(rot), sr = sinf(rot);
    const float rA = 0.0f * A * lk.perc * 0.22f * expf(-snT_ * 3.0f) * (snT_ < 1.2f ? 1.0f : 0.0f);
    // colour: hue rotation (YIQ), saturation from the bed
    const float hA = A * lk.harm;
    const float ang = (hueA_ + 0.9f * (L.inten - 0.5f)) * hA;   // g142: the song's intensity tints the whole palette (mood you can see)
    const float ch = cosf(ang), shh = sinf(ang);
    const float sat = (1.0f + hA * (0.18f * sBed_ - 0.05f) + 0.10f * A * sBuild_) * (0.94f + 0.12f * sMood_) * (0.88f + 0.24f * L.inten);
    float M[9]; hueMatrix(M, ch, shh, sat);
    const float punch = 1.0f + 0.015f * A * lk.perc * sKick_;
    const float band = 0.12f * vA, bandY = (1.0f - sPitch_) * 15.0f;
    const float grainA = 0.05f * A * lk.perc * sTex_ * (0.5f + 0.5f * L.hat);
    uint32_t g = grainSeed_;
    // g122f: integer inner loop (fixed-point bilinear sample and colour matrix); geometry advances linearly along each row
    int32_t Mi[9]; for (int i = 0; i < 9; i++) Mi[i] = (int32_t)lrintf(M[i] * 1024.0f);
    const bool rip = rA > 0.06f; const bool gr8 = grainA > 0.004f; const int32_t grQ = (int32_t)(grainA * 256.0f);
    const float ax = cr * zoom, ay = sr * zoom;
    float tRM[16], tSy[16], tCy[16], tCB[32], tCM[32], tSx[32], tCx[32];
    for (int y = 0; y < 16; y++) { tRM[y] = sinf((float)y * 0.30f + harmPh_); tSy[y] = sinf((float)y * 0.85f); tCy[y] = cosf((float)y * 0.85f); }
    for (int x = 0; x < 32; x++) { tCB[x] = sinf((float)x * 0.28f + bassPh_); tCM[x] = sinf((float)x * 0.22f - harmPh_ * 0.8f); tSx[x] = sinf((float)x * 1.25f + hatPh_); tCx[x] = cosf((float)x * 1.25f + hatPh_); }
    for (int y = 0; y < 16; y++) {
      const float yy = (float)y - 7.5f;
      const float dxS = sway * sinf(voxPh_ + yy * 0.42f) + amb * sinf(ambPh_ + yy * 0.30f);
      const float bandG = band * expf(-(y - bandY) * (y - bandY) * 0.22f);
      const int32_t kRow = (int32_t)(punch * (1.0f + bandG) * (1.0f + 0.30f * (aS_ > 1.0f ? 1.0f : aS_) * (L.inten - 0.5f)) * 256.0f);
      float sx = (-15.5f * cr - yy * sr) * zoom + dxS + 15.5f, sy = (-15.5f * sr + yy * cr) * zoom - lift + 7.5f;
      uint8_t* o = rgb + y * 96;
      for (int x = 0; x < 32; x++, sx += ax, sy += ay, o += 3) {
        float px = sx, py = sy;
        px += mwA * 0.7f * tRM[y] + hwA * (tSx[x] * tCy[y] + tCx[x] * tSy[y]); py += bwA * tCB[x] + mwA * 0.5f * tCM[x];   // g131: separable sin tables (no per-pixel sinf)
        if (rip) { const float xx = (float)x - 15.5f; const float r = sqrtf(xx * xx + yy * yy * 4.0f) + 0.001f; const float w = rA * sinf(r * 1.1f - snT_ * 14.0f); px += xx / r * w; py += yy / r * w * 0.6f; }
        int32_t qx = (int32_t)(px * 256.0f), qy = (int32_t)(py * 256.0f);
        if (qx < 0) qx = -qx; if (qx > 31 * 256) qx = 62 * 256 - qx; if (qy < 0) qy = -qy; if (qy > 15 * 256) qy = 30 * 256 - qy; if (qx < 0) qx = 0; else if (qx > 31 * 256) qx = 31 * 256; if (qy < 0) qy = 0; else if (qy > 15 * 256) qy = 15 * 256;
        const int x0 = qx >> 8, y0 = qy >> 8, fx = qx & 255, fy = qy & 255; const int x1 = x0 < 31 ? x0 + 1 : 31, y1 = y0 < 15 ? y0 + 1 : 15;
        const uint8_t *pA_ = scratch + (y0 * 32 + x0) * 3, *pB_ = scratch + (y0 * 32 + x1) * 3, *pD_ = scratch + (y1 * 32 + x0) * 3, *pE_ = scratch + (y1 * 32 + x1) * 3;
        int32_t c[3]; for (int j = 0; j < 3; j++) { const int32_t t = pA_[j] * (256 - fx) + pB_[j] * fx, u = pD_[j] * (256 - fx) + pE_[j] * fx; c[j] = (t * (256 - fy) + u * fy) >> 16; }
        int32_t k = kRow; if (gr8) { g = g * 1103515245u + 12345u; k = (k * (256 + ((grQ * ((int32_t)((g >> 16) & 255u) - 128)) >> 7))) >> 8; }
        for (int j = 0; j < 3; j++) { int32_t v = ((Mi[j * 3] * c[0] + Mi[j * 3 + 1] * c[1] + Mi[j * 3 + 2] * c[2]) >> 10) * k >> 8; o[j] = (uint8_t)(v < 0 ? 0 : (v > 255 ? 255 : v)); }
      }
    }
    tapW[0] = rgb[48]; tapW[1] = rgb[816]; tapW[2] = rgb[1488];
    // g148: layers shape ASPECTS of the animation itself: slow multiplicative light and tint on what the look already draws (no added objects, no events)
    //   bass = a low tide of cool depth, lead = a warm soft band at the melody's pitch height, harmony = slow violet drift; drums stay in grain and shimmer; section intensity = brightness and zoom
    { const float vamp = 1.35f * A * lk.vox * sLead_, bamp = 1.20f * A * lk.bass * sBass_, wamp = 0.80f * A * lk.harm * sBed_;
      const float tide = 15.5f - 11.0f * sBass_, vyc = 1.0f + (1.0f - sPitch_) * 13.0f;
      float wedge[64]; for (int k = 0; k < 64; k++) { const float u = fmodf((float)k * 0.5f - harmPh_ * 5.0f + 400.0f, 40.0f) * 0.15708f - chordA_ * 0.9f; const float c = 0.5f + 0.5f * sinf(u); wedge[k] = c * c; }
      const float kw = 0.62f - 0.22f * sLead_, vig = 0.30f * (aS_ > 1.0f ? 1.0f : aS_) * (1.0f - L.inten);   // g149: a stronger voice draws a tighter band; mellow parts darken the edges, intense parts open the whole frame
      float vRow[32], rx2[32]; for (int x = 0; x < 32; x++) { vRow[x] = vamp > 0.01f ? vyc + 2.2f * sinf((float)x * 0.22f + voxPh_) : 0.0f; const float r_ = ((float)x - 15.5f) * 0.0625f; rx2[x] = r_ * r_; }   // g159: per-column terms computed once per frame
      const float bsw = 1.1f * sinf(bassPh_), vgk = vig * 1.6f;
      for (int y = 0; y < 16; y++) { const float ry = ((float)y - 7.5f) * 0.125f, ry4 = ry * ry * 4.0f; float tt = ((float)y - tide - bsw) * 0.25f; tt = tt < 0 ? 0 : (tt > 1 ? 1 : tt); const float gb = bamp * tt * tt * (3.0f - 2.0f * tt);
       for (int x = 0; x < 32; x++) {
        float gv = 0, gw = 0;
        if (vamp > 0.01f) { const float d = ((float)y - vRow[x]) * kw, d2 = d * d; gv = vamp * frecip_(1.0f + d2 * d2); }
        if (wamp > 0.01f) gw = wamp * wedge[x + 2 * y > 63 ? 63 : x + 2 * y];
        uint8_t* o = rgb + (y * 32 + x) * 3;
        const float vg = 1.0f - vgk * (rx2[x] + ry4);
        float g0 = (1.0f + 0.90f * gv - 0.10f * gb - 0.15f * gb * (1.0f - sBP_) + 0.55f * gw) * vg; float g1 = (1.0f + 0.55f * gv + 0.18f * gb + 0.25f * gb * sBP_ + 0.10f * gw) * vg; float g2 = (1.0f + 0.15f * gv + 0.75f * gb + 0.75f * gw) * vg;   // low bass notes sink deep blue, higher ones lift toward teal
        if (g0 > 1.7f) g0 = 1.7f; if (g1 > 1.7f) g1 = 1.7f; if (g2 > 1.7f) g2 = 1.7f;
        int32_t v0 = (int32_t)(o[0] * g0), v1 = (int32_t)(o[1] * g1), v2 = (int32_t)(o[2] * g2);
        o[0] = (uint8_t)(v0 > 255 ? 255 : v0); o[1] = (uint8_t)(v1 > 255 ? 255 : v1); o[2] = (uint8_t)(v2 > 255 ? 255 : v2);
       }
      }
    }
  }
 private:
  static void sample(const uint8_t* s, float x, float y, float* c) {
    x = x < 0 ? 0 : (x > 31 ? 31 : x); y = y < 0 ? 0 : (y > 15 ? 15 : y);
    const int x0 = (int)x, y0 = (int)y; const int x1 = x0 < 31 ? x0 + 1 : 31, y1 = y0 < 15 ? y0 + 1 : 15;
    const float fx = x - x0, fy = y - y0;
    const uint8_t *a = s + (y0 * 32 + x0) * 3, *b = s + (y0 * 32 + x1) * 3, *d = s + (y1 * 32 + x0) * 3, *e = s + (y1 * 32 + x1) * 3;
    for (int j = 0; j < 3; j++) c[j] = (a[j] * (1 - fx) + b[j] * fx) * (1 - fy) + (d[j] * (1 - fx) + e[j] * fx) * fy;
  }
  static void hueMatrix(float* M, float c, float s, float sat) {
    // RGB -> YIQ, rotate IQ by the hue angle and scale by saturation, -> RGB
    const float Y[9] = {0.299f, 0.587f, 0.114f, 0.596f, -0.274f, -0.322f, 0.211f, -0.523f, 0.312f};
    const float I[9] = {1.0f, 0.956f, 0.621f, 1.0f, -0.272f, -0.647f, 1.0f, -1.106f, 1.703f};
    const float R[9] = {1, 0, 0, 0, c * sat, -s * sat, 0, s * sat, c * sat};
    float T[9];
    for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { float v = 0; for (int k = 0; k < 3; k++) v += R[i * 3 + k] * Y[k * 3 + j]; T[i * 3 + j] = v; }
    for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { float v = 0; for (int k = 0; k < 3; k++) v += I[i * 3 + k] * T[k * 3 + j]; M[i * 3 + j] = v; }
  }
  struct Mote { float x, y, vy, age, life, sz, r, g, b; }; Mote mo_[10] = {}; float hPit_[32] = {}, hLev_[32] = {}; int hp_ = 0; float histT_ = 0, mt_ = 1, kPrev_ = 0, sPrev_ = 0, hPrev_ = 0; uint32_t moSeed_ = 12345u;
  float chordT_ = 0, chordA_ = 0, ambPh_ = 0; float aS_ = 0, voxPh_ = 0, voxKick_ = 0, voxDir_ = 1.0f, hueT_ = 0, hueA_ = 0, snT_ = 9, snPrev_ = 0, lastDrop_ = 0, sHat_ = 0, bassPh_ = 0, hatPh_ = 0, harmPh_ = 0, sBass_ = 0, sLead_ = 0, sPitch_ = 0.5f, sBP_ = 0.45f, sBed_ = 0, sKick_ = 0, sTex_ = 0, sBuild_ = 0, sMood_ = 0.5f;
  uint16_t lastLead_ = 0, lastChord_ = 0; uint32_t grainF_ = 0, grainSeed_ = 12345u;
};

}  // namespace hbnf
