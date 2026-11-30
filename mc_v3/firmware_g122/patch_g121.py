#!/usr/bin/env python3
# g121: layered listening + song parts + layer stage. Idempotent-ish: refuses if already applied.
import sys, os, shutil
root = sys.argv[1]
AR = os.path.join(root, 'usermods/audioreactive/audio_reactive.cpp')
UM = os.path.join(root, 'usermods/hbnf_foundation_v1/usermod_hbnf_foundation_v1.cpp')

def rep(s, a, b, n=1):
    c = s.count(a)
    if c != n: raise SystemExit('anchor count %d != %d: %r' % (c, n, a[:90]))
    return s.replace(a, b)

# ---------------- AudioReactive: second FFT (Blackman-Harris, raw samples) -> 64-bin dB ring ----------------
s = open(AR).read()
if 'hbnfSpecRing' in s: raise SystemExit('AR already patched')
shutil.copy(AR, AR + '.pre_g121')
s = rep(s, 'void FFTcode(void * parameter);',
 'void FFTcode(void * parameter);\n'
 '// HBNF g121: 64-bin log spectrum for the layer analyser (bins 1..64, 2 x (dB - 20)); usermod consumes the ring\n'
 'volatile uint32_t hbnfSpecSeq = 0; static uint8_t* hbnfSpecRingP = nullptr; volatile bool hbnfSpecExt = false;\n'
 'uint8_t* hbnfSpecRing(uint32_t seq) { if (!hbnfSpecRingP) hbnfSpecRingP = (uint8_t*)calloc(512, 1); return hbnfSpecRingP ? hbnfSpecRingP + (seq & 7u) * 64u : nullptr; }\n'
 'static int16_t* hbnfRaw = nullptr;\n')
s = rep(s, '    if (useMicFilter) runMicFilter(samplesFFT, valFFT);\n',
 '    if (useMicFilter) runMicFilter(samplesFFT, valFFT);\n'
 '    if (!hbnfRaw) { hbnfRaw = (int16_t*)malloc(samplesFFT * sizeof(int16_t) + (samplesFFT / 2) * sizeof(uint16_t)); if (hbnfRaw) { uint16_t* w = (uint16_t*)(hbnfRaw + samplesFFT); for (int i = 0; i < samplesFFT / 2; i++) { const float t = 6.2831853f * i / (samplesFFT - 1); w[i] = (uint16_t)(65535.0f * (0.35875f - 0.48829f * cosf(t) + 0.14128f * cosf(2 * t) - 0.01168f * cosf(3 * t)) + 0.5f); } } }\n'
 '    if (hbnfRaw) for (int i = 0; i < samplesFFT; i++) { float v = valFFT[i]; hbnfRaw[i] = (int16_t)(v > 32767.0f ? 32767 : (v < -32767.0f ? -32767 : v)); }\n')
s = rep(s, '    autoResetPeak();\n    detectSamplePeak();\n',
 '    autoResetPeak();\n    detectSamplePeak();\n'
 '    if (hbnfRaw && !hbnfSpecExt && hbnfSpecRing(0)) {   // HBNF g121\n'
 '      const uint16_t* hbnfWin = (const uint16_t*)(hbnfRaw + samplesFFT);\n'
 '      uint8_t* o = hbnfSpecRing(hbnfSpecSeq + 1);\n'
 '      if (fabsf(sampleAvg) > 0.25f) {\n'
 '        float m = 0; for (int i = 0; i < samplesFFT; i++) m += hbnfRaw[i]; m /= samplesFFT;\n'
 '        for (int i = 0; i < samplesFFT; i++) { const float w = hbnfWin[i < samplesFFT / 2 ? i : samplesFFT - 1 - i] * (1.0f / 65535.0f); valFFT[i] = (hbnfRaw[i] - m) * w; vImag[i] = 0.0f; }\n'
 '        FFT.compute(FFTDirection::Forward); FFT.complexToMagnitude();\n'
 '        for (int i = 0; i < 64; i++) { const float v = 2.0f * (20.0f * log10f(valFFT[i + 1] + 1e-3f) - 20.0f); o[i] = (uint8_t)(v < 0 ? 0 : (v > 255 ? 255 : v + 0.5f)); }\n'
 '      } else memset(o, 0, 64);\n'
 '      hbnfSpecSeq++;\n'
 '    }\n')
