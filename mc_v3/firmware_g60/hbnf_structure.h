// HBNF structure layer (g60): beat tracker, beat-locked post stage, music reader for Auto.
// Standalone (math.h/stdint.h only) so it can be unit-tested on a host.
#pragma once
#include <math.h>
#include <stdint.h>
#include <string.h>

namespace hbnf {

struct BeatIn { float bass, mid, treble, energy; bool silent; float dt; uint32_t nowMs; };

class BeatTracker {
 public:
  float bpm=0.0f, conf=0.0f, phase=1.5f, env=0.0f, dEnv=0.0f;
  uint32_t beatCount=0; bool beatNow=false, downbeatNow=false, phraseNow=false;
  uint8_t barPos=0; uint32_t lastPhraseMs=0; uint32_t lastBeatMs=0;

  void update(const BeatIn& in) {
    beatNow=downbeatNow=phraseNow=false;
    const float dt=in.dt<0.001f?0.001f:(in.dt>0.1f?0.1f:in.dt);
    const uint32_t now=in.nowMs;
    if(in.silent){ conf*=expf(-dt/1.5f); env*=expf(-dt/0.12f); dEnv*=expf(-dt/0.12f); phase=1.5f; return; }
    float o=in.bass; { const float m=in.mid*0.7f; if(m>o)o=m; const float t=in.treble*0.5f; if(t>o)o=t; }
    avg_+=(o-avg_)*(1.0f-expf(-dt/1.5f));
    const float thr=fmaxf(0.32f, avg_*1.5f);
    bool onset=false;
    if(armed_ && o>thr && o>=prevO_ && (now-lastOnsetMs_)>=230u){ onset=true; armed_=false; }
    if(!armed_ && o<thr*0.55f) armed_=true;
    prevO_=o;
    const float period=periodMs_;
    if(onset){
      const uint32_t iv=now-lastOnsetMs_; const bool had=lastOnsetMs_!=0u; lastOnsetMs_=now;
      float pk=in.bass>in.mid?in.bass:in.mid; if(pk>1.0f)pk=1.0f;
      if(had && iv>=270u && iv<=1100u){
        float f=(float)iv; if(f<330.0f)f*=2.0f;   // fold very fast hits to the pulse
        ivs_[ivPos_]=f; ivPos_=(ivPos_+1u)&7u; if(ivN_<8u)ivN_++;
        if(ivN_>=4u) estimate_();
      }
      bool isBeat=true;
      if(conf>0.45f && period>0.0f && lastBeatMs){
        const float pred=(float)(lastBeatMs)+period; const float err=fabsf((float)now-pred);
        if(err<=period*0.28f){ lastBeatMs=(uint32_t)(pred+((float)now-pred)*0.6f); }
        else isBeat=false;   // off-beat hit: ignored for the clock
      } else lastBeatMs=now;
      if(isBeat){ fire_(now,pk); }
    } else if(conf>0.45f && period>0.0f && lastBeatMs){
      const float pred=(float)lastBeatMs+period;
      if((float)now>pred+period*0.30f){ lastBeatMs=(uint32_t)pred; conf*=0.96f; fire_(now,0.5f); }
    }
    if(lastOnsetMs_ && (now-lastOnsetMs_)>2600u) conf*=expf(-dt/2.0f);
    // envelope
    const float per=(period>0.0f?period:520.0f)*0.001f;
    float tau=per*0.30f; if(tau<0.07f)tau=0.07f; if(tau>0.20f)tau=0.20f;
    env*=expf(-dt/tau); dEnv*=expf(-dt/(tau*0.7f));
    phase=lastBeatMs?((float)(now-lastBeatMs)/(per*1000.0f)):1.5f; if(phase>1.5f)phase=1.5f; if(phase<0.0f)phase=0.0f;
  }

 private:
  float avg_=0.0f, prevO_=0.0f, ivs_[8]={0}, periodMs_=0.0f; uint8_t ivPos_=0, ivN_=0; bool armed_=true;
  uint32_t lastOnsetMs_=0; float slot_[4]={0,0,0,0}; uint8_t dbSlot_=0; uint32_t bars_=0;

