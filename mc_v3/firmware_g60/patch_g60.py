import sys
p=sys.argv[1]; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,("missing",a[:60])
    s=s.replace(a,b,n)
rep('#include "hbnf_gen_director.h"\n','#include "hbnf_gen_director.h"\n#include "hbnf_structure.h"\n')
rep('static volatile bool hbnfRerollRequested=false;','static volatile bool hbnfRerollRequested=false;\nstatic volatile bool hbnfQuickNext=false;')
# AutoVibe2 wrapper + phrase helper before the runtime class
rep('class FoundationRuntime {','''class AutoVibe2 {
 public:
  void reset(uint32_t now=0){ mr_.reset(now); last_=now; }
  Vibe update(const AudioFeatures& f,uint32_t now){
    float dt=last_?(float)(uint32_t)(now-last_)*0.001f:0.03f; last_=now; if(dt>0.2f)dt=0.2f; if(dt<0.001f)dt=0.001f;
    hbnf::MusicIn m{f.energyMedium/255.0f,f.lowPressure/255.0f,f.spectralBrightness/255.0f,f.spectralChange/255.0f,f.highDetail/255.0f,f.energySlow/255.0f,f.silenceConfidence/255.0f};
    return (Vibe)mr_.update(m,hbnf::beat(),now,dt);
  }
  Vibe current() const { return (Vibe)mr_.current(); }
 private:
  hbnf::MusicReader mr_{}; uint32_t last_=0;
};
static bool hbnfPhraseOk(uint32_t now,uint32_t due){
  const hbnf::BeatTracker& b=hbnf::beat();
  if(b.conf<0.5f||b.bpm<60.0f)return true;
  if((uint32_t)(now-due)>6000u)return true;
  return b.lastPhraseMs!=0u&&(uint32_t)(now-b.lastPhraseMs)<120u;
}
class FoundationRuntime {''')
rep('AutoVibeSelector autoVibe_{};','AutoVibe2 autoVibe_{};')
rep('    if ((int32_t)(now-nextVariantAt_) >= 0) chooseVariant(now);\n#endif','    if ((int32_t)(now-nextVariantAt_) >= 0 && hbnfPhraseOk(now,nextVariantAt_)) chooseVariant(now);\n#endif')
rep('    nextVariantAt_=now+(uint32_t)v.dwellSeconds*1000u;\n    hasSelectedVariant_=true;','    if(hbnfQuickNext){transitionDurationMs_=1100;hbnfQuickNext=false;}\n    nextVariantAt_=now+(uint32_t)v.dwellSeconds*1000u;\n    hasSelectedVariant_=true;')
# beat update inside render, after LensFeat li
rep('      { // music character (slow EMA','      stageDt_=dt; { hbnf::BeatIn bi{au.bassPulse/255.0f,au.midPulse/255.0f,au.treblePulse/255.0f,au.energy/255.0f,af.silenceConfidence>200,dt,nowMs}; hbnf::beat().update(bi); }\n      { // music character (slow EMA')
rep('lens_.apply(lensIn_,lensOut_); hbnfAutoExpose(lensOut_);','''lens_.apply(lensIn_,lensOut_); hbnfAutoExpose(lensOut_);
      { const hbnf::BeatTracker& bt=hbnf::beat(); const AudioFeatures& af2=runtime.audioFeaturesNow();
        float resp=frame_->controls.audioResponse/50.0f; if(resp<0.3f)resp=0.3f; if(resp>1.5f)resp=1.5f;
        const float depth=(0.35f+0.65f*bt.conf)*resp*(1.0f-af2.silenceConfidence/255.0f);
        hbnf::StageIn si{(uint8_t)(frame_->vibe<5?frame_->vibe:1),depth,frame_->audio.treblePulse/255.0f,stageDt_,frame_->frame};
        stage_.apply(reinterpret_cast<uint8_t*>(lensOut_),bt,si); }''')
rep('  hbnf::GenDirector gen_{}; uint8_t genVibe_=1;','  hbnf::GenDirector gen_{}; uint8_t genVibe_=1; hbnf::BeatStage stage_{}; float stageDt_=0.03f;')
# next command
rep('    Scene previous=c.scene;','    if(h.containsKey("next")){hbnfQuickNext=true;hbnfRerollRequested=true;renderChanged=true;}\n    Scene previous=c.scene;')
# telemetry
rep('    h["vibe"]=(uint8_t)c.vibe;','    h["vibe"]=(uint8_t)c.vibe;h["fw"]="g60";h["bpm"]=(int)(hbnf::beat().bpm+0.5f);h["beatConf"]=(int)(hbnf::beat().conf*100.0f);')
# seed slow kernels
rep('    runtime.initialize(seed,millis());','    hbnfKernelEmaQ4[1]=hbnfKernelEmaQ4[27]=(uint16_t)(58u*16u);hbnfPacingRebuildMask();\n    runtime.initialize(seed,millis());')
open(p,'w').write(s)
print("patched")
# --- g60b: single-line text sat about one row high; centre it one row lower
s=open(p).read()
a='    hbnfLiveDrawLine(font,l1,(16-h)/2,maskColor);'
assert a in s
s=s.replace(a,'    hbnfLiveDrawLine(font,l1,(16-h)/2+1,maskColor);')
open(p,'w').write(s); print("g60b text offset")
# --- g61: games HUD below the 8-row Breakout wall; fw label
s=open(p).read()
s=s.replace('case 3: hbnf::drawNum(f,1,7,s1,1,W,true); break;','case 3: hbnf::drawNum(f,1,10,s1,1,W,true); break;')
s=s.replace('case 8: hbnf::drawNum(f,1,7,s1,1,B,true); hbnf::drawNum(f,31-hbnf::numWidth(s2,1),7,s2,1,O,true); break;','case 8: hbnf::drawNum(f,1,10,s1,1,B,true); hbnf::drawNum(f,31-hbnf::numWidth(s2,1),10,s2,1,O,true); break;')
s=s.replace('h["fw"]="g60"','h["fw"]="g61"')
open(p,'w').write(s); print("g61")