open(AR, 'w').write(s)

# ---------------- usermod ----------------
u = open(UM).read()
if 'hbnf_layers.h' in u: raise SystemExit('UM already patched')
shutil.copy(UM, UM + '.pre_g121')
u = rep(u, '#include "hbnf_subjects.h"\n', '#include "hbnf_subjects.h"\n#include "hbnf_layers.h"\n'
 'extern volatile uint32_t hbnfSpecSeq; extern uint8_t* hbnfSpecRing(uint32_t seq); extern volatile bool hbnfSpecExt;\n'
 'static hbnf::Layers* hbnfLay = nullptr;\n'
 '#define hbnfLayOut (hbnfLay ? hbnfLay->out() : hbnf::LayerOut{})\n'
 ' static bool hbnfLayOn = true;\n'
 'static volatile bool hbnfPartEvt = false, hbnfPartKnown = false, hbnfSongEvt = false; static volatile uint8_t hbnfPartId = 0;\n'
 
 'static uint32_t hbnfLowHeapMs = 0; static uint16_t hbnfHeapMinK = 999;\n'
 'static void hbnfHeapGuard(uint32_t now) {   // g121: a starved heap stops the web server; restart instead of hanging\n'
 '  const uint32_t fh = ESP.getFreeHeap(); if (fh / 1024u < hbnfHeapMinK) hbnfHeapMinK = (uint16_t)(fh / 1024u);\n'
 '  if (fh < 7000u) { if (!hbnfLowHeapMs) hbnfLowHeapMs = now ? now : 1u; else if ((uint32_t)(now - hbnfLowHeapMs) > 20000u) ESP.restart(); } else hbnfLowHeapMs = 0;\n'
 '}\n'
 'static void hbnfLayPump() {   // consume every new spectrum frame (AudioReactive task or HBF2 replay)\n'
 '  if (!hbnfLay) { hbnfLay = (hbnf::Layers*)malloc(sizeof(hbnf::Layers)); if (!hbnfLay) return; hbnfLay->reset(); hbnfLay->seq = hbnfSpecSeq; }\n'
 '  uint32_t seq = hbnfSpecSeq; uint32_t& ls = hbnfLay->seq; if ((uint32_t)(seq - ls) > 7u) ls = seq - 7u;\n'
 '  while (ls != seq) { ls++; uint8_t* sp = hbnfSpecRing(ls); if (!sp) break; const hbnf::LayerOut& r = hbnfLay->update(sp, 512.0f / 22050.0f);\n'
 '    if (r.boundary) { hbnfPartEvt = true; hbnfPartKnown = r.knownPart; hbnfPartId = r.part; hbnfLay->nb++; }\n'
 '    if (r.newSong) { hbnfSongEvt = true; hbnfLay->ns++; } }\n'
 '}\n')
# HBF2 replay packets: 'HBF2' + 64 spectrum + 16 GEQ + float volume + peak
u = rep(u, '  uint8_t b[40]; int guard=0;\n  while(hbnfFeedUdp.parsePacket()>0 && guard++<64){ int r=hbnfFeedUdp.read(b,40); if(r>=25&&b[0]==\'H\'&&b[1]==\'B\'&&b[2]==\'F\'&&b[3]==\'1\'){',
 '  uint8_t b[96]; int guard=0;\n  while(hbnfFeedUdp.parsePacket()>0 && guard++<64){ int r=hbnfFeedUdp.read(b,96);\n'
 '    if(r>=89&&b[0]==\'H\'&&b[1]==\'B\'&&b[2]==\'F\'&&b[3]==\'2\'){ hbnfSpecExt=true; if(hbnfLay) hbnfLay->extMs=millis(); { uint8_t* sp=hbnfSpecRing(hbnfSpecSeq+1); if(sp){ memcpy(sp,b+4,64); hbnfSpecSeq++; } } memcpy(b+4,b+68,21); b[3]=\'1\'; r=25; }\n'
 '    if(r>=25&&b[0]==\'H\'&&b[1]==\'B\'&&b[2]==\'F\'&&b[3]==\'1\'){')