  void estimate_() {
    float s[8]; for(uint8_t i=0;i<ivN_;i++)s[i]=ivs_[i];
    for(uint8_t i=1;i<ivN_;i++){ float v=s[i]; int j=i-1; while(j>=0&&s[j]>v){s[j+1]=s[j];j--;} s[j+1]=v; }
    const float med=s[ivN_/2]; uint8_t ok=0;
    for(uint8_t i=0;i<ivN_;i++) if(fabsf(ivs_[i]-med)<=med*0.14f) ok++;
    const float reg=(float)ok/(float)ivN_;
    periodMs_=periodMs_>0.0f?periodMs_+(med-periodMs_)*0.35f:med;
    bpm=60000.0f/periodMs_;
    conf+=(reg-conf)*0.25f; if(conf>1.0f)conf=1.0f;
  }
  void fire_(uint32_t now,float strength) {
    beatNow=true; beatCount++; env=1.0f; dEnv=1.0f; barPos=(uint8_t)(beatCount&3u);
    slot_[barPos]+=(strength-slot_[barPos])*0.3f;
    if(barPos==0u){ bars_++; if((bars_&3u)==0u){ uint8_t b=0; for(uint8_t i=1;i<4;i++) if(slot_[i]>slot_[b])b=i; dbSlot_=b; } }
    if(barPos==dbSlot_) downbeatNow=true;
    if((beatCount&7u)==0u){ phraseNow=true; lastPhraseMs=now; }
    lastBeatMs=now;
  }
};

inline BeatTracker& beat(){ static BeatTracker b; return b; }

// ---- Post stage: one legible, beat-locked move per vibe, applied to every animation.
struct StageIn { uint8_t vibe; float depth; float treble; float dt; uint32_t frame; };

class BeatStage {
 public:
  void apply(uint8_t* rgb,const BeatTracker& b,const StageIn& in){
    if(!ready_)init_();
    const float depth=in.depth; // 0..1.4, already includes confidence and silence scaling
    // sparkle bed decays every frame
    for(uint16_t i=0;i<512;i++) sp_[i]=(uint8_t)((sp_[i]*200u)>>8);
    if(depth<=0.02f){ prevPerm_=perm_; return; }
    const uint8_t v=in.vibe<5?in.vibe:1;
    static const float pulseD[5]={0.10f,0.30f,0.44f,0.26f,0.14f};
    static const float ringA[5]={0.16f,0.55f,0.85f,0.55f,0.30f};
    static const float sweepA[5]={0.0f,0.50f,0.0f,0.0f,0.0f};
    const float e=b.env, de=b.dEnv;
    const float g=1.0f-pulseD[v]*depth*(1.0f-e);          // dip between beats, full on the beat
    // downbeat events
    if(b.downbeatNow){ dbEnv_=1.0f; if(v==3){ prevPerm_=perm_; perm_=(uint8_t)((perm_+1u)%3u); permT_=0.0f; } }
    dbEnv_*=expf(-in.dt/0.22f); if(permT_<1.0f){ permT_+=in.dt/0.50f; if(permT_>1.0f)permT_=1.0f; }
    if(b.beatNow){ sweepDir_=-sweepDir_; }
    // treble sparkle
    if(in.treble>0.55f && (v==3||v==4||v==1)){
      const uint8_t n=(uint8_t)(2+(uint8_t)(in.treble*5.0f*depth)); uint32_t h=in.frame*2654435761u+0x9E3779B9u;
      for(uint8_t k=0;k<n;k++){ h^=h<<13; h^=h>>17; h^=h<<5; sp_[h%512u]=255; }
    }
    const float ra=ringA[v]*depth, sa=sweepA[v]*depth;
    const float R=b.phase*21.0f, Rw=2.3f;
    const float swp=sweepDir_>0?(b.phase*38.0f-3.0f):(35.0f-b.phase*38.0f);
    const bool doRing=ra>0.01f && b.phase<1.0f;
    const bool doSweep=sa>0.01f && b.phase<0.95f;
    const float ringAmp=ra*(1.0f-b.phase)*(0.45f+0.55f*(b.downbeatNow||dbEnv_>0.3f?1.0f:0.0f))*(1.0f+0.7f*dbEnv_);
    for(uint16_t i=0;i<512;i++){
      float r=rgb[i*3],gg=rgb[i*3+1],bl=rgb[i*3+2];
      if(v==3 && permT_<1.0f+0.0f && (perm_||prevPerm_)){ // eased palette-channel rotation on each bar
        float a0=r,a1=gg,a2=bl; float pr,pg,pb,cr,cg,cb; rot_(a0,a1,a2,prevPerm_,pr,pg,pb); rot_(a0,a1,a2,perm_,cr,cg,cb);
        r=pr+(cr-pr)*permT_; gg=pg+(cg-pg)*permT_; bl=pb+(cb-pb)*permT_;
      } else if(v==3 && perm_){ float cr,cg,cb; rot_(r,gg,bl,perm_,cr,cg,cb); r=cr;gg=cg;bl=cb; }
      float gain=g;
      const float d=dist_[i]*0.25f;
      if(doRing){ const float x=(d-R)/Rw; if(x>-2.2f&&x<2.2f){ const float f=expf(-x*x); gain+=ringAmp*f*1.1f; const float add=ringAmp*f*60.0f; r+=add; gg+=add; bl+=add; } }
      if(doSweep){ const float x=((float)(i&31u)-swp)/2.6f; if(x>-2.5f&&x<2.5f){ const float f=expf(-x*x); gain+=sa*f*0.9f*(1.0f-b.phase*0.6f); } }
      if(v==4){ const float c=1.0f-d*(1.0f/19.0f); if(c>0.0f) gain+=0.55f*depth*de*c*c; }
      if(v==2 && dbEnv_>0.05f){ gain+=0.28f*depth*dbEnv_; }
      r*=gain; gg*=gain; bl*=gain;
      const uint8_t s=sp_[i]; if(s){ const float k=s*(1.0f/255.0f)*0.75f; r+=(255.0f-r)*k; gg+=(255.0f-gg)*k; bl+=(255.0f-bl)*k; }
      rgb[i*3]=r>255.0f?255:(r<0?0:(uint8_t)(r+0.5f)); rgb[i*3+1]=gg>255.0f?255:(gg<0?0:(uint8_t)(gg+0.5f)); rgb[i*3+2]=bl>255.0f?255:(bl<0?0:(uint8_t)(bl+0.5f));
    }
  }
 private:
  bool ready_=false; uint8_t dist_[512]; uint8_t sp_[512]; uint8_t perm_=0, prevPerm_=0; float permT_=1.0f, dbEnv_=0.0f; int8_t sweepDir_=1;
  void init_(){ for(uint16_t y=0;y<16;y++)for(uint16_t x=0;x<32;x++){ const float dx=(float)x-15.5f, dy=((float)y-7.5f)*1.0f; float d=sqrtf(dx*dx+dy*dy)*4.0f; dist_[y*32+x]=(uint8_t)(d>255?255:d); } memset(sp_,0,sizeof sp_); ready_=true; }
  static void rot_(float r,float g,float b,uint8_t p,float& o0,float& o1,float& o2){ if(p==1){o0=g;o1=b;o2=r;} else if(p==2){o0=b;o1=r;o2=g;} else {o0=r;o1=g;o2=b;} }
};

// ---- Music reader for Auto: reads tempo, weight, brightness, motion and section changes over ~10 s and picks a vibe.
struct MusicIn { float energy, bass, bright, flux, hiDetail, slow, silence; };

class MusicReader {
 public:
  void reset(uint32_t now){ cur_=0; lastSwitch_=now; chall_=255; challMs_=0; holdLow_=0; }
  uint8_t current() const { return cur_; }
  float score(uint8_t i) const { return sc_[i]; }
  uint8_t update(const MusicIn& m,const BeatTracker& b,uint32_t now,float dt){
    const float a10=1.0f-expf(-dt/10.0f), a2=1.0f-expf(-dt/2.0f);
    E_+=(m.energy-E_)*a10; E2_+=(m.energy-E2_)*a2; Bd_+=(m.bass-Bd_)*a10; Br_+=(m.bright-Br_)*a10;
    Fx_+=(m.flux-Fx_)*a10; Hd_+=(m.hiDetail-Hd_)*a10; Sl_+=(m.slow-Sl_)*a10; Cf_+=(b.conf-Cf_)*a10;
    if(b.bpm>40.0f && b.conf>0.4f) Bpm_+=(b.bpm-Bpm_)*(1.0f-expf(-dt/6.0f)); else if(Bpm_<=0.0f) Bpm_=100.0f;
    if(m.silence>0.85f) silenceMs_+= (uint32_t)(dt*1000.0f); else silenceMs_=0;
    const float slowT=tri_(Bpm_,40.0f,70.0f,100.0f), midT=tri_(Bpm_,92.0f,112.0f,132.0f), fastT=ramp_(Bpm_,120.0f,150.0f);
    const float eMid=1.0f-fminf(1.0f,fabsf(E_-0.45f)*2.2f);
    float eLow=1.0f-fabsf(E_-0.30f)*2.5f; if(eLow<0.0f)eLow=0.0f;
    sc_[0]=0.40f*(1.0f-E_)+0.22f*(1.0f-Fx_)+0.28f*slowT+0.10f*(1.0f-Bd_);
    sc_[1]=0.34f*Cf_+0.30f*midT+0.22f*eMid+0.14f*(1.0f-fabsf(Bd_-0.5f)*2.0f);
    sc_[2]=0.42f*Bd_+0.30f*E_+0.14f*Cf_+0.14f*(1.0f-Br_);
    sc_[3]=0.28f*Fx_+0.24f*Br_+0.22f*Hd_+0.18f*fastT+0.08f*E_;
    sc_[4]=0.26f*(1.0f-Cf_)+0.24f*(1.0f-Fx_)+0.24f*(1.0f-Bd_)+0.16f*eLow+0.10f*Sl_;
    const uint32_t held=now-lastSwitch_;
    if(silenceMs_>5000u){ if(cur_!=4 && held>4000u){ cur_=4; lastSwitch_=now; chall_=255; } return cur_; }
    uint8_t best=0; for(uint8_t i=1;i<5;i++) if(sc_[i]>sc_[best])best=i;
    // a drop (short-term energy far above the long average) can switch early, but only toward a driving vibe
    const bool drop=(E2_-E_)>0.22f && held>9000u && (best==2||best==3||best==1);
    if(best!=cur_ && sc_[best]>=sc_[cur_]+0.07f){ if(chall_!=best){chall_=best;challMs_=0;} else challMs_+=(uint32_t)(dt*1000.0f); }
    else { chall_=255; challMs_=0; }
    if(chall_!=255 && ((held>22000u && challMs_>5000u) || (drop && challMs_>1200u))){ cur_=chall_; lastSwitch_=now; chall_=255; challMs_=0; }
    return cur_;
  }
 private:
  uint8_t cur_=0, chall_=255; uint32_t lastSwitch_=0, challMs_=0, silenceMs_=0; uint8_t holdLow_=0;
  float E_=0.3f,E2_=0.3f,Bd_=0.3f,Br_=0.4f,Fx_=0.3f,Hd_=0.3f,Sl_=0.3f,Cf_=0.0f,Bpm_=100.0f,sc_[5]={0,0,0,0,0};
  static float tri_(float x,float a,float b,float c){ if(x<=a||x>=c)return 0.0f; return x<b?(x-a)/(b-a):(c-x)/(c-b); }
  static float ramp_(float x,float a,float b){ if(x<=a)return 0.0f; if(x>=b)return 1.0f; return (x-a)/(b-a); }
};

} // namespace hbnf