u = rep(u, '  if(hbnfSynthTrack==100 && (uint32_t)(now-hbnfFeedMs)>1500u) hbnfSynthTrack=-1;\n}',
 '  if(hbnfSynthTrack==100 && (uint32_t)(now-hbnfFeedMs)>1500u) hbnfSynthTrack=-1;\n  if(hbnfSpecExt && (!hbnfLay || (uint32_t)(millis()-hbnfLay->extMs)>8000u)) hbnfSpecExt=false;\n}')
# pump the analyser once per audio read
u = rep(u, '    hbnfFeedPoll(now); const bool userSynth=hbnfSynthTrack>=0; bool virt=false;',
 '    hbnfFeedPoll(now); hbnfLayPump(); hbnfHeapGuard(millis()); const bool userSynth=hbnfSynthTrack>=0; bool virt=false;')
# song parts drive the look changes (replace the novelty trigger); a part change lands on the downbeat
u = rep(u, '''      hbnfDbgNov=autoVibe_.reader().novelty(); if(hbnfDbgNov>0.12f) novMs_+=dt; else novMs_=0;
      if(novMs_>700u && (uint32_t)(now-lastNovAt_)>=12000u){ lastNovAt_=now?now:1u; novMs_=0; nextVariantAt_=now; }''',
 '''      hbnfDbgNov=autoVibe_.reader().novelty(); if(hbnfDbgNov>0.12f) novMs_+=dt; else novMs_=0;
      if(!hbnfLayOn && novMs_>700u && (uint32_t)(now-lastNovAt_)>=12000u){ lastNovAt_=now?now:1u; novMs_=0; nextVariantAt_=now; }''')
u = rep(u, '''    { static uint32_t vNext=0; if(hbnfVirt&&hbnfPinKernel<0){''',
 '''    if(hbnfSongEvt){ hbnfSongEvt=false; partHave_=0; }
    if(hbnfPartEvt){ hbnfPartEvt=false; if(hbnfLayOn&&controls_.vibe==VIBE_AUTO&&hbnfPinKernel<0&&!hbnfVirt){ partPend_=true; partDue_=now; partKnown_=hbnfPartKnown; partId_=hbnfPartId; } }
    if(partPend_){ const hbnf::BeatTracker& pb=hbnf::beat(); const bool onDown=hbnfLay&&(uint32_t)(now-hbnfLay->downMs)<70u;
      if(onDown||pb.conf<0.45f||(uint32_t)(now-partDue_)>1300u){ partPend_=false; lastNovAt_=now?now:1u;
        if(partVar_&&partKnown_&&partId_<6&&((partHave_>>partId_)&1u)) applyPartVariant(now,partVar_[partId_]);
        else { hbnfQuickNext=true; chooseVariant(now); }
        curPart_=partId_; if(partVar_&&curPart_<6){ partVar_[curPart_]=variant_; partHave_|=(uint8_t)(1u<<curPart_); } } }
    { static uint32_t vNext=0; if(hbnfVirt&&hbnfPinKernel<0){''')
u = rep(u, '''        resolvedVibe_=nextVibe; if(hbnfPinKernel<0 && (uint32_t)(now-lastNovAt_)>=20000u){ lastNovAt_=now?now:1u; nextVariantAt_=now; }''',
 '''        resolvedVibe_=nextVibe; if(!hbnfLayOn && hbnfPinKernel<0 && (uint32_t)(now-lastNovAt_)>=20000u){ lastNovAt_=now?now:1u; nextVariantAt_=now; }''')
# remember the latest look of the current part whenever it changes; part looks restore through applyPartVariant
u = rep(u, '''    nextVariantAt_=now+(uint32_t)variant_.dwellSeconds*1000u;
    hasSelectedVariant_=true;
  }''', '''    nextVariantAt_=now+(uint32_t)variant_.dwellSeconds*1000u;
    hasSelectedVariant_=true;
    if(partVar_&&hbnfLayOn&&curPart_<6){ partVar_[curPart_]=variant_; partHave_|=(uint8_t)(1u<<curPart_); }
  }
  void applyPartVariant(uint32_t now,const VisualVariant& v){
    if(hasSelectedVariant_&&canonicalMatrixValid){ memcpy(transitionFromPixels,canonicalMatrixPixels,sizeof(transitionFromPixels)); transitionStartAt_=now; transitionActive_=true; }
    previousVariant_=variant_; variant_=v; transitionDurationMs_=1500u; nextVariantAt_=now+(uint32_t)variant_.dwellSeconds*1000u; hasSelectedVariant_=true;
  }''')
u = rep(u, '  uint32_t nextVariantAt_=0,transitionStartAt_=0,configDirtyAt_=0,novMs_=0,lastNovAt_=0;',
 '  uint32_t nextVariantAt_=0,transitionStartAt_=0,configDirtyAt_=0,novMs_=0,lastNovAt_=0;\n'
 '  VisualVariant* partVar_=(VisualVariant*)calloc(6,sizeof(VisualVariant)); uint8_t partHave_=0; bool partPend_=false,partKnown_=false; uint32_t partDue_=0; uint8_t partId_=0,curPart_=0;')
# layer stage after the beat stage (every look), disabled in quiet-room mode
u = rep(u, '        stage_.apply(reinterpret_cast<uint8_t*>(lensOut_),bt,si);\n',
 '        stage_.apply(reinterpret_cast<uint8_t*>(lensOut_),bt,si);\n'
 '        if(bt.downbeatNow&&hbnfLay) hbnfLay->downMs=millis();\n'
 '        { uint8_t* lsc=reinterpret_cast<uint8_t*>(lensIn_);   // the lens input buffer is free after lens_.apply: reuse it as layer-stage scratch\n'
 '          if(hbnfLay){ hbnf::LayerLook lk; lk.amt=(hbnfLayOn&&!hbnfVirt)?hbnfClampF(resp,0.6f,1.3f)*(1.0f-af2.silenceConfidence/255.0f):0.0f; lk.vox=1.0f; lk.bass=1.0f; lk.perc=1.0f; lk.harm=1.0f;\n'
 '            if(!layStage_) layStage_=new hbnf::LayerStage(); if(layStage_) layStage_->apply(reinterpret_cast<uint8_t*>(lensOut_),hbnfLayOut,lk,stageDt_,lsc,frame_->frame); } }\n')
u = rep(u, 'hbnf::BeatStage stage_{};', 'hbnf::BeatStage stage_{}; hbnf::LayerStage* layStage_=nullptr;')
# JSON: expose layers, toggle
u = rep(u, '    { JsonArray ff=audio.createNestedArray("fft");',
 '    { JsonObject ly=audio.createNestedObject("lay"); const hbnf::LayerOut& L=hbnfLayOut; ly["on"]=hbnfLayOn; ly["k"]=(int)(L.kick*100); ly["s"]=(int)(L.snare*100); ly["h"]=(int)(L.hat*100); ly["b"]=(int)(L.bass*100);\n'
 '      ly["l"]=(int)(L.lead*100); ly["lo"]=(int)(L.leadOn*100); ly["p"]=(int)(L.pitch*100); ly["bed"]=(int)(L.bed*100); ly["ch"]=(int)(L.chord*100);\n'
 '      ly["part"]=L.part; ly["parts"]=L.partCount; ly["nb"]=hbnfLay?hbnfLay->nb:0; ly["ns"]=hbnfLay?hbnfLay->ns:0; ly["seq"]=hbnfSpecSeq; ly["ext"]=hbnfSpecExt; ly["hmin"]=hbnfHeapMinK; ly["hc"]=(int)(getContiguousFreeHeap()/1024u); }\n'
 '    { JsonArray ff=audio.createNestedArray("fft");')
u = rep(u, '    if(h.containsKey("subj")){hbnfSubjectsOn=h["subj"].as<int>()!=0;renderChanged=true;}',
 '    if(h.containsKey("subj")){hbnfSubjectsOn=h["subj"].as<int>()!=0;renderChanged=true;}\n'
 '    if(h.containsKey("lay")){hbnfLayOn=h["lay"].as<int>()!=0;renderChanged=true;}\n'
 '    if(h.containsKey("layreset")&&hbnfLay){hbnfLay->reset();hbnfLay->seq=hbnfSpecSeq;}')

# drums for the beat stage come from the layer analyser (raw spectrum, learned kick/snare); vocals also push the motion clock
u = rep(u, "            si.kick=fo2.p[0]; si.snare=fmaxf(fo2.p[1],fo2.p[2]); si.hat=fmaxf(fo2.p[3],fo2.p[4]); si.lvlB=fo2.lvlB; si.lvlM=fo2.lvlM;",
 "            si.kick=fo2.p[0]; si.snare=fmaxf(fo2.p[1],fo2.p[2]); si.hat=fmaxf(fo2.p[3],fo2.p[4]); si.lvlB=fo2.lvlB; si.lvlM=fo2.lvlM;\n"
 "            if(hbnfLayOn&&hbnfLay){ const hbnf::LayerOut& LL=hbnfLay->out(); si.kick=fmaxf(LL.kick,0.6f*si.kick); si.snare=fmaxf(LL.snare,0.6f*si.snare); si.hat=fmaxf(LL.hat,0.5f*si.hat); }")
u = rep(u, "d=fmaxf(d,0.55f*hbnfClampF(m.energy,0.0f,1.0f));",
 "d=fmaxf(d,0.55f*hbnfClampF(m.energy,0.0f,1.0f)); if(hbnfLayOn&&hbnfLay&&!hbnfVirt) d=fmaxf(d,0.80f*hbnfLay->out().lead);")

# quiet-mode smoothing buffer (3 KB) is only needed in quiet mode: free it when music plays
u = rep(u, "            else for(uint16_t k=0;k<1536;k++){ const int32_t d=((int32_t)q[k]<<8)-(int32_t)sm[k]; sm[k]=(uint16_t)((int32_t)sm[k]+((d*a8)>>8)); q[k]=(uint8_t)(sm[k]>>8); } } }\n        else smI=false; }",
 "            else for(uint16_t k=0;k<1536;k++){ const int32_t d=((int32_t)q[k]<<8)-(int32_t)sm[k]; sm[k]=(uint16_t)((int32_t)sm[k]+((d*a8)>>8)); q[k]=(uint8_t)(sm[k]>>8); } } }\n        else { smI=false; if(sm){ free(sm); sm=nullptr; } } }   // g121: give the 3 KB back while music plays")
open(UM, 'w').write(u)

# ---------------- WLED core: heap watchdog must not destroy the matrix layout ----------------
# Root cause of the recurring "matrix layout lost" faults: wled.cpp heap watchdog counts danger whenever the largest free
# block is below 14 KB (MIN_HEAP_SIZE - 1 KB). After 15 s it forces every segment to STATIC (blocky look), after 45 s it
# destroys and re-creates the strip object, which drops hw.led.matrix; the next config save then writes the layout out of cfg.
WL = os.path.join(root, 'wled00/wled.cpp')
w = open(WL).read()
if 'HBNF g121' not in w:
    shutil.copy(WL, WL + '.pre_g121')
    w = rep(w, '    if (heap < MIN_HEAP_SIZE - 1024) heapDanger+=5; // allow 1k of "wiggle room" for things that do not respect min heap limits',
            '    if (heap < 6*1024) heapDanger+=5; // HBNF g121: only a truly starved heap counts (normal operation keeps 10-14 KB contiguous)')
    w = rep(w, '        strip.~WS2812FX();      // deallocate strip and all its memory\n        new(&strip) WS2812FX(); // re-create strip object, respecting current memory limits',
            '        ESP.restart();          // HBNF g121: restart keeps the stored layout; re-creating the strip loses hw.led.matrix')
    open(WL, 'w').write(w)

print('patched')
