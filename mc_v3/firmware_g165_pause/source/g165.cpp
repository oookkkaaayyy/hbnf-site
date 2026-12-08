#pragma GCC optimize ("O2")
#include "wled.h"
#include "hbnf_foundation_core.h"
#include "hbnf_vibe_runtime.h"
#include "hbnf_generative_v4.h"
#include "hbnf_feedback.h"
#include "hbnf_vibe16.h"
#include "hbnf_audio_expression.h"
#include "hbnf_coordinated_contract.h"
#include "hbnf_animartrix_audio_bridge.h"
#include "hbnf_scene_engine2.h"
#include "hbnf_local_ui.h"
#include "hbnf_home_screen_icon.h"
#include "hbnf_brightness_output.h"
#include "hbnf_native_text.h"
#include "hbnf_games.h"
#include "hbnf_game_pause.h"
#include "hbnf_viz.h"
#include "fontmanager.h"
#include <ANIMartRIX.h>
#include "hbnf_gen_director.h"
#include "hbnf_structure.h"
#include "hbnf_subjects.h"
#include "hbnf_layers.h"
extern volatile uint8_t hbnfLayDbg; static void hbnfLayPump(); extern void (*volatile hbnfLayHook)(); static uint32_t hbnfPumpUs=0, hbnfPumpAcc=0, hbnfPumpT=0; extern volatile uint32_t hbnfSpecSeq; extern uint8_t* hbnfSpecRing(uint32_t seq); extern volatile bool hbnfSpecExt;
static hbnf::Layers* hbnfLay = nullptr;
#define hbnfLayOut (hbnfLay ? hbnfLay->out() : hbnf::LayerOut{})
 static bool hbnfLayOn = true;
static volatile bool hbnfPartEvt = false, hbnfPartKnown = false, hbnfSongEvt = false; static volatile uint8_t hbnfPartId = 0;
static uint32_t hbnfLowHeapMs = 0; static uint16_t hbnfHeapMinK = 999;
static void hbnfHeapGuard(uint32_t now) {   // g121: a starved heap stops the web server; restart instead of hanging
  const uint32_t fh = ESP.getFreeHeap(); if (fh / 1024u < hbnfHeapMinK) hbnfHeapMinK = (uint16_t)(fh / 1024u);
  if (fh < 11500u) { if (!hbnfLowHeapMs) hbnfLowHeapMs = now ? now : 1u; else if ((uint32_t)(now - hbnfLowHeapMs) > 20000u) ESP.restart(); } else hbnfLowHeapMs = 0;
}
static void hbnfLayPump() {   // consume every new spectrum frame (AudioReactive task or HBF2 replay)
  if (hbnfLayDbg & 2) return; const uint32_t t0 = micros();
  if (!hbnfLay) { hbnfLay = (hbnf::Layers*)malloc(sizeof(hbnf::Layers)); if (!hbnfLay) return; hbnfLay->reset(); hbnfLay->seq = hbnfSpecSeq; }
  uint32_t seq = hbnfSpecSeq; uint32_t& ls = hbnfLay->seq; if ((uint32_t)(seq - ls) > 7u) ls = seq - 7u;
  while (ls != seq) { ls++; uint8_t* sp = hbnfSpecRing(ls); if (!sp) break; const hbnf::LayerOut& r = hbnfLay->update(sp, 512.0f / 22050.0f);
    if (r.boundary) { hbnfPartEvt = true; hbnfPartKnown = r.knownPart; hbnfPartId = r.part; hbnfLay->nb++; }
    if (r.newSong) { hbnfSongEvt = true; hbnfLay->ns++; } }
  hbnfPumpAcc += micros() - t0; if ((uint32_t)(millis() - hbnfPumpT) > 1000u) { hbnfPumpUs = hbnfPumpAcc; hbnfPumpAcc = 0; hbnfPumpT = millis(); }
}
#include <string.h>
static float* hbRvCache=nullptr; static uint16_t hbRvCap=0,hbRvN=0; static uint8_t hbRvMode=0,hbRvPar=0; static bool hbRvValid=false;
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
#include "hbnf_outlier_trace.h"
#include <esp_timer.h>
#include <freertos/task.h>
#endif
#if defined(HBNF_PACKET20_DIAGNOSTICS)
#include <esp_system.h>
#include <esp_heap_caps.h>
#include <rom/rtc.h>
#include <new>
#include <type_traits>
#endif

using namespace hbnf_v1;

namespace {

static const char HBNF_FX_DATA[] PROGMEM = "HBNF Foundation@;;;2";
static const char HBNF_CANDIDATE[] PROGMEM = "hbnf-cart2-matrix-scores-static-e1-20261113";
static const char HBNF_BUILD_JSON[] PROGMEM = "{\"schema\":\"hbnf-build-v1\",\"candidate\":\"hbnf-cart2-matrix-scores-static-e1-20261113\",\"ip\":\"192.168.77.10\",\"mac\":\"70:4b:ca:5b:34:5c\",\"release_id\":\"hbnf-cart2-matrix-energy-adaptive-pacing-r4-20261112\",\"basedOnReleaseId\":\"hbnf-cart2-matrix-energy-lazy-bass-rebase-20261109-r1\",\"basedOnFirmwareSha256\":\"81ecfe58cc63806793c921f18c590e2d9f47bd1eee9eb9ea95b89e01681f5c49\",\"wled\":\"16.0.1\",\"features\":[\"phase2-brightness-output-v1\",\"wled-native-fontmanager-text-v1\",\"foundation-vibe-audio-r5-unfrozen\",\"native-text-moments-r5-unfrozen\"]}";
static PaletteSelection hbnfPalette{};
static OverlayState hbnfCommandOverlay{};
static portMUX_TYPE hbnfOverlayMux=portMUX_INITIALIZER_UNLOCKED;
static Rgb8 canonicalMatrixPixels[32*16]{};
static Rgb8 transitionFromPixels[32*16]{};
static uint32_t canonicalMatrixFrame=0;
static bool canonicalMatrixValid=false;
static uint32_t packed(const Rgb8& c);
static uint32_t hbnfCycles() { return ESP.getCycleCount(); }
static uint32_t hbnfCycleUs(uint32_t cycles) { const uint32_t mhz=ESP.getCpuFreqMHz(); return mhz?cycles/mhz:0; }
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
static constexpr size_t HBNF_R6_OUTLIER_CAPACITY=16;
static hbnf_r6_outlier_trace::Store<HBNF_R6_OUTLIER_CAPACITY> hbnfFrameTrace{};
static hbnf_r6_outlier_trace::Record hbnfTraceWorking{};
static constexpr size_t HBNF_R6_REFERENCE_CAPACITY=4;
static hbnf_r6_outlier_trace::ReferenceStore<HBNF_R6_REFERENCE_CAPACITY> hbnfTraceReferences{};
static uint32_t hbnfTraceFramesSeen=0;
static constexpr uint16_t HBNF_R6_REFERENCE_INTERVAL=256;
static const CanonicalFrame* hbnfTraceFrame=nullptr;
static bool hbnfTraceFrameActive=false;
static portMUX_TYPE hbnfFrameTraceMux=portMUX_INITIALIZER_UNLOCKED;
static bool hbnfTraceEnabled() {
  portENTER_CRITICAL(&hbnfFrameTraceMux);const bool armed=hbnfFrameTrace.armed();portEXIT_CRITICAL(&hbnfFrameTraceMux);return armed;
}
static uint32_t hbnfR6TraceThresholdCycles=0;
static uint16_t hbnfR6TraceCpuMHz=0;
static bool hbnfR6TraceStartConsumed=false;
static void hbnfTraceVariant(hbnf_r6_outlier_trace::Record::Variant& out,const VisualVariant& v) {
  out.signature=v.signature;out.salt=v.salt;out.dwellSeconds=v.dwellSeconds;
  out.kernel=v.kernel;out.family=v.family;out.palette=v.palette;out.speed=v.speed;
  out.profile=v.profile;out.style=v.style;out.amount=v.amount;out.hueOffset=v.hueOffset;
  out.transform=v.transform;out.warp=v.warp;
}
static void hbnfTraceAudioFrame(uint8_t out[17],const AudioFrame& a) {
  out[0]=a.bass;out[1]=a.mid;out[2]=a.treble;out[3]=a.volume;out[4]=a.peak;
  out[5]=a.bassBody;out[6]=a.midBody;out[7]=a.trebleBody;
  out[8]=a.bassPulse;out[9]=a.midPulse;out[10]=a.treblePulse;out[11]=a.energy;
  out[12]=a.lowEnergy;out[13]=a.midEnergy;out[14]=a.highEnergy;out[15]=a.transient;out[16]=a.slowEnergy;
}
static void hbnfTraceAudioFeatures(uint8_t out[13],const AudioFeatures& a) {
  out[0]=a.energyShort;out[1]=a.energyMedium;out[2]=a.energySlow;out[3]=a.lowPressure;
  out[4]=a.lowTransient;out[5]=a.midBody;out[6]=a.midChange;out[7]=a.highDetail;
  out[8]=a.highTransient;out[9]=a.spectralBrightness;out[10]=a.spectralChange;
  out[11]=a.activity;out[12]=a.silenceConfidence;
}
static void hbnfTraceAxes(uint8_t out[9],const VibeAxes& a) {
  out[0]=a.structure;out[1]=a.flow;out[2]=a.depth;out[3]=a.symmetry;out[4]=a.detail;
  out[5]=a.paletteMotion;out[6]=a.density;out[7]=a.negativeSpace;out[8]=a.transitionEnergy;
}
#endif
static volatile uint32_t hbnfLastDdpSendMs=0;
struct HbnfPerfFrame {
  bool active=false; uint32_t start=0; uint32_t scheduler=0; uint32_t audio=0; uint32_t audioInKernel=0;
  uint32_t color=0; uint32_t colorInKernel=0; uint32_t kernelGross=0; uint32_t overlay=0;
  uint32_t companionPrep=0; uint32_t ddpStart=0; uint32_t ddpSend=0; bool inKernel=false;
  uint8_t kernel=255; uint32_t variant=0; uint32_t whole=0; uint32_t unaccounted=0;
};
#if defined(HBNF_PACKET20_DIAGNOSTICS)
// Fixed 250-us bins collect real per-frame samples with bounded memory and no
// per-frame allocation, sorting, or logging. Maxima remain exact.
static constexpr uint16_t HBNF_TAIL_BINS=512,HBNF_TAIL_BIN_US=250;
static uint16_t hbnfTailHist[8][HBNF_TAIL_BINS]{};
static uint64_t hbnfTailSum[8]{};
static uint32_t hbnfTailMax[8]{};
static uint16_t hbnfTailCount=0;
static uint8_t hbnfTailKernel=255;
static bool hbnfTailEnabled=false;
static portMUX_TYPE hbnfTailMux=portMUX_INITIALIZER_UNLOCKED;
static bool hbnfTailSetEnabled(bool enabled) {
  portENTER_CRITICAL(&hbnfTailMux);
  if(enabled==hbnfTailEnabled) { portEXIT_CRITICAL(&hbnfTailMux); return true; }
  hbnfTailEnabled=enabled;hbnfTailCount=0;hbnfTailKernel=255;
  memset(hbnfTailHist,0,sizeof(hbnfTailHist));memset(hbnfTailSum,0,sizeof(hbnfTailSum));memset(hbnfTailMax,0,sizeof(hbnfTailMax));
  portEXIT_CRITICAL(&hbnfTailMux);return true;
}
#endif
static HbnfPerfFrame hbnfPerfWorking{};
static HbnfPerfFrame hbnfPerfLatest{};
static portMUX_TYPE hbnfPerfMux=portMUX_INITIALIZER_UNLOCKED;
extern "C" void hbnfPerfDdpStart();
extern "C" void hbnfPerfDdpEnd();
extern "C" void hbnfPerfFrameEnd();

struct HbnfCelebration {
  uint8_t type=0;            // 0 none, 1 ace, 2 winner
  uint8_t pageCount=0;
  char l1[12][14]{};
  char l2[12][14]{};
  uint8_t font[12]{};
  uint32_t startMs=0;
  uint32_t sig=0;
};
static HbnfCelebration hbnfCel;
// AI: below section was generated by an AI
struct HbnfLiveSnapshot {
  bool active=false;
  uint8_t count=0;
  uint16_t acePot=0;
  char label[5]{};
  char entries[20][64]{};
  char pgL1[44][14]{};
  char pgL2[44][14]{};
  uint8_t pgFont[44]{};
  uint8_t pgHi[44]{};
  uint16_t pageDwellMs[44]{};
  uint8_t pageCount=0;
  bool displayPending=false;
  uint32_t lastSeenMs=0;
  uint32_t overlayStartMs=0;
  uint32_t overlayDurationMs=0;
};
static HbnfLiveSnapshot hbnfLive{};
static portMUX_TYPE hbnfLiveMux=portMUX_INITIALIZER_UNLOCKED;

static uint8_t hbnfGlyphRow(char c,uint8_t row) {
  static const uint8_t blank[5]={0,0,0,0,0};
  static const uint8_t glyphA[5]={2,5,7,5,5},glyphB[5]={6,5,6,5,6},glyphC[5]={3,4,4,4,3};
  static const uint8_t glyphD[5]={6,5,5,5,6},glyphE[5]={7,4,6,4,7},glyphF[5]={7,4,6,4,4};
  static const uint8_t glyphG[5]={3,4,5,5,3},glyphH[5]={5,5,7,5,5},glyphI[5]={7,2,2,2,7};
  static const uint8_t glyphJ[5]={1,1,1,5,2},glyphK[5]={5,5,6,5,5},glyphL[5]={4,4,4,4,7};
  static const uint8_t glyphM[5]={5,7,7,5,5},glyphN[5]={5,7,7,7,5},glyphO[5]={2,5,5,5,2};
  static const uint8_t glyphP[5]={6,5,6,4,4},glyphQ[5]={2,5,5,3,1},glyphR[5]={6,5,6,5,5};
  static const uint8_t glyphS[5]={3,4,2,1,6},glyphT[5]={7,2,2,2,2},glyphU[5]={5,5,5,5,7};
  static const uint8_t glyphV[5]={5,5,5,5,2},glyphW[5]={5,5,7,7,5},glyphX[5]={5,5,2,5,5};
  static const uint8_t glyphY[5]={5,5,2,2,2},glyphZ[5]={7,1,2,4,7};
  static const uint8_t glyph0[5]={7,5,5,5,7},glyph1[5]={2,6,2,2,7},glyph2[5]={6,1,2,4,7};
  static const uint8_t glyph3[5]={6,1,2,1,6},glyph4[5]={5,5,7,1,1},glyph5[5]={7,4,6,1,6};
  static const uint8_t glyph6[5]={3,4,7,5,7},glyph7[5]={7,1,2,2,2},glyph8[5]={7,5,7,5,7};
  static const uint8_t glyph9[5]={7,5,7,1,6},glyphDollar[5]={3,6,2,3,6},glyphDash[5]={0,0,7,0,0},glyphPlus[5]={0,2,7,2,0};
  static const uint8_t glyphSlash[5]={1,1,2,4,4},glyphDot[5]={0,0,0,0,2},glyphQuestion[5]={6,1,2,0,2},glyphApostrophe[5]={2,2,0,0,0};
  const uint8_t* p=blank;
  switch(c) {
    case 'A':p=glyphA;break;case 'B':p=glyphB;break;case 'C':p=glyphC;break;case 'D':p=glyphD;break;
    case 'E':p=glyphE;break;case 'F':p=glyphF;break;case 'G':p=glyphG;break;case 'H':p=glyphH;break;
    case 'I':p=glyphI;break;case 'J':p=glyphJ;break;case 'K':p=glyphK;break;case 'L':p=glyphL;break;
    case 'M':p=glyphM;break;case 'N':p=glyphN;break;case 'O':p=glyphO;break;case 'P':p=glyphP;break;
    case 'Q':p=glyphQ;break;case 'R':p=glyphR;break;case 'S':p=glyphS;break;case 'T':p=glyphT;break;
    case 'U':p=glyphU;break;case 'V':p=glyphV;break;case 'W':p=glyphW;break;case 'X':p=glyphX;break;
    case 'Y':p=glyphY;break;case 'Z':p=glyphZ;break;case '0':p=glyph0;break;case '1':p=glyph1;break;
    case '2':p=glyph2;break;case '3':p=glyph3;break;case '4':p=glyph4;break;case '5':p=glyph5;break;
    case '6':p=glyph6;break;case '7':p=glyph7;break;case '8':p=glyph8;break;case '9':p=glyph9;break;
    case '+':p=glyphPlus;break;case '$':p=glyphDollar;break;case '-':p=glyphDash;break;case '/':p=glyphSlash;break;case '.':p=glyphDot;break;case '?':p=glyphQuestion;break;case '\'':p=glyphApostrophe;break;
  }
  return row<5?p[row]:0;
}

static void hbnfDrawTextAt(const char* text,int x,int y,uint32_t color) {
  if(!text)return;
  const int len=(int)strlen(text);
  for(int n=0;n<len&&x<32;n++,x+=4) {
    char c=text[n]; if(c>='a'&&c<='z')c=(char)(c-'a'+'A');
    for(uint8_t gy=0;gy<5;gy++) {
      const uint8_t bits=hbnfGlyphRow(c,gy);
      for(uint8_t gx=0;gx<3;gx++) if(bits&(1u<<(2u-gx))&&x+(int)gx>=0&&x+(int)gx<32&&y+(int)gy>=0&&y+(int)gy<16)
        SEGMENT.setPixelColorXY(x+(int)gx,y+(int)gy,color);
    }
  }
}

static void hbnfDrawText(const char* text,int y,uint32_t color) {
  if(!text)return;
  const int width=(int)strlen(text)*4-1;
  hbnfDrawTextAt(text,(32-width)/2,y,color);
}

// Static live text: never scrolls. Anything wider than the 32 px matrix is clipped on the right.
static void hbnfDrawLiveText(const char* text,int y,uint32_t color,uint32_t pageElapsedMs,uint16_t pageDwellMs) {
  (void)pageElapsedMs;(void)pageDwellMs;
  if(!text)return;
  char clipped[9]{};strlcpy(clipped,text,sizeof(clipped));
  hbnfDrawText(clipped,y,color);
}

// Live score pages use the stock WLED fonts (0 tom-thumb 3x6, 1 TinyUnicode 8px, 2 console 6x8): single-pixel strokes,
// full names, never scrolled. Widths are embedded so pages are built without touching a segment.
static const uint8_t HBNF_W_TINY[95]={7,1,3,5,4,3,5,1,2,2,3,3,2,3,1,3,4,2,4,4,4,4,4,4,4,4,1,2,2,4,2,4,7,4,4,3,4,3,3,4,4,3,4,4,3,5,4,4,4,4,4,4,3,4,4,5,4,4,3,2,3,2,3,5,2,4,4,3,4,4,3,4,4,1,2,4,1,5,4,4,4,4,3,4,3,4,4,5,3,4,4,3,1,3,5};
static const uint8_t HBNF_W_CON[95]={6,3,5,5,4,5,5,2,2,2,5,5,2,5,2,5,5,3,5,5,5,5,5,5,5,5,2,2,4,5,4,5,5,5,5,5,5,5,5,5,5,3,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,4,3,5,3,5,6,2,5,5,5,5,5,4,5,4,2,4,4,2,5,4,5,5,5,5,5,4,4,5,5,4,4,4,4,1,4,4};
static int hbnfLiveTextWidth(const char* t,uint8_t font) {
  int w=0;bool any=false;
  for(;*t;++t) {
    unsigned c=(unsigned char)*t;if(c<32||c>126)c='?';
    const uint8_t gw=font==2?HBNF_W_CON[c-32]:(font==1?HBNF_W_TINY[c-32]:3);
    w+=gw+1;any=true;if(c=='N'&&font==0)w+=2;else if(c=='N'&&font==1)w+=1;
  }
  return any?w-1:0;
}
static uint8_t hbnfLiveFontHeight(uint8_t font){return font==0?6:8;}
static void hbnfLiveFitName(const char* in,char* out,size_t cap) {
  // Full name if it fits in the smallest font; else first word; else clipped. Never scrolls.
  char tmp[40]{};size_t n=0;
  while(*in==' ')in++;
  while(*in&&n+1<sizeof(tmp)){tmp[n++]=*in++;}
  while(n&&tmp[n-1]==' ')tmp[--n]=0;
  if(hbnfLiveTextWidth(tmp,0)>32){char* sp=strchr(tmp,' ');if(sp)*sp=0;}
  while(strlen(tmp)>1&&hbnfLiveTextWidth(tmp,0)>32)tmp[strlen(tmp)-1]=0;
  strlcpy(out,tmp,cap);
}
static uint8_t hbnfLivePickFont(const char* a,const char* b) {
  for(int f=2;f>=1;f--)if(hbnfLiveTextWidth(a,(uint8_t)f)<=32&&hbnfLiveTextWidth(b,(uint8_t)f)<=32)return (uint8_t)f;
  return 0;
}
static void hbnfLiveAddPage(HbnfLiveSnapshot& s,const char* l1,const char* l2) {
  if(s.pageCount>=44)return;
  strlcpy(s.pgL1[s.pageCount],l1,sizeof(s.pgL1[0]));strlcpy(s.pgL2[s.pageCount],l2,sizeof(s.pgL2[0]));
  // Systemic fit guard: no live line may exceed the 32 px display in any font; trim from the end as a last resort.
  {char* ls[2]={s.pgL1[s.pageCount],s.pgL2[s.pageCount]};for(int q=0;q<2;q++)while(strlen(ls[q])>1&&hbnfLiveTextWidth(ls[q],0)>32)ls[q][strlen(ls[q])-1]=0;}
  s.pgFont[s.pageCount]=hbnfLivePickFont(s.pgL1[s.pageCount],s.pgL2[s.pageCount]);
  s.pageDwellMs[s.pageCount]=3500u;
  s.pageCount++;
}
static void hbnfLiveTagLine(const char* e,char* out,size_t cap) {
  const char* ls=strrchr(e,' ');size_t nl=ls?(size_t)(ls-e):strlen(e);
  const char* tg=ls?ls+1:"";size_t tl=strlen(tg);
  size_t room=cap>tl+2?cap-tl-2:1;if(nl>room)nl=room;
  char buf[24]{};if(nl>=sizeof(buf))nl=sizeof(buf)-1;memcpy(buf,e,nl);buf[nl]=0;
  // The tag number is never clipped: trim the name until the whole line fits the 32 px matrix.
  for(;;){snprintf(out,cap,"%s %s",buf,tg);if(strlen(buf)<=1||hbnfLiveTextWidth(out,0)<=32)break;buf[strlen(buf)-1]=0;}
}
static uint8_t hbnfLiveCurFont=0;
static void hbnfLiveDrawLine(FontManager& font,const char* text,int y,uint32_t color) {
  if(!text||!*text)return;
  int w=0;for(const char* t=text;*t;++t){const uint8_t g0=font.getGlyphWidth((unsigned char)*t);w+=g0+font.getFontSpacing();if(*t=='N'&&((hbnfLiveCurFont==0&&g0<=4)||(hbnfLiveCurFont==1&&g0==4)))w+=(hbnfLiveCurFont==0?2:1);}
  w-=font.getFontSpacing();
  int x=(32-w)/2;const uint8_t spacing=font.getFontSpacing();
  for(const uint8_t* p=(const uint8_t*)text;*p;++p){
    const uint8_t code=(*p>=32&&*p<=126)?*p:'?';
    const uint8_t gw=font.getGlyphWidth(code);
    if(code=='N'&&hbnfLiveCurFont==2&&gw==5){
      // Heavier diagonal so N never reads as M through the diffusers.
      static const uint8_t NG[7]={0x11,0x19,0x19,0x15,0x13,0x13,0x11};
      for(int r=0;r<7;r++)for(int c=0;c<5;c++)if((NG[r]>>(4-c))&1)SEGMENT.setPixelColorXY(x+c,y+r,color);
    } else if(code=='N'&&hbnfLiveCurFont==0&&gw<=4){
      // Tom Thumb N is 3 wide and reads as M. Use a 5x5 N with a clear diagonal.
      static const uint8_t N0[5]={0x11,0x19,0x15,0x13,0x11};
      for(int r=0;r<5;r++)for(int c=0;c<5;c++)if((N0[r]>>(4-c))&1)SEGMENT.setPixelColorXY(x+c,y+r,color);
      x+=2;
    } else if(code=='N'&&hbnfLiveCurFont==1&&gw==4){
      // Same heavier diagonal for the small font; 5 wide, 6 rows, one extra pixel advance.
      static const uint8_t NS[6]={0x11,0x19,0x19,0x15,0x13,0x11};
      for(int r=0;r<6;r++)for(int c=0;c<5;c++)if((NS[r]>>(4-c))&1)SEGMENT.setPixelColorXY(x+c,y+1+r,color);
      x+=1;
    } else font.drawCharacter(code,x,y,color,color,0,255);
    x+=gw+spacing;
  }
}

static bool hbnfParseHexColor(const char* s,uint8_t& r,uint8_t& g,uint8_t& b) {
  if(!s||strlen(s)!=7||s[0]!='#')return false;
  uint8_t values[3]{};
  for(uint8_t c=0;c<3;c++) {
    const char hi=s[1+c*2],lo=s[2+c*2];
    auto digit=[](char x)->int { if(x>='0'&&x<='9')return x-'0';if(x>='a'&&x<='f')return x-'a'+10;if(x>='A'&&x<='F')return x-'A'+10;return -1; };
    const int h=digit(hi),l=digit(lo);if(h<0||l<0)return false;values[c]=(uint8_t)((h<<4)|l);
  }
  r=values[0];g=values[1];b=values[2];return true;
}

static bool hbnfAcceptOverlay(JsonVariantConst input,bool explicitNull,uint32_t now) {
  if(explicitNull){portENTER_CRITICAL(&hbnfOverlayMux);clearOverlay(hbnfCommandOverlay);portEXIT_CRITICAL(&hbnfOverlayMux);return true;}
  JsonObjectConst obj=input.as<JsonObjectConst>();
  if(obj.isNull()) { portENTER_CRITICAL(&hbnfOverlayMux);clearOverlay(hbnfCommandOverlay);portEXIT_CRITICAL(&hbnfOverlayMux);return false; }
  const char* id=obj["id"]|"";const char* kind=obj["kind"]|"";const uint32_t ttl=obj["ttlMs"]|0;
  if(!validBoundedText(id,39)||ttl<250u||ttl>30000u)goto invalid;
  if(strcmp(kind,"text")==0) {
    const char* text=obj["text"]|"";uint8_t r=255,g=255,b=255;
    const int requestedFontIndex=obj["fontIndex"]|4;
    const uint8_t fontIndex=(requestedFontIndex==0||requestedFontIndex==2||requestedFontIndex==3||requestedFontIndex==4)?(uint8_t)requestedFontIndex:4;
    if(!validBoundedText(text,63)||!hbnfParseHexColor(obj["color"]|"#FFFFFF",r,g,b))goto invalid;
    portENTER_CRITICAL(&hbnfOverlayMux);
    setTextOverlay(hbnfCommandOverlay,id,text,ttl,r,g,b,now,fontIndex);
    portEXIT_CRITICAL(&hbnfOverlayMux);return true;
  }
  if(strcmp(kind,"scoreboard")==0) {
    const char* label=obj["label"]|"";JsonArrayConst inputEntries=obj["entries"].as<JsonArrayConst>();
    if(!validBoundedText(label,15)||inputEntries.isNull()||inputEntries.size()==0||inputEntries.size()>12)goto invalid;
    if(strcmp(label,"F9")&&strcmp(label,"B9")&&strcmp(label,"GLOW")&&strcmp(label,"SCORES"))goto invalid;
    char entries[12][64]{};uint8_t count=0;
    for(JsonVariantConst entry:inputEntries) {
      if(!entry.is<const char*>())goto invalid;
      const char* line=entry.as<const char*>();if(!validBoundedText(line,63))goto invalid;
      strlcpy(entries[count++],line,sizeof(entries[0]));
    }
    const char* ptrs[12]{};for(uint8_t i=0;i<count;i++)ptrs[i]=entries[i];
    portENTER_CRITICAL(&hbnfOverlayMux);
    setScoreboardOverlay(hbnfCommandOverlay,id,label,ptrs,count,ttl,now);
    portEXIT_CRITICAL(&hbnfOverlayMux);return true;
  }
invalid:
  portENTER_CRITICAL(&hbnfOverlayMux);clearOverlay(hbnfCommandOverlay);portEXIT_CRITICAL(&hbnfOverlayMux);return false;
}

static CRGBPalette16 hbnfProfilePal;
static void hbnfProfileLoad(uint8_t id) {
  static const uint8_t P[8][4][3]={
    {{255,40,120},{255,90,20},{255,190,40},{120,20,200}},   // 0 Sunset
    {{0,40,200},{0,170,230},{20,230,190},{10,90,160}},      // 1 Ocean
    {{20,255,120},{0,200,200},{120,60,255},{30,160,255}},   // 2 Aurora
    {{255,20,0},{255,100,0},{255,190,30},{150,0,40}},       // 3 Ember
    {{255,0,200},{0,230,255},{90,60,255},{255,60,160}},     // 4 Neon
    {{20,200,60},{150,230,40},{230,200,50},{10,120,90}},    // 5 Forest
    {{200,240,255},{80,160,255},{160,120,255},{40,210,230}},// 6 Ice
    {{255,90,170},{180,90,255},{80,200,255},{255,170,200}}  // 7 Candy
  };
  if(id>7)id=0;
  hbnfProfilePal=CRGBPalette16(CRGB(P[id][0][0],P[id][0][1],P[id][0][2]),CRGB(P[id][1][0],P[id][1][1],P[id][1][2]),CRGB(P[id][2][0],P[id][2][1],P[id][2][2]),CRGB(P[id][3][0],P[id][3][1],P[id][3][2]));
}
static Rgb8 hbnfPaletteColor(uint8_t r,uint8_t g,uint8_t b,uint8_t index) {
  if(hbnfPalette.mode==PALETTE_PROFILE) {
    // Keeps the vibe's own hue relationships and brightness; only the color family is swapped.
    const uint8_t mx=r>g?(r>b?r:b):(g>b?g:b);
    if(mx<3)return Rgb8(0,0,0);
    const uint8_t mn=r<g?(r<b?r:b):(g<b?g:b);const int dl=mx-mn;
    int hh=0;if(dl>0){if(mx==r)hh=43*((int)g-(int)b)/dl;else if(mx==g)hh=85+43*((int)b-(int)r)/dl;else hh=171+43*((int)r-(int)g)/dl;}
    const uint8_t hue8=(uint8_t)hh,sat8=(uint8_t)((uint16_t)dl*255u/mx);
    const CRGB c=ColorFromPalette(hbnfProfilePal,(uint8_t)(hue8+index+(mx>>1)),mx,LINEARBLEND);
    const uint16_t keep=255u-((255u-sat8)>>1);
    return Rgb8((uint8_t)((c.r*keep+mx*(255u-keep))/255u),(uint8_t)((c.g*keep+mx*(255u-keep))/255u),(uint8_t)((c.b*keep+mx*(255u-keep))/255u));
  }
  if(hbnfPalette.mode==PALETTE_SOLID) {
    const uint8_t level=(uint8_t)(((uint16_t)r*54u+(uint16_t)g*183u+(uint16_t)b*19u+128u)>>8);
    return scaleRgb(Rgb8(hbnfPalette.r,hbnfPalette.g,hbnfPalette.b),level);
  }
  if(hbnfPalette.mode==PALETTE_WLED) {
    const uint8_t level=(uint8_t)(((uint16_t)r*54u+(uint16_t)g*183u+(uint16_t)b*19u+128u)>>8);
    const CRGB color=ColorFromPalette(Segment::getCurrentPalette(),index,level,LINEARBLEND);
    return Rgb8(color.r,color.g,color.b);
  }
  return hueRotate(Rgb8(r,g,b),index);
}

static Rgb8 hbnfFlowTint(255,255,255);
static uint8_t hbnfHiRows=0;
static uint32_t hbnfCelHash(uint32_t x);
static void hbnfFlowComposite(const char* l1,const char* l2,uint8_t pageFont,uint8_t reveal,bool exiting,uint8_t seq,uint8_t matrixBrightness);
static bool hbnfRenderCommandOverlay(uint8_t matrixBrightness,Vibe activeVibe) {
  // The fixed OverlayState contains 768 bytes of scoreboard entry storage.
  // Avoid copying it under the spinlock on every render frame when no command
  // overlay is active (the normal palette/showcase path).
  OverlayState overlay;
  portENTER_CRITICAL(&hbnfOverlayMux);
  if(hbnfCommandOverlay.kind==OVERLAY_NONE) {
    portEXIT_CRITICAL(&hbnfOverlayMux);
    return false;
  }
  overlay=hbnfCommandOverlay;
  portEXIT_CRITICAL(&hbnfOverlayMux);
  const uint32_t now=millis();if(!overlayVisible(overlay,now))return false;
  const Rgb8 overlayColor(overlay.r,overlay.g,overlay.b);
  const uint8_t scale=hbnf_brightness::outputScale(matrixBrightness);
  const uint32_t fg=packed(hbnf_brightness::scaleOutputPixel(overlayColor,overlayColor,scale));
  if(overlay.kind==OVERLAY_TEXT&&strlen(overlay.text)<=13u&&hbnfLiveTextWidth(overlay.text,hbnfLivePickFont(overlay.text,""))<=32) {
    const uint32_t elapsed=(uint32_t)(now-overlay.startedAt);
    const uint32_t remainingSeq=overlay.ttlMs>elapsed?overlay.ttlMs-elapsed:0u;
    uint8_t seq=255;
    if(elapsed<800u)seq=(uint8_t)(elapsed*255u/800u);
    if(remainingSeq<900u){const uint8_t o=(uint8_t)(remainingSeq*255u/900u);if(o<seq)seq=o;}
    {const uint16_t s2=(uint16_t)seq*seq/255u;const uint16_t s3=(uint16_t)(s2*3u+(uint16_t)seq)/4u;seq=(uint8_t)(s3>255u?255u:s3);}
    uint8_t reveal=255;bool exiting=false;
    if(elapsed<450u)reveal=(uint8_t)(elapsed*255u/450u);
    if(remainingSeq<450u){reveal=(uint8_t)(remainingSeq*255u/450u);exiting=true;}
    hbnfFlowComposite(overlay.text,"",hbnfLivePickFont(overlay.text,""),reveal,exiting,seq,matrixBrightness);
    return true;
  }
  if(overlay.kind==OVERLAY_TEXT) {
    FontManager font(&SEGMENT);
    bool fontLoaded=false;
    if(!overlay.fontFitResolved) {
      const uint8_t requestedFontIndex=overlay.fontIndex;
      const uint8_t selected=HbnfNativeText::resolveFontIndex(font,overlay.fontIndex,overlay.text,32);
      if(selected!=255){overlay.fontIndex=selected;fontLoaded=true;}
      overlay.fontFitResolved=true;
      portENTER_CRITICAL(&hbnfOverlayMux);
      if(hbnfCommandOverlay.kind==OVERLAY_TEXT &&
         hbnfCommandOverlay.startedAt==overlay.startedAt &&
         !hbnfCommandOverlay.fontFitResolved &&
         hbnfCommandOverlay.fontIndex==requestedFontIndex &&
         strcmp(hbnfCommandOverlay.id,overlay.id)==0 &&
         strcmp(hbnfCommandOverlay.text,overlay.text)==0) {
        hbnfCommandOverlay.fontIndex=overlay.fontIndex;
        hbnfCommandOverlay.fontFitResolved=true;
      }
      portEXIT_CRITICAL(&hbnfOverlayMux);
    } else {
      fontLoaded=font.loadFont(overlay.fontIndex,overlay.text,false);
      if(!fontLoaded&&overlay.fontIndex!=4)fontLoaded=font.loadFont(4,overlay.text,false);
    }
    const uint32_t elapsed=(uint32_t)(now-overlay.startedAt);
    const uint32_t remaining=overlay.ttlMs>elapsed?overlay.ttlMs-elapsed:0;
    uint8_t alpha=255;
    if(elapsed<420u)alpha=(uint8_t)(elapsed*255u/420u);
    if(remaining<520u){const uint8_t out=(uint8_t)(remaining*255u/520u);if(out<alpha)alpha=out;}
    int8_t yOffset=elapsed<280u?(int8_t)(2u-(elapsed*2u/280u)):(remaining<220u?-1:0);
    Rgb8 accent=overlayColor;
    switch(activeVibe){
      case VIBE_GROOVE: accent=blend(overlayColor,Rgb8(255,98,52),92);break;
      case VIBE_HEAVY: accent=blend(overlayColor,Rgb8(255,122,38),112);break;
      case VIBE_PSYCHEDELIC: accent=blend(overlayColor,Rgb8(190,64,255),112);break;
      case VIBE_COSMIC: accent=blend(overlayColor,Rgb8(74,136,255),96);break;
      default: accent=blend(overlayColor,Rgb8(115,220,236),72);break;
    }
    const uint32_t gradient=packed(hbnf_brightness::scaleOutputPixel(accent,accent,scale));
    if(fontLoaded)HbnfNativeText::drawPaged(font,overlay.text,elapsed,32,16,fg,2200,gradient,alpha,yOffset);
  } else {
    if(overlay.kind==OVERLAY_SCOREBOARD&&overlay.entryCount) {
      const uint32_t elapsed=(uint32_t)(now-overlay.startedAt);
      const uint32_t remainingSeq=overlay.ttlMs>elapsed?overlay.ttlMs-elapsed:0u;
      const uint32_t dwell=3200u,pin=450u,pout=450u;
      const uint8_t pages=overlay.entryCount;
      const uint8_t page=(uint8_t)((elapsed/dwell)%pages);
      const uint32_t pe=elapsed%dwell,pleft=dwell-pe;
      uint8_t seq=255;
      if(elapsed<800u)seq=(uint8_t)(elapsed*255u/800u);
      if(remainingSeq<900u){const uint8_t o=(uint8_t)(remainingSeq*255u/900u);if(o<seq)seq=o;}
      {const uint16_t s2=(uint16_t)seq*seq/255u;const uint16_t s3=(uint16_t)(s2*3u+(uint16_t)seq)/4u;seq=(uint8_t)(s3>255u?255u:s3);}
      uint8_t reveal=255;bool exiting=false;
      if(pe<pin)reveal=(uint8_t)(pe*255u/pin);
      else if(pleft<pout){reveal=(uint8_t)(pleft*255u/pout);exiting=true;}
      if(remainingSeq<pout){reveal=(uint8_t)(remainingSeq*255u/pout);exiting=true;}
      char l1[14]{},l2[14]{};
      {
        const char* e=overlay.entries[page];const char* ls=strrchr(e,' ');
        char nm[64]{};size_t nl=ls?(size_t)(ls-e):strlen(e);if(nl>=sizeof(nm))nl=sizeof(nm)-1;memcpy(nm,e,nl);nm[nl]=0;
        char* sl=strchr(nm,'/');if(sl)*sl=0;
        hbnfLiveFitName(nm,l1,sizeof(l1));
        if(ls)strlcpy(l2,ls+1,sizeof(l2));
      }
      hbnfFlowComposite(l1,l2,hbnfLivePickFont(l1,l2),reveal,exiting,seq,matrixBrightness);
    }
  }
  return true;
}

static void hbnfFlowComposite(const char* l1,const char* l2,uint8_t pageFont,uint8_t reveal,bool exiting,uint8_t seq,uint8_t matrixBrightness) {
  const uint8_t outputScale=hbnf_brightness::outputScale(matrixBrightness);
  const Rgb8 entryColor=hbnfFlowTint;
  const Rgb8 fgFull=hbnf_brightness::scaleOutputPixel(entryColor,entryColor,outputScale);
  char cacheText[32]{};snprintf(cacheText,sizeof(cacheText),"%s%s",l1,l2);
  FontManager font(&SEGMENT);
  if(!font.loadFont(pageFont,cacheText,false))return;
  // 1) snapshot the running frame, 2) draw the text mask on black, 3) composite.
  static uint32_t snap[32*16];
  static uint8_t mask[32*16];
  static uint8_t halo[32*16];
  for(uint8_t y=0;y<16;y++)for(uint8_t x=0;x<32;x++)snap[y*32+x]=SEGMENT.getPixelColorXY(x,y);
  SEGMENT.fill(0);
  hbnfLiveCurFont=pageFont;
  const int h=hbnfLiveFontHeight(pageFont);
  const uint32_t maskColor=RGBW32(255,255,255,0);
  if(l2[0]) {
    const int y1=(8-h)/2;
    hbnfLiveDrawLine(font,l1,y1,maskColor);
    hbnfLiveDrawLine(font,l2,8+y1,maskColor);
  } else {
    hbnfLiveDrawLine(font,l1,(16-h)/2+1,maskColor);
  }
  for(uint8_t y=0;y<16;y++)for(uint8_t x=0;x<32;x++)mask[y*32+x]=SEGMENT.getPixelColorXY(x,y)?1:0;
  for(int y=0;y<16;y++)for(int x=0;x<32;x++) {
    uint8_t hv=0;
    for(int dy=-1;dy<=1&&!hv;dy++)for(int dx=-1;dx<=1;dx++){const int xx=x+dx,yy=y+dy;if(xx>=0&&xx<32&&yy>=0&&yy<16&&mask[yy*32+xx]){hv=1;break;}}
    halo[y*32+x]=hv;
  }
  // The background keeps living: far pixels dim to ~40%, pixels hugging the text to ~16%.
  const uint16_t duckFar=(uint16_t)(150u*seq/255u),duckNear=(uint16_t)(214u*seq/255u);
  for(uint8_t y=0;y<16;y++)for(uint8_t x=0;x<32;x++) {
    const uint32_t c=snap[y*32+x];
    const uint16_t r=R(c),g=G(c),b=B(c);
    const bool inMask=mask[y*32+x]!=0;
    const uint16_t duck=(inMask||halo[y*32+x])?duckNear:duckFar;
    const uint16_t keep=255u-duck;
    uint16_t bgR=r*keep/255u,bgG=g*keep/255u,bgB=b*keep/255u;
    if(inMask) {
      const uint16_t lum=(uint16_t)((r*54u+g*183u+b*19u)>>8);
      // The text emerges in the order of the animation's own light, sweeping across the display.
      uint16_t key=(uint16_t)(((255u-lum)*5u+(uint16_t)(x*8u)*3u)>>3);
      if(key>255u)key=255u;
      if(exiting)key=(uint16_t)(255u-key);
      const int a=((int)reveal*3/2-(int)key)*3;
      const uint16_t alpha=a<=0?0:(a>255?255:(uint16_t)a);
      // Text color carries a trace of the animation's hue so it belongs to the scene.
      const uint16_t mx=r>g?(r>b?r:b):(g>b?g:b);
      uint16_t tR=fgFull.r,tG=fgFull.g,tB=fgFull.b;
      bool hiRow=false;
      if(hbnfHiRows){const bool two=l2[0]!=0;hiRow=two?((y<8)?(hbnfHiRows&1u):(hbnfHiRows&2u)):(hbnfHiRows!=0);}
      if(mx>24u){const uint16_t hr=r*255u/mx,hg=g*255u/mx,hb=b*255u/mx;tR=(tR*184u+hr*fgFull.r/255u*71u)/255u;tG=(tG*184u+hg*fgFull.g/255u*71u)/255u;tB=(tB*184u+hb*fgFull.b/255u*71u)/255u;}
      if(hiRow) {
        const CRGB cc=CHSV((uint8_t)(x*9u+(millis()>>3)),255,255);
        const Rgb8 hc=hbnf_brightness::scaleOutputPixel(Rgb8(cc.r,cc.g,cc.b),Rgb8(cc.r,cc.g,cc.b),outputScale);
        tR=hc.r;tG=hc.g;tB=hc.b;
        if((hbnfCelHash((uint32_t)(x*131u+y*17u+(millis()/110u)))&7u)==0u){tR=fgFull.r;tG=fgFull.g;tB=fgFull.b;}
      }
      const uint16_t bR=r*2>255?255:r*2,bG=g*2>255?255:g*2,bB=b*2>255?255:b*2;
      const uint16_t mR=(bR*(255-alpha)+tR*alpha)/255u,mG=(bG*(255-alpha)+tG*alpha)/255u,mB=(bB*(255-alpha)+tB*alpha)/255u;
      const uint16_t w=alpha*3u>255u?255u:alpha*3u;
      bgR=(bgR*(255-w)+mR*w)/255u;bgG=(bgG*(255-w)+mG*w)/255u;bgB=(bgB*(255-w)+mB*w)/255u;
    }
    SEGMENT.setPixelColorXY(x,y,RGBW32((uint8_t)bgR,(uint8_t)bgG,(uint8_t)bgB,0));
  }
}


static uint32_t hbnfCelHash(uint32_t x){x^=x>>16;x*=0x7feb352dU;x^=x>>15;x*=0x846ca68bU;x^=x>>16;return x;}
static void hbnfCelFx(uint32_t t,uint8_t sparks,bool burst,uint8_t matrixBrightness,uint8_t env) {
  const uint8_t outputScale=hbnf_brightness::outputScale(matrixBrightness);
  const uint32_t bucket=t/50u;
  for(uint8_t i=0;i<sparks;i++) {
    const uint32_t h=hbnfCelHash(bucket*131u+i*977u+7u);
    const uint8_t x=(uint8_t)(h%32u),y=(uint8_t)((h>>5)%16u);
    const uint32_t c0=SEGMENT.getPixelColorXY(x,y);
    if(((uint16_t)R(c0)+G(c0)+B(c0))>150u)continue;
    CRGB c;
    const uint8_t kind=(uint8_t)((h>>11)&3u);
    if(kind==0)c=CRGB(255,190,40);else if(kind==1)c=CRGB(255,255,255);else c=CHSV((uint8_t)((h>>13)+t/30u),170,255);
    const uint8_t life=(uint8_t)(255u-((t%80u)*255u/80u));
    const uint16_t lv=(uint16_t)life*env/255u;
    const Rgb8 sc=hbnf_brightness::scaleOutputPixel(Rgb8((uint8_t)(c.r*lv/255u),(uint8_t)(c.g*lv/255u),(uint8_t)(c.b*lv/255u)),Rgb8(255,255,255),outputScale);
    SEGMENT.setPixelColorXY(x,y,RGBW32(sc.r,sc.g,sc.b,0));
  }
  if(burst) {
    const uint32_t tb=t%1500u;
    const float rad=(float)tb*0.022f;
    const uint8_t fade=(uint8_t)(255u-tb*255u/1500u);
    for(uint8_t y=0;y<16;y++)for(uint8_t x=0;x<32;x++) {
      const float dx=(float)x-15.5f,dy=((float)y-7.5f)*1.6f;
      const float d=sqrtf(dx*dx+dy*dy);
      const float e=d>rad?d-rad:rad-d;
      if(e<1.3f) {
        const uint32_t c0=SEGMENT.getPixelColorXY(x,y);
        const uint16_t add=(uint16_t)((1.3f-e)*190.0f)*fade/255u;
        const uint16_t r=R(c0)+add,g=G(c0)+add*3u/4u,b=B(c0)+add/3u;
        const Rgb8 sc=hbnf_brightness::scaleOutputPixel(Rgb8((uint8_t)(r>255u?255u:r),(uint8_t)(g>255u?255u:g),(uint8_t)(b>255u?255u:b)),Rgb8(255,255,255),outputScale);
        SEGMENT.setPixelColorXY(x,y,RGBW32(sc.r,sc.g,sc.b,0));
      }
    }
  }
}
static bool hbnfRenderCelebration(uint8_t matrixBrightness) {
  const uint32_t now=millis();
  uint8_t type,pc;uint32_t start;char l1[14]{},l2[14]{};uint8_t font=0;
  uint32_t t;bool hot;uint32_t dwell;
  portENTER_CRITICAL(&hbnfLiveMux);
  type=hbnfCel.type;pc=hbnfCel.pageCount;start=hbnfCel.startMs;
  portEXIT_CRITICAL(&hbnfLiveMux);
  if(!type||!pc)return false;
  t=(uint32_t)(now-start);
  const uint32_t aceMs=90000u,hotMs=150000u,winMs=2700000u;
  if(type==1&&t>=aceMs){portENTER_CRITICAL(&hbnfLiveMux);hbnfCel.type=0;portEXIT_CRITICAL(&hbnfLiveMux);return false;}
  if(type==2&&t>=winMs){portENTER_CRITICAL(&hbnfLiveMux);hbnfCel.type=0;portEXIT_CRITICAL(&hbnfLiveMux);return false;}
  hot=(type==1)||t<hotMs;
  dwell=hot?2700u:5200u;
  const uint8_t page=(uint8_t)((t/dwell)%pc);const uint32_t pe=t%dwell,pleft=dwell-pe;
  portENTER_CRITICAL(&hbnfLiveMux);
  strlcpy(l1,hbnfCel.l1[page],sizeof(l1));strlcpy(l2,hbnfCel.l2[page],sizeof(l2));font=hbnfCel.font[page];
  portEXIT_CRITICAL(&hbnfLiveMux);
  uint8_t seq=255;
  if(t<700u)seq=(uint8_t)(t*255u/700u);
  if(type==1&&aceMs-t<900u){const uint8_t o=(uint8_t)((aceMs-t)*255u/900u);if(o<seq)seq=o;}
  if(!hot)seq=(uint8_t)((uint16_t)seq*130u/255u);
  uint8_t reveal=255;bool exiting=false;
  if(pe<450u)reveal=(uint8_t)(pe*255u/450u);else if(pleft<450u){reveal=(uint8_t)(pleft*255u/450u);exiting=true;}
  // Gold text that breathes toward white; calmer breathing in the chill phase.
  const uint32_t per=hot?900u:2600u;
  const uint8_t ph=(uint8_t)((t%per)*255u/per);const uint8_t tri=ph<128u?(uint8_t)(ph*2u):(uint8_t)((255u-ph)*2u);
  hbnfFlowTint=Rgb8(255,(uint8_t)(190u+(uint16_t)tri*65u/255u),(uint8_t)(60u+(uint16_t)tri*195u/255u));
  hbnfFlowComposite(l1,l2,font,reveal,exiting,seq,matrixBrightness);
  hbnfFlowTint=Rgb8(255,255,255);
  const uint8_t env=(uint8_t)((uint16_t)seq*(hot?255u:150u)/255u);
  hbnfCelFx(t,type==1?64u:(hot?40u:4u),type==1||hot,matrixBrightness,env);
  return true;
}

static void hbnfRenderLiveOverlay(uint8_t matrixBrightness) {
  if(hbnfRenderCelebration(matrixBrightness))return;
  const uint32_t now=millis();
  bool active;uint8_t count,pageCount;char label[5]{},l1[14]{},l2[14]{};uint8_t pageFont=0,hi=0;uint16_t pageDwell=0;uint32_t lastSeen,start,duration;uint8_t page=0;uint32_t pageElapsed=0;
  portENTER_CRITICAL(&hbnfLiveMux);
  if(hbnfLive.displayPending&&hbnfLive.active&&hbnfLive.count&&(uint32_t)(now-hbnfLive.lastSeenMs)<120000u) {
    hbnfLive.overlayStartMs=now;hbnfLive.displayPending=false;
  }
  active=hbnfLive.active;count=hbnfLive.count;pageCount=hbnfLive.pageCount;
  strlcpy(label,hbnfLive.label,sizeof(label));lastSeen=hbnfLive.lastSeenMs;start=hbnfLive.overlayStartMs;duration=hbnfLive.overlayDurationMs;
  if(active&&count&&pageCount&&duration) {
    pageElapsed=(uint32_t)(now-start);
    if(strcmp(label,"TAGS")==0){uint32_t tot=0;for(uint8_t q=0;q<pageCount;q++)tot+=hbnfLive.pageDwellMs[q];if(tot)pageElapsed%=tot;}
    while(page+1u<pageCount&&pageElapsed>=hbnfLive.pageDwellMs[page]){pageElapsed-=hbnfLive.pageDwellMs[page];page++;}
    pageDwell=hbnfLive.pageDwellMs[page];
    strlcpy(l1,hbnfLive.pgL1[page],sizeof(l1));strlcpy(l2,hbnfLive.pgL2[page],sizeof(l2));pageFont=hbnfLive.pgFont[page];hi=hbnfLive.pgHi[page];
  }
  portEXIT_CRITICAL(&hbnfLiveMux);
  if(!active||!count||(uint32_t)(now-lastSeen)>=120000u||!duration||(uint32_t)(now-start)>=duration)return;
  const uint32_t elapsed=(uint32_t)(now-start);
  const uint32_t remainingSeq=duration>elapsed?duration-elapsed:0u;
  // Sequence envelope: the background animation ducks in, holds, then recovers.
  const uint32_t duckIn=800u,duckOut=900u;
  uint8_t seq=255;
  if(elapsed<duckIn)seq=(uint8_t)(elapsed*255u/duckIn);
  if(remainingSeq<duckOut){const uint8_t o=(uint8_t)(remainingSeq*255u/duckOut);if(o<seq)seq=o;}
  {const uint16_t s2=(uint16_t)seq*seq/255u;const uint16_t s3=(uint16_t)(s2*3u+(uint16_t)seq*1u)/4u;seq=(uint8_t)(s3>255u?255u:s3);}
  // Page envelope: each page flows in, holds, then flows out ahead of the next page.
  const uint32_t pageIn=450u,pageOut=450u;
  uint8_t reveal=255;bool exiting=false;
  const uint32_t pageLeft=pageDwell>pageElapsed?pageDwell-pageElapsed:0u;
  if(pageElapsed<pageIn)reveal=(uint8_t)(pageElapsed*255u/pageIn);
  else if(pageLeft<pageOut){reveal=(uint8_t)(pageLeft*255u/pageOut);exiting=true;}
  if(page+1u>=pageCount&&remainingSeq<pageOut){reveal=(uint8_t)(remainingSeq*255u/pageOut);exiting=true;}
  hbnfHiRows=hi;hbnfFlowComposite(l1,l2,pageFont,reveal,exiting,seq,matrixBrightness);hbnfHiRows=0;
}

static bool hbnfAcceptLiveSnapshot(JsonObjectConst root) {
  const char* schema=root["schema"]|"";
  if(strcmp(schema,"hbnf-live-v1")!=0)return false;
  const bool active=root["active"]|false;
  const char* label=root["label"]|"";
  const uint32_t acePotValue=root["acePot"]|0;
  if(acePotValue>9999)return false;
  const uint16_t acePot=(uint16_t)acePotValue;
  JsonArrayConst input=root["entries"].as<JsonArrayConst>();
  HbnfLiveSnapshot next{};
  next.active=active;next.acePot=acePot;
  if(active) {
    const bool isAce=strcmp(label,"ACE")==0,isWin=strcmp(label,"WIN")==0;
    if(isAce||isWin) {
      if(input.isNull()||input.size()==0||input.size()>6)return false;
      HbnfCelebration cel{};cel.type=isAce?1:2;uint32_t sig=cel.type;
      auto add=[&](const char* a,const char* b){if(cel.pageCount>=12)return;strlcpy(cel.l1[cel.pageCount],a,sizeof(cel.l1[0]));strlcpy(cel.l2[cel.pageCount],b,sizeof(cel.l2[0]));cel.font[cel.pageCount]=hbnfLivePickFont(a,b);cel.pageCount++;};
      if(isAce)add("ACE!","");else add("WINNERS","");
      char payouts[6][8]{};uint8_t np=0;
      for(JsonVariantConst entry:input) {
        if(!entry.is<const char*>())return false;
        const char* text=entry.as<const char*>();size_t n=strlen(text);if(!n||n>63)return false;
        for(size_t i=0;i<n;i++){const char ch=text[i];sig=sig*131u+(uint8_t)ch;if(!((ch>='A'&&ch<='Z')||(ch>='a'&&ch<='z')||(ch>='0'&&ch<='9')||ch==' '||ch=='/'||ch=='-'||ch=='+'||ch=='.'||ch=='?'||ch=='$'||ch=='\''||ch=='#'))return false;}
        char nm[64]{},sc[8]{};const char* ls=strrchr(text,' ');size_t nl=ls?(size_t)(ls-text):n;if(nl>=sizeof(nm))nl=sizeof(nm)-1;memcpy(nm,text,nl);nm[nl]=0;if(ls)strlcpy(sc,ls+1,sizeof(sc));
        char* sl=strchr(nm,'/');
        if(sl){*sl=0;char a[14]{},b[14]{};hbnfLiveFitName(nm,a,sizeof(a));hbnfLiveFitName(sl+1,b,sizeof(b));add(a,b);}
        else{char a[14]{};hbnfLiveFitName(nm,a,sizeof(a));add(a,"");}
        if(isWin&&np<6)strlcpy(payouts[np++],sc,sizeof(payouts[0]));
      }
      if(isAce){add("ACE!","");add("HOLE IN","ONE");}
      else for(uint8_t i=0;i<np;i++)if(payouts[i][0])add(payouts[i],"");
      cel.sig=sig;
      portENTER_CRITICAL(&hbnfLiveMux);
      if(hbnfCel.type!=cel.type||hbnfCel.sig!=cel.sig){cel.startMs=millis();hbnfCel=cel;}
      hbnfLive.active=false;hbnfLive.displayPending=false;
      portEXIT_CRITICAL(&hbnfLiveMux);
      return true;
    }
    if(strcmp(label,"F9")!=0&&strcmp(label,"B9")!=0&&strcmp(label,"GLOW")!=0&&strcmp(label,"TAGS")!=0)return false;
    if(input.isNull()||input.size()==0||input.size()>20)return false;
    strlcpy(next.label,label,sizeof(next.label));
    for(JsonVariantConst entry:input) {
      if(!entry.is<const char*>())return false;
      const char* text=entry.as<const char*>();size_t n=strlen(text);
      if(!n||n>63)return false;
      for(size_t i=0;i<n;i++) {
        const char ch=text[i];
        if(!((ch>='A'&&ch<='Z')||(ch>='a'&&ch<='z')||(ch>='0'&&ch<='9')||ch==' '||ch=='/'||ch=='-'||ch=='+'||ch=='.'||ch=='?'||ch=='$'||ch=='\''))return false;
      }
      strlcpy(next.entries[next.count++],text,sizeof(next.entries[0]));
    }
    // Pages: header, one or two pages per entry, footer. Full names, stock single-stroke fonts, never scrolls.
    next.pageCount=0;
    const bool isTags=strcmp(label,"TAGS")==0;
    JsonArrayConst winArr=root["win"].as<JsonArrayConst>();
    if(isTags) {
      for(uint8_t i=0;i<next.count;i+=2) {
        char a[14]{},b[14]{};hbnfLiveTagLine(next.entries[i],a,sizeof(a));
        if(i+1u<next.count)hbnfLiveTagLine(next.entries[i+1u],b,sizeof(b));
        hbnfLiveAddPage(next,a,b);
        uint8_t hm=0;for(JsonVariantConst wv:winArr){const uint32_t wi=wv|99u;if(wi==i)hm|=1u;else if(wi==(uint32_t)i+1u)hm|=2u;}
        next.pgHi[next.pageCount-1u]=hm;next.pageDwellMs[next.pageCount-1u]=hm?3200u:2000u;
      }
    }
    for(uint8_t i=0;i<next.count&&!isTags;i++) {
      char nm[64]{},sc[8]{};
      const char* e=next.entries[i];const char* ls=strrchr(e,' ');
      size_t nl=ls?(size_t)(ls-e):strlen(e);if(nl>=sizeof(nm))nl=sizeof(nm)-1;
      memcpy(nm,e,nl);nm[nl]=0;if(ls)strlcpy(sc,ls+1,sizeof(sc));
      char* sl=strchr(nm,'/');
      if(sl) {
        *sl=0;char a[14]{},b[14]{};hbnfLiveFitName(nm,a,sizeof(a));hbnfLiveFitName(sl+1,b,sizeof(b));
        hbnfLiveAddPage(next,a,b);
        hbnfLiveAddPage(next,sc,"");
      } else {
        char a[14]{};hbnfLiveFitName(nm,a,sizeof(a));
        hbnfLiveAddPage(next,a,sc);
      }
    }
    if(strcmp(label,"GLOW")!=0&&!isTags){char pot[8]{};if(next.acePot>0)snprintf(pot,sizeof(pot),"$%u",(unsigned)next.acePot);else strlcpy(pot,"N/A",sizeof(pot));hbnfLiveAddPage(next,"ACE POT",pot);}
    if(!isTags)next.pageDwellMs[next.pageCount-1u]=5500u;
    uint32_t cycleMs=0;for(uint8_t i=0;i<next.pageCount;i++)cycleMs+=next.pageDwellMs[i];
    next.overlayDurationMs=isTags?2400000u:cycleMs;
  } else {
    if(!input.isNull()&&input.size()>0)return false;
  }
  next.lastSeenMs=millis();
  const uint32_t now=millis();
  portENTER_CRITICAL(&hbnfLiveMux);
  hbnfCel.type=0;
  bool changed=hbnfLive.active!=next.active||hbnfLive.acePot!=next.acePot||strcmp(hbnfLive.label,next.label)!=0||hbnfLive.count!=next.count;
  if(!changed)for(uint8_t i=0;i<next.count;i++)if(strcmp(hbnfLive.entries[i],next.entries[i])!=0){changed=true;break;}
  const bool recovered=hbnfLive.active&&(uint32_t)(now-hbnfLive.lastSeenMs)>=120000u;
  next.overlayStartMs=changed?now:hbnfLive.overlayStartMs;
  next.displayPending=active&&(changed||recovered||hbnfLive.displayPending||!hbnfLive.active);
  if(!changed){next.overlayDurationMs=hbnfLive.overlayDurationMs;memcpy(next.pageDwellMs,hbnfLive.pageDwellMs,sizeof(next.pageDwellMs));next.pageCount=hbnfLive.pageCount;}
  hbnfLive=next;
  portEXIT_CRITICAL(&hbnfLiveMux);
  return true;
}
// AI: end

// Adaptive pacing guard. The render path times real frame periods per variant;
// a kernel that cannot hold the minimum frame rate once its transition has
// finished is added to the exclusion mask and the scheduler rerolls immediately.
static constexpr uint32_t HBNF_PACING_MAX_FRAME_MS=70u;   // g159: below 14 FPS = too slow (music frames of 40-55 ms were benching looks every few seconds)
static constexpr uint16_t HBNF_PACING_MIN_FRAMES=20u;
static volatile bool hbnfRerollRequested=false;static volatile uint16_t hbnfDarkFires=0,hbnfLensLum=0,hbnfFsumDbg=0;
static volatile bool hbnfQuickNext=false;
static volatile int8_t hbnfPinKernel=-1;
static volatile bool hbnfSubjectsOn=true; static float hbnfLookInten=0.5f;
// g137 jump recorder (debug): records only frames whose change is far above the recent mean, with the context needed to name the cause
struct HbnfJr{ uint32_t ms; uint8_t dF,dK,dt,kern,fl,arch,rr,rsv; };
static HbnfJr* hbnfJrBuf=nullptr; static uint8_t hbnfJrN=0; static uint16_t hbnfJrTot=0; static uint8_t* hbnfJrPF=nullptr; static uint8_t* hbnfJrPK=nullptr;
static volatile uint8_t hbnfFrmOn=0; static uint8_t hbnfTap[4][3]; static uint8_t hbnfTapWV[3];
#define HBNF_TAP(k,b) do{ if(hbnfFrmOn){ const uint8_t* tb_=(b); hbnfTap[k][0]=tb_[48]; hbnfTap[k][1]=tb_[816]; hbnfTap[k][2]=tb_[1488]; } }while(0)
static volatile uint8_t hbnfJrOn=0; static float hbnfJrDL=0.0f; static uint32_t hbnfJrLast=0; static float hbnfJrMeanF=2.0f,hbnfJrMeanK=2.0f; static volatile uint16_t hbnfPartFires=0,hbnfVarChanges=0;
static volatile bool hbnfAutoOn=false; static float hbnfAutoResp=50.0f,hbnfAutoEnergy=65.0f,hbnfAutoSpeed=1.0f;
// g89 input normalizer: keeps the spectrum the animations see in the calibrated range at any speaker volume or WLED AGC mode
static float hbnfInGain=1.0f,hbnfInPeak=0.0f;
// g97: a flat saturated broadband frame (about every bin at full scale) is a glitch or impulse, not music: it is dropped, never amplified or learned from.
__attribute__((noinline)) static bool hbnfZq(float dt,const uint8_t* f){ static float zT=0.0f; uint16_t s=0; for(uint8_t i=0;i<16;i++)s+=f[i]; if(s)zT=0.0f; else zT+=dt; return zT>0.4f; }
__attribute__((noinline)) static bool hbnfAllZero(const uint8_t* f){ uint16_t s=0; for(uint8_t i=0;i<16;i++)s+=f[i]; return s==0; }
static bool hbnfFlatBurst(const uint8_t* f){ uint8_t hi=0; for(uint8_t i=0;i<16;i++) if(f[i]>=200u) hi++; return hi>=12u || (f[1]>=254u && f[8]*3u>=f[1] && f[14]*3u>=f[1] && f[5]*3u>=f[1]); }
static void hbnfInTrack(const uint8_t* f,float dt){ if(dt<=0.0f||dt>0.5f)dt=0.03f; if(hbnfFlatBurst(f))return; float sm=0; for(uint8_t i=0;i<16;i++)sm+=f[i]; sm*=hbnfInGain;
  hbnfInPeak+=(sm-hbnfInPeak)*(1.0f-expf(-dt/(sm>hbnfInPeak?0.25f:9.0f)));
  // g97: the normalizer only attenuates loud sources (never boosts): boosting a quiet room made noise as explosive as loud music and erased dynamics
  if(hbnfInPeak>60.0f){ float want=1400.0f/(hbnfInPeak/hbnfInGain); if(want<0.08f)want=0.08f; if(want>1.0f)want=1.0f; hbnfInGain+=(want-hbnfInGain)*(1.0f-expf(-dt/2.5f)); }
  else hbnfInGain+=(1.0f-hbnfInGain)*(1.0f-expf(-dt/6.0f)); }
static void hbnfInApply(const uint8_t* in,uint8_t* out){ if(hbnfFlatBurst(in)){ for(uint8_t i=0;i<16;i++)out[i]=0; return; } for(uint8_t i=0;i<16;i++){ float v=in[i]*hbnfInGain+0.5f; out[i]=(uint8_t)(v>255.0f?255.0f:v); } }
static uint8_t hbnfDbgFft[16]; static float hbnfDbgFlux[5]; static float hbnfDbgMus=0.0f,hbnfDbgBpm=0.0f,hbnfDrive=0.0f,hbnfDbgNov=0.0f; static volatile bool hbnfAudioTime=true;
static float hbnfDriveS=0.0f; static inline float hbnfSpd(){ return hbnfAudioTime?(hbnfLayOn?(0.03f+0.55f*hbnfDriveS):(0.03f+1.05f*hbnfDrive)):1.0f; }   // g133: layers on = slow, heavily smoothed speed (no tempo-like surges)
static inline float hbnfClampF(float v,float a,float b){return v<a?a:(v>b?b:v);}
// g63: per-kernel subject archetype (255 = kernel already has its own subject) and beat-layer depth.
static inline uint8_t hbnfArchOf(uint8_t k){ static const uint8_t A[28]={3,255,1,255,255,255,255,255,4,255,0,2,255,4,255,255,255,0,0,1,3,255,3,255,255,255,255,2}; return k<28?A[k]:255; }
static inline float hbnfBeatDepthMul(uint8_t k){ if(hbnfArchOf(k)!=255)return hbnfArchOf(k)==3?0.55f:0.15f; // subject kernels carry their own onset coupling
  static const uint32_t WEAK=(1u<<0)|(1u<<2)|(1u<<4)|(1u<<5)|(1u<<6)|(1u<<7)|(1u<<8)|(1u<<13)|(1u<<15)|(1u<<16)|(1u<<26); // measured weakest audio coupling in the g65 live sweep
  static const uint32_t BLOB=(1u<<3)|(1u<<9)|(1u<<25);
  if(k<28&&((BLOB>>k)&1u))return 0.40f; if(k<28&&((WEAK>>k)&1u))return 0.85f; return 0.45f; }
// g63: Auto picks by subject type: rhythmic mid-tempo -> blobs/rings, fast/loud -> geometry, sustained/quiet -> ribbons/lava/aurora/embers.
static uint8_t hbnfRecentK[8]; static uint8_t hbnfRecentN=0;
static uint8_t hbnfAutoKernel(uint8_t cand,uint32_t now,float bpm,float conf,float en,uint8_t vibe){
  static const uint8_t RH[]={3,9,25,10,18,17,8,4,14,0}; static const uint8_t FA[]={7,24,6,4,0,13,20,22,1,16}; static const uint8_t AT[]={5,12,2,19,11,27,26,23,21,15};
  const uint8_t* P=AT; uint8_t n=10;
  // vibe (the music reader's verdict) picks the family; a confident tempo can override it
  if(vibe==2||vibe==3)P=FA; else if(vibe==1)P=RH;
  if(conf>0.45f){ if(bpm>=140.0f)P=FA; else if(bpm>=85.0f)P=RH; else P=AT; }
  if(en>0.8f)P=FA;
  const uint32_t slow=hbnf::slowKernelMask();
  auto ok=[&](uint8_t k){ if((slow>>k)&1u)return false; for(uint8_t i=0;i<hbnfRecentN;i++)if(hbnfRecentK[i]==k)return false; return true; };
  uint8_t pick=255;
  for(uint8_t i=0;i<n;i++)if(P[i]==cand&&ok(cand)){pick=cand;break;}
  if(pick==255){ const uint8_t off=(uint8_t)((now*2654435761u)>>24)%n; for(uint8_t j=0;j<n;j++){ const uint8_t k=P[(off+j)%n]; if(ok(k)){pick=k;break;} } }
  if(pick==255)pick=cand;
  if(hbnfRecentN<6)hbnfRecentK[hbnfRecentN++]=pick; else { memmove(hbnfRecentK,hbnfRecentK+1,5); hbnfRecentK[5]=pick; }
  return pick;
}
static volatile int8_t hbnfSynthTrack=-1; static uint32_t hbnfSynthT0=0; static uint8_t hbnfSynthFft[16]; static float hbnfSynthVol=0; static bool hbnfSynthPeak=false;
struct HbnfLatRec{uint32_t us; uint8_t lum,k,sn,h,age,pad;};
static HbnfLatRec* hbnfLatRing=nullptr; static uint32_t hbnfLatN=0; static uint32_t* hbnfRxRing=nullptr; static uint32_t hbnfRxN=0; static uint32_t hbnfRxLastUs=0;
static WiFiUDP hbnfFeedUdp; static bool hbnfFeedOn=false; static uint32_t hbnfFeedMs=0;
static void hbnfFeedPoll(uint32_t now){
  if(!hbnfFeedOn){ if(WLED_CONNECTED) hbnfFeedOn=hbnfFeedUdp.begin(21400); return; }
  uint8_t b[96]; int guard=0;
  while(hbnfFeedUdp.parsePacket()>0 && guard++<64){ int r=hbnfFeedUdp.read(b,96);
    if(r>=8&&b[0]=='H'&&b[1]=='B'&&b[2]=='R'&&b[3]=='S'&&b[4]=='7'&&b[5]=='7'&&b[6]=='1'&&b[7]=='0'){ ESP.restart(); }  // g122: LAN restart for the Opal guard when the web server is deaf
    if(r>=89&&b[0]=='H'&&b[1]=='B'&&b[2]=='F'&&b[3]=='2'){ hbnfSpecExt=true; if(hbnfLay) hbnfLay->extMs=millis(); { uint8_t* sp=hbnfSpecRing(hbnfSpecSeq+1); if(sp){ memcpy(sp,b+4,64); hbnfSpecSeq++; } } memcpy(b+4,b+68,21); b[3]='1'; r=25; }
    if(r>=25&&b[0]=='H'&&b[1]=='B'&&b[2]=='F'&&b[3]=='1'){ memcpy(hbnfSynthFft,b+4,16); float v; memcpy(&v,b+20,4); hbnfSynthVol=v; hbnfSynthPeak=b[24]!=0; hbnfFeedMs=now; hbnfSynthTrack=100; hbnfRxLastUs=micros(); if(hbnfRxRing)hbnfRxRing[hbnfRxN&511u]=hbnfRxLastUs; hbnfRxN++; } }
  if(hbnfSynthTrack==100 && (uint32_t)(now-hbnfFeedMs)>1500u) hbnfSynthTrack=-1;
  if(hbnfSpecExt && (!hbnfLay || (uint32_t)(millis()-hbnfLay->extMs)>8000u)) hbnfSpecExt=false;
}
static inline float hbnfSEnv(float t,float period,float decay,float off=0.0f){ float ph=fmodf(t-off+period*8.0f,period); return expf(-ph*decay); }
static bool hbnfVirt=false,hbnfVirtForce=false,hbnfVirtFake=false; static uint16_t hbnfRealFs=0; static float hbnfRealRv=0.0f;   // g118: rfake = test hook that pretends real sound arrived; rfs/rrv = real mic readings
static bool hbnfVirtDummy=false; static float hbnfVirtSpd[28]={0.53f,0.71f,2.2f,0.74f,0.67f,2.2f,0.71f,2.2f,0.67f,0.7f,1.61f,0.7f,2.15f,0.53f,0.76f,0.9f,1.59f,1.61f,1.41f,2.2f,0.63f,0.46f,0.49f,2.2f,0.71f,0.61f,0.55f,0.71f};   // g114: per-kernel speed equalizer for virtual-music mode (tuned live via JSON vspd); vforce = test switch
 static float hbnfVirtQuietS=0.0f,hbnfVirtLoudS=0.0f; static uint32_t hbnfVirtT0=0;
// g106: "virtual music". In a silent room the whole real pipeline (kernels, beat tracker, lens, stage, subjects, underglow) is driven by a gentle ~78 BPM groove instead of nothing,
// so every look behaves exactly as it does with music. Engages after 1.5 s of exact mic silence, hands back to the mic 0.25 s after real sound appears.
static void hbnfVirtFill(uint32_t now){
  // g108: calm "breathing" groove. Rounded pulses (rise ~0.7 s, no sharp attacks, no hats/snares) at slow, uneven periods so the real kernels get something to follow without any jumpiness.
  const float t=(float)(now-hbnfVirtT0)*0.001f; float v[16]; for(int i=0;i<16;i++)v[i]=0.12f; const float lvl=1.55f;
  auto pls=[](float tt,float per,float off){ float c=0.5f+0.5f*cosf(6.2832f*(tt-off)/per); return c*c*c; };
  const float pb=pls(t,4.8f,0.0f), pm=pls(t,6.4f,2.2f), ph=pls(t,8.6f,4.0f);
  const float a=0.40f+0.22f*sinf(t*0.21f), b=0.36f+0.20f*sinf(t*0.145f+1.0f), c=0.32f+0.18f*sinf(t*0.093f+2.0f);
  v[0]=a*0.5f+pb*0.36f; v[1]=a*0.6f+pb*0.42f; v[2]=a*0.5f+pb*0.30f; v[3]=a*0.3f+pb*0.14f;
  v[4]=b*0.5f+pm*0.26f; v[5]=b*0.6f+pm*0.32f; v[6]=b*0.5f+pm*0.28f; v[7]=c*0.5f+pm*0.25f; v[8]=c*0.5f+pm*0.15f; v[9]=c*0.4f; v[10]=c*0.35f;
  for(int i=11;i<16;i++) v[i]=0.06f; (void)ph;
  const float k=0.0f;
  float vol=0.0f; for(int i=0;i<16;i++){ float x=v[i]*lvl; if(x>1.0f)x=1.0f; if(x<0.0f)x=0.0f; hbnfSynthFft[i]=(uint8_t)(x*255.0f); vol+=x; }
  hbnfSynthVol=vol/16.0f*255.0f*1.6f; if(hbnfSynthVol>255.0f)hbnfSynthVol=255.0f; hbnfSynthPeak=k>0.85f;
}
static void hbnfSynthFill(uint32_t now){ if(hbnfSynthTrack==100) return; // deterministic test music for tuning: drives the real audio pipeline with no sound in the room
  const float t=(float)(now-hbnfSynthT0)*0.001f; float v[16]; for(int i=0;i<16;i++)v[i]=0.04f; float pk=0.0f;
  switch(hbnfSynthTrack){
   case 0:{ const float bt=60.0f/124.0f; const float sec=fmodf(t,bt*128.0f)/(bt*32.0f); const bool brk=sec>=3.0f&&sec<3.25f; const float k=brk?0.0f:hbnfSEnv(t,bt,15.0f);
     const float hat=(sec>=1.0f)?hbnfSEnv(t,bt,38.0f,bt*0.5f):0.0f; const float clap=(sec>=1.0f)?hbnfSEnv(t,bt*2.0f,26.0f,bt):0.0f;
     const float bass=brk?0.0f:0.55f*hbnfSEnv(t,bt*0.5f,3.5f); const float arp=(sec>=2.0f)?hbnfSEnv(t,bt*0.25f,12.0f):0.0f; const int an=(int)(t/(bt*0.25f))%4; const float pad=0.30f+0.25f*sinf(t*0.7f);
     v[0]=k*0.95f+bass*0.5f; v[1]=k*0.9f+bass*0.7f; v[2]=k*0.5f+bass*0.6f; v[3]=bass*0.5f+k*0.2f; v[4]=pad*0.6f; v[5]=pad*0.7f; v[6]=pad*0.5f+clap*0.4f; v[7]=clap*0.7f+arp*(an==0?0.7f:0.1f); v[8]=clap*0.8f+arp*(an==1?0.8f:0.1f); v[9]=clap*0.6f+arp*(an==2?0.7f:0.1f); v[10]=arp*(an==3?0.8f:0.1f)+clap*0.4f; v[11]=hat*0.5f+arp*0.2f; v[12]=hat*0.8f; v[13]=hat*0.9f; v[14]=hat*0.7f; v[15]=hat*0.5f; pk=k; break; }
   case 1:{ const float bt=60.0f/80.0f; const float k=hbnfSEnv(t,bt*2.0f,5.0f)*(fmodf(t,bt*8.0f)<bt*7.0f?1.0f:0.0f); const float sn=hbnfSEnv(t,bt*2.0f,9.0f,bt); const float sub=0.4f+0.3f*sinf(t*0.9f);
     v[0]=k*1.0f+sub*0.5f; v[1]=k*0.95f+sub*0.6f; v[2]=k*0.7f+sub*0.4f; v[3]=k*0.4f; v[4]=sn*0.3f; v[5]=sn*0.4f; v[6]=sn*0.5f; v[7]=sn*0.4f; v[8]=sn*0.3f; v[9]=0.08f; v[10]=0.08f; pk=k; break; }
   case 2:{ const float a=0.35f+0.3f*sinf(t*0.25f), b=0.35f+0.3f*sinf(t*0.17f+1.0f), c=0.3f+0.25f*sinf(t*0.11f+2.0f);
     v[1]=a*0.5f; v[2]=a*0.7f; v[3]=a*0.5f; v[4]=b*0.7f; v[5]=b*0.8f; v[6]=b*0.6f; v[7]=c*0.6f; v[8]=c*0.5f; v[10]=c*0.4f*(0.5f+0.5f*sinf(t*1.3f)); v[12]=0.2f*(0.5f+0.5f*sinf(t*2.1f)); v[13]=0.15f*(0.5f+0.5f*sinf(t*1.7f)); break; }
   default:{ const float bt=60.0f/174.0f; const float k=hbnfSEnv(t,bt*2.0f,18.0f)+hbnfSEnv(t,bt*2.0f,18.0f,bt*1.5f); const float sn=hbnfSEnv(t,bt*2.0f,22.0f,bt); const float hat=hbnfSEnv(t,bt*0.5f,45.0f); const float bass=0.5f*(0.5f+0.5f*sinf(t*3.0f));
     v[0]=k*0.9f+bass*0.6f; v[1]=k*0.8f+bass*0.8f; v[2]=bass*0.7f+k*0.3f; v[3]=bass*0.4f; v[5]=sn*0.5f; v[6]=sn*0.8f; v[7]=sn*0.8f; v[8]=sn*0.6f; v[9]=0.3f*hat+sn*0.3f; v[10]=hat*0.5f; v[11]=hat*0.7f; v[12]=hat*0.9f; v[13]=hat*0.9f; v[14]=hat*0.8f; v[15]=hat*0.7f; pk=k; break; } }
  float vol=0.0f; for(int i=0;i<16;i++){ float x=v[i]; if(x>1.0f)x=1.0f; if(x<0.0f)x=0.0f; hbnfSynthFft[i]=(uint8_t)(x*255.0f); vol+=x; }
  hbnfSynthVol=vol/16.0f*255.0f*1.6f; if(hbnfSynthVol>255.0f)hbnfSynthVol=255.0f; hbnfSynthPeak=pk>0.85f;
  if((uint32_t)(now-hbnfSynthT0)>1200000u)hbnfSynthTrack=-1; // safety: back to the microphone after 20 minutes
}

static uint32_t hbnfPacingEmaQ8=0,hbnfPacingLastMs=0,hbnfPacingSig=0;
static uint16_t hbnfPacingFrames=0;
static uint8_t hbnfPacingQuarantined=0;
static uint8_t hbnfGenLevel=0;
static uint16_t hbnfKernelEmaQ4[28]={0}; // last measured frame time per kernel, ms*16 (0 = unmeasured)
static uint32_t hbnfKernelUsQ4[28]={0}; // g93: kernel render time EMA, us*16
static uint32_t hbnfProbeLastMs=0; static uint8_t hbnfProbeNext=0;
static constexpr uint8_t HBNF_PACING_MAX_QUARANTINE=12u; // at least 16 of 28 kernels always stay in rotation
__attribute__((noinline)) static void hbnfPacingRebuildMask(){
  uint32_t mask=0;
  for(uint8_t n=0;n<HBNF_PACING_MAX_QUARANTINE;n++){
    int8_t worst=-1;uint16_t worstV=(uint16_t)(HBNF_PACING_MAX_FRAME_MS*16u);
    for(uint8_t k=0;k<28u;k++){
      if((mask>>k)&1u)continue;
      if(hbnfKernelEmaQ4[k]>worstV){worstV=hbnfKernelEmaQ4[k];worst=(int8_t)k;}
    }
    if(worst<0)break;
    mask|=(1u<<(uint8_t)worst);
  }
  hbnf::slowKernelMask()=mask;
  hbnfPacingQuarantined=(uint8_t)__builtin_popcount(mask);
}
__attribute__((noinline)) static void hbnfProbe(uint32_t nowMs){if(nowMs-hbnfProbeLastMs<=90000u)return;hbnfProbeLastMs=nowMs;const uint32_t m=hbnf::slowKernelMask();if(m){for(uint8_t i=0;i<28u;i++){const uint8_t k=(uint8_t)((hbnfProbeNext+i)%28u);if((m>>k)&1u){hbnfKernelEmaQ4[k]=0;hbnfProbeNext=(uint8_t)((k+1u)%28u);hbnfPacingRebuildMask();break;}}}}
static void hbnfPacingObserve(uint32_t sig,uint8_t mix,uint8_t kernel,uint32_t nowMs){
  hbnfProbe(nowMs);
  const uint32_t dt=nowMs-hbnfPacingLastMs; hbnfPacingLastMs=nowMs;
  if(sig!=hbnfPacingSig){hbnfPacingSig=sig;hbnfPacingFrames=0;hbnfPacingEmaQ8=0;return;}
  if(mix!=255u||dt>400u){hbnfPacingFrames=0;hbnfPacingEmaQ8=0;return;}
  const uint32_t q=dt<<8;
  hbnfPacingEmaQ8=hbnfPacingFrames==0?q:(hbnfPacingEmaQ8*7u+q)/8u;
  if(hbnfPacingFrames<60000u)hbnfPacingFrames++;
  if(hbnfPacingFrames>=HBNF_PACING_MIN_FRAMES && kernel<28u){
    const uint32_t v=hbnfPacingEmaQ8>>4;
    hbnfKernelEmaQ4[kernel]=(uint16_t)(v>65535u?65535u:v);
    if((hbnfPacingFrames&31u)==0u)hbnfPacingRebuildMask();
    if(hbnfPacingEmaQ8>(HBNF_PACING_MAX_FRAME_MS<<8)){
      hbnfPacingRebuildMask();
      hbnfRerollRequested=true;hbnfPacingFrames=0;hbnfPacingEmaQ8=0;
    }
  }
}
static volatile uint32_t hbnfStageUs=0;   // g159: layer-stage cost (us, smoothed), reported as audio.lay.st
// g160 edge guard: last stage before output. Whatever drew the frame, rows 0-1 and 14-15 may not be brighter or whiter than
// the picture just inside them (rows 2 and 13, three-column neighbourhood), so a top or bottom white bar cannot reach the Matrix.
static uint32_t hbnfEdgeHits=0;
__attribute__((noinline)) static void hbnfEdgeGuard(uint8_t* rgb){
  static const uint8_t E[4][2]={{0,2},{1,2},{14,13},{15,13}};
  for(int e=0;e<4;e++) for(int x=0;x<32;x++){
    int hi=0,lo=0;
    for(int n=(x?x-1:0);n<=(x<31?x+1:31);n++){ const uint8_t* r=rgb+(E[e][1]*32+n)*3; int a=r[0],b=r[0]; for(int j=1;j<3;j++){ if(r[j]>a)a=r[j]; if(r[j]<b)b=r[j]; } if(a>hi)hi=a; if(b>lo)lo=b; }
    uint8_t* p=rgb+(E[e][0]*32+x)*3;
    int v[3]={p[0],p[1],p[2]}, mn=v[0], mx=v[0]; for(int j=1;j<3;j++){ if(v[j]<mn)mn=v[j]; if(v[j]>mx)mx=v[j]; }
    bool hit=false;
    const int white=mn-(lo+40); if(white>0){ for(int j=0;j<3;j++)v[j]-=white; mx-=white; hit=true; }
    const int lim=hi+(hi>>2)+24; if(mx>lim){ for(int j=0;j<3;j++)v[j]=v[j]*lim/mx; hit=true; }
    if(hit){ for(int j=0;j<3;j++)p[j]=(uint8_t)v[j]; hbnfEdgeHits++; }
  }
}
__attribute__((noinline)) static void hbnfStageRun(hbnf::LayerStage* st,uint8_t* rgb,const hbnf::LayerLook& lk,float dt,uint8_t* sc,uint32_t frame){ const uint32_t t0=micros(); st->apply(rgb,hbnfLayOut,lk,dt,sc,frame); const uint32_t u=micros()-t0; hbnfStageUs=(hbnfStageUs*7u+u)/8u; }
class AutoVibe2 {
 public:
  void reset(uint32_t now=0){ mr_.reset(now); last_=now; }
  Vibe update(const AudioFeatures& f,uint32_t now){
    float dt=last_?(float)(uint32_t)(now-last_)*0.001f:0.03f; last_=now; if(dt>0.2f)dt=0.2f; if(dt<0.001f)dt=0.001f;
    hbnf::MusicIn m{f.energyMedium/255.0f,f.lowPressure/255.0f,f.spectralBrightness/255.0f,f.spectralChange/255.0f,f.highDetail/255.0f,f.energySlow/255.0f,f.silenceConfidence/255.0f};
    return (Vibe)mr_.update(m,hbnf::beat(),now,dt);
  }
  Vibe current() const { return (Vibe)mr_.current(); }
  const hbnf::MusicReader& reader() const { return mr_; }
 private:
  hbnf::MusicReader mr_{}; uint32_t last_=0;
};
static bool hbnfPhraseOk(uint32_t now,uint32_t due){
  const hbnf::BeatTracker& b=hbnf::beat();
  if(b.conf<0.5f||b.bpm<60.0f)return true;
  if((uint32_t)(now-due)>6000u)return true;
  return b.lastPhraseMs!=0u&&(uint32_t)(now-b.lastPhraseMs)<120u;
}
class FoundationRuntime {
 public:
  FoundationRuntime() { reset(); }

  void reset() {
    controls_ = Controls{};
    frameNo_ = 0; phaseQ16_ = 0; lastNow_ = 0;
    cachedNow_ = 0xffffffffu; lastAudio_ = AudioFrame{};
    variant_ = VisualVariant{}; previousVariant_ = VisualVariant{};
    nextVariantAt_ = 0; transitionStartAt_ = 0; transitionActive_ = false; configDirtyAt_ = 0;
    hasSelectedVariant_=false;
    configDirty_ = false; vibe_.reset(); expression_.reset();
    vibeFeatures_.reset(); autoVibe_.reset(); resolvedVibe_=VIBE_CHILL; audioFeatures_=AudioFeatures{};
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
    memset(lastFft_,0,sizeof(lastFft_));memset(lastVibeAudioInputFloatBits_,0,sizeof(lastVibeAudioInputFloatBits_));
    lastVibeAudioInputSilent_=true;lastVolumeFloatBits_=0;lastAudioSourcePresent_=false;
#endif
  }

  void initialize(uint32_t seed,uint32_t now) { generator_.reset(seed); chooseVariant(now); previousVariant_=variant_; transitionActive_=false; }

  void tick(uint32_t now) {
    if(hbnfRerollRequested){hbnfRerollRequested=false;chooseVariant(now);}
#if defined(HBNF_PACKET20_DIAGNOSTICS)
    if (!diagnosticMode_ && (int32_t)(now-nextVariantAt_) >= 0) chooseVariant(now);
#else
    if ((int32_t)(now-nextVariantAt_) >= 0 && hbnfPhraseOk(now,nextVariantAt_)) chooseVariant(now);
#endif
    if (configDirty_ && (uint32_t)(now-configDirtyAt_) >= 850u) {
      configNeedsWrite = true; configDirty_ = false;
    }
  }

  void markConfigDirty(uint32_t now) { configDirty_=true; configDirtyAt_=now; }
  void invalidateFrame() { cachedNow_=0xffffffffu; }
  void restoreSettings(uint8_t matrix,uint8_t aux) { controls_.matrixBrightness=matrix; controls_.auxBrightness=aux; }
  void selectVibe(Vibe vibe,uint32_t now) {
    if((uint8_t)vibe>(uint8_t)VIBE_AUTO||controls_.vibe==vibe)return;
    controls_.vibe=vibe;
    if(vibe!=VIBE_AUTO)resolvedVibe_=vibe;
    else {autoVibe_.reset(now);resolvedVibe_=VIBE_CHILL;}
    chooseVariant(now);invalidateFrame();
  }
  Vibe resolvedVibe() const { return resolvedVibe_; }
  void autoWeights(float w[5]) const { for(uint8_t i=0;i<5;i++) w[i]=autoVibe_.reader().weight(i); }

  const CanonicalFrame& frame() {
    const uint32_t now = strip.now;
    if (cachedNow_ == now) return cached_;

    uint32_t dt = lastNow_ ? (now - lastNow_) : 16u;
    if (dt > 100u) dt = 100u;
    lastNow_ = now;

    // Base field travel is ~8.2 seconds per low-word traversal at Motion=50.
    // fieldCoords() uses the high-word epoch as slow spatial/palette drift,
    // preventing an exact short loop while Motion remains the sole time-scale.
    phaseQ16_ = advancePhaseQ16(phaseQ16_,dt*hbnfSpd(),controls_.motion);   // the compose-stage clock is sound-driven too

    if (audioNow_ != now) lastAudio_ = readAudio(now);
    hbnfAutoOn=controls_.vibe==VIBE_AUTO;
    const Vibe nextVibe=controls_.vibe==VIBE_AUTO?autoVibe_.update(audioFeatures_,now):controls_.vibe;
    if(controls_.vibe==VIBE_AUTO && hbnfPinKernel<0 && !transitionActive_){
      hbnfDbgNov=autoVibe_.reader().novelty(); if(hbnfDbgNov>0.12f) novMs_+=dt; else novMs_=0;
      if(!hbnfLayOn && novMs_>700u && (uint32_t)(now-lastNovAt_)>=12000u){ lastNovAt_=now?now:1u; novMs_=0; nextVariantAt_=now; }
    }
    if(hbnfSongEvt){ hbnfSongEvt=false; partHave_=0; }
    if(hbnfPartEvt){ hbnfPartEvt=false; if(hbnfLayOn&&controls_.vibe==VIBE_AUTO&&hbnfPinKernel<0&&!hbnfVirt){ partPend_=true; partDue_=now; partKnown_=hbnfPartKnown; partId_=hbnfPartId; } }
    if(partPend_){ const hbnf::BeatTracker& pb=hbnf::beat(); const bool onDown=hbnfLay&&(uint32_t)(now-hbnfLay->downMs)<70u;
      if(onDown||pb.conf<0.45f||(uint32_t)(now-partDue_)>1300u){ partPend_=false;
        const float inNow=hbnfLay?hbnfLay->out().inten:0.5f; const uint32_t sinceLook=(uint32_t)(now-lastNovAt_);
        if(hasSelectedVariant_&&lastNovAt_&&(sinceLook<50000u||(sinceLook<150000u&&fabsf(inNow-hbnfLookInten)<0.20f))){   // g141: a new look needs a real change of intensity (or 150 s)
          curPart_=partId_; }   // g132: one look per section; a boundary inside the dwell is carried by the slow layer morph only
        else { lastNovAt_=now?now:1u; hbnfLookInten=inNow;
        if(partVar_&&partKnown_&&partId_<6&&((partHave_>>partId_)&1u)) { hbnfPartFires++; applyPartVariant(now,partVar_[partId_]); }
        else { hbnfPartFires++; hbnfQuickNext=true; chooseVariant(now); }
        curPart_=partId_; if(partVar_&&curPart_<6){ partVar_[curPart_]=variant_; partHave_|=(uint8_t)(1u<<curPart_); } } } }
    { static uint32_t vNext=0; if(hbnfVirt&&hbnfPinKernel<0){ if(!vNext)vNext=now+24000u; if((int32_t)(now-vNext)>=0){ vNext=now+24000u; nextVariantAt_=now; } } else vNext=0; }   // g116: quiet-room mode rotates looks every 24 s (own timer)
    if(nextVibe!=resolvedVibe_){
      if(controls_.vibe==VIBE_AUTO){   // Auto: a vibe change is rare, and rides the next phrase-aligned variant change instead of cutting in
        resolvedVibe_=nextVibe; if(!hbnfLayOn && hbnfPinKernel<0 && (uint32_t)(now-lastNovAt_)>=20000u){ lastNovAt_=now?now:1u; nextVariantAt_=now; }
      } else {resolvedVibe_=nextVibe;chooseVariant(now);} }
    // Keep every appearance-defining variant field fixed for the full dwell.
    // The effect clock supplies continuous motion; audio lanes supply continuous response.
    AudioFrame kAud_=lastAudio_;
    if(hbnfLayOn&&hbnfLay){   // g134: kernels ride the layers' sustained envelopes (melody/bass/texture), not attack impulses
      static float eB=0.0f,eM=0.0f,eT=0.0f,eX=0.0f; const float kd=dt>0.1f?0.1f:dt; const float kk=1.0f-expf(-kd/0.8f); const hbnf::LayerOut& LO=hbnfLay->out();
      const float gate=hbnfVirt?0.0f:hbnfClampF(LO.energy/0.12f,0.0f,1.0f);   // g142: near-silence feeds nothing (no noise pops); quiet-room mode decays smoothly instead of freezing stale values
      const float tb=gate*fmaxf(LO.bass*0.9f,(float)lastAudio_.bassBody/255.0f*0.5f), tm=gate*fmaxf(LO.lead*0.9f,LO.bed*0.6f), tt=gate*fmaxf(LO.tex*0.7f,LO.hat*0.2f);
      eB+=(tb-eB)*kk; eM+=(tm-eM)*kk; eT+=(tt-eT)*kk; eX+=(0.35f*(eB+eM+eT)-eX)*kk;
      if(!hbnfVirt){ kAud_.bassPulse=unit8(eB); kAud_.midPulse=unit8(eM); kAud_.treblePulse=unit8(eT); kAud_.transient=unit8(eX); kAud_.peak=false; } }
    cached_ = makeFrame(++frameNo_, phaseQ16_, controls_, kAud_, variant_, previousVariant_, transitionMix(millis()));
    cached_.vibe=resolvedVibe_;
    cached_.vibeAxes=vibeResponse(resolvedVibe_,audioFeatures_);
    cachedNow_ = now;
    return cached_;
  }

  Controls& controls() { return controls_; }
  const Controls& controls() const { return controls_; }
  const AudioFrame& lastAudio() const { return lastAudio_; }
  const AudioFeatures& audioFeaturesNow() const { return audioFeatures_; }
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
  const AudioFeatures& lastAudioFeatures() const { return audioFeatures_; }
  const uint8_t* lastFft() const { return lastFft_; }
  uint32_t lastVolumeFloatBits() const { return lastVolumeFloatBits_; }
  const uint32_t* lastVibeAudioInputFloatBits() const { return lastVibeAudioInputFloatBits_; }
  bool lastVibeAudioInputSilent() const { return lastVibeAudioInputSilent_; }
  bool lastAudioSourcePresent() const { return lastAudioSourcePresent_; }
#endif
  const VisualVariant& variant() const { return variant_; }
  void chooseSceneVariant(uint32_t now) { chooseVariant(now); }
#if defined(HBNF_PACKET20_DIAGNOSTICS)
  void diagnosticBegin() { diagnosticMode_=true; }
  void diagnosticEndAfterRestore(uint32_t now) {
    diagnosticMode_=false;
    nextVariantAt_=now+(uint32_t)variant_.dwellSeconds*1000u;
  }
  bool diagnosticSelectKernel(uint8_t kernel) {
    if(!diagnosticMode_ || kernel>=hbnf::GenerativeV4::EFFECT_COUNT) return false;
    variant_.kernel=kernel;
    variant_.signature=0x504b2000u | kernel;
    transitionActive_=false;
    invalidateFrame();
    return true;
  }
  bool diagnosticActive() const { return diagnosticMode_; }
  bool diagnosticEquivalent(const FoundationRuntime& other) const {
    return memcmp(&controls_,&other.controls_,sizeof(controls_))==0 &&
      frameNo_==other.frameNo_ && phaseQ16_==other.phaseQ16_ && lastNow_==other.lastNow_ &&
      cachedNow_==other.cachedNow_ && memcmp(&cached_,&other.cached_,sizeof(cached_))==0 &&
      memcmp(&lastAudio_,&other.lastAudio_,sizeof(lastAudio_))==0 &&
      memcmp(&variant_,&other.variant_,sizeof(variant_))==0 &&
      memcmp(&previousVariant_,&other.previousVariant_,sizeof(previousVariant_))==0 &&
      memcmp(&generator_,&other.generator_,sizeof(generator_))==0 &&
      memcmp(&vibe_,&other.vibe_,sizeof(vibe_))==0 &&
      memcmp(&expression_,&other.expression_,sizeof(expression_))==0 &&
      memcmp(&vibeFeatures_,&other.vibeFeatures_,sizeof(vibeFeatures_))==0 &&
      memcmp(&autoVibe_,&other.autoVibe_,sizeof(autoVibe_))==0 &&
      memcmp(&audioFeatures_,&other.audioFeatures_,sizeof(audioFeatures_))==0 &&
      resolvedVibe_==other.resolvedVibe_ &&
      transitionStartAt_==other.transitionStartAt_ && configDirtyAt_==other.configDirtyAt_ &&
      transitionDurationMs_==other.transitionDurationMs_ &&
      hasSelectedVariant_==other.hasSelectedVariant_ && transitionActive_==other.transitionActive_ &&
      configDirty_==other.configDirty_ && audioNow_==other.audioNow_;
  }
#endif

 private:
  Controls controls_{};
  uint32_t frameNo_=0;
  uint32_t phaseQ16_=0;
  uint32_t lastNow_=0;
  uint32_t cachedNow_=0xffffffffu;
  CanonicalFrame cached_{};
  AudioFrame lastAudio_{};
  VisualVariant variant_{};
  VisualVariant previousVariant_{};
  hbnf::GenerativeV4 generator_{};
  hbnf::Vibe16 vibe_{}; hbnf::Flux16* flux_=nullptr; float autoE_=0.3f,autoT_=1.0f,pkD_=0.5f;
  hbnf::AudioExpression expression_{};
  VibeAudioFeatures vibeFeatures_{};
  AutoVibe2 autoVibe_{};
  AudioFeatures audioFeatures_{};
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
  uint8_t lastFft_[16]{};
  uint32_t lastVibeAudioInputFloatBits_[13]{};
  bool lastVibeAudioInputSilent_=true;
  uint32_t lastVolumeFloatBits_=0;
  bool lastAudioSourcePresent_=false;
#endif
  Vibe resolvedVibe_=VIBE_CHILL;
  uint32_t nextVariantAt_=0,transitionStartAt_=0,configDirtyAt_=0,novMs_=0,lastNovAt_=0;
  VisualVariant* partVar_=(VisualVariant*)calloc(6,sizeof(VisualVariant)); uint8_t partHave_=0; bool partPend_=false,partKnown_=false; uint32_t partDue_=0; uint8_t partId_=0,curPart_=0;
  uint16_t transitionDurationMs_=3000;
  bool hasSelectedVariant_=false;
  bool transitionActive_=false,configDirty_=false;
  uint32_t audioNow_=0;
#if defined(HBNF_PACKET20_DIAGNOSTICS)
  bool diagnosticMode_=false;
#endif

  void chooseVariant(uint32_t now) {
    if(hasSelectedVariant_ && canonicalMatrixValid) {
      memcpy(transitionFromPixels,canonicalMatrixPixels,sizeof(transitionFromPixels));
      transitionStartAt_=now;
      transitionActive_=true;
    } else {
      transitionActive_=false;
    }
    previousVariant_=variant_;
    const auto v=generator_.next((hbnf::GenerativeDomain)(uint8_t)controls_.scene);
    variant_.kernel=(uint8_t)(v.effectId-hbnf::GenerativeV4::EFFECT_FIRST);
    variant_.family=v.familyId; variant_.palette=v.palette;
    variant_.speed=v.speed; variant_.profile=v.profile; variant_.style=v.style; variant_.amount=v.amount;
    variant_.transform=(uint8_t)(v.variantCode&7u);
    variant_.warp=(uint8_t)(v.variantCode>>5);
    if(hbnfPinKernel>=0)variant_.kernel=(uint8_t)hbnfPinKernel;
    else if(controls_.vibe==VIBE_AUTO)variant_.kernel=hbnfAutoKernel(variant_.kernel,now,hbnf::beat().bpm,hbnf::beat().conf,audioFeatures_.spectralBrightness/255.0f,(uint8_t)resolvedVibe_);
    variant_.salt=v.offset; variant_.dwellSeconds=hbnfPinKernel>=0?3600:(decltype(variant_.dwellSeconds))(v.dwellSeconds<(controls_.vibe==VIBE_AUTO?150u:30u)?(controls_.vibe==VIBE_AUTO?150u:30u):v.dwellSeconds); variant_.signature=v.signature;
    const VibeAxes axes=vibeResponse(resolvedVibe_,audioFeatures_);
    variant_.profile=vibeProfileCode(resolvedVibe_);
    variant_.style=vibeStyleCode(resolvedVibe_);
    const uint16_t speedScale=(uint16_t)(128u+(uint16_t)axes.flow*127u/255u);
    uint16_t mappedSpeed=(uint16_t)(((uint16_t)v.speed*speedScale+127u)/255u);
    variant_.speed=(uint8_t)(mappedSpeed<54u?54u:(mappedSpeed>220u?220u:mappedSpeed));
    const uint16_t mappedAmount=(uint16_t)v.amount-((uint16_t)(255u-axes.detail)*18u/255u);
    variant_.amount=(uint8_t)(mappedAmount<160u?160u:(mappedAmount>255u?255u:mappedAmount));
    variant_.hueOffset=(int8_t)((int16_t)axes.paletteMotion-128);
    if(axes.symmetry>190u)variant_.transform^=0x03u;
    static const uint16_t transitionMs[5]={4200,2300,1550,1900,4800};
    transitionDurationMs_=transitionMs[(uint8_t)resolvedVibe_<5u?(uint8_t)resolvedVibe_:0u]; if(transitionDurationMs_<2800u)transitionDurationMs_=2800u;
    if(hbnfQuickNext){transitionDurationMs_=hbnfVirt?3000:(hbnfLayOn?5000:1100);hbnfQuickNext=false;}
    nextVariantAt_=now+(uint32_t)variant_.dwellSeconds*1000u;
    hasSelectedVariant_=true;
    if(partVar_&&hbnfLayOn&&curPart_<6){ partVar_[curPart_]=variant_; partHave_|=(uint8_t)(1u<<curPart_); }
  }
  void applyPartVariant(uint32_t now,const VisualVariant& v){
    if(hasSelectedVariant_&&canonicalMatrixValid){ memcpy(transitionFromPixels,canonicalMatrixPixels,sizeof(transitionFromPixels)); transitionStartAt_=now; transitionActive_=true; }
    previousVariant_=variant_; variant_=v; transitionDurationMs_=5000u; nextVariantAt_=now+(uint32_t)variant_.dwellSeconds*1000u; hasSelectedVariant_=true;
  }

  uint8_t transitionMix(uint32_t now) const {
    if(!transitionActive_) return 255;
    const uint32_t elapsed=now-transitionStartAt_;
    if(elapsed>=transitionDurationMs_) return 255;
    { const float t=(float)elapsed/(float)transitionDurationMs_; return (uint8_t)(255.0f*t*t*(3.0f-2.0f*t)+0.5f); }
  }

  static uint8_t unit8(float v) {
    if (!isfinite(v) || v<=0.0f) return 0;
    if (v>=1.0f) return 255;
    return (uint8_t)(v*255.0f+0.5f);
  }

  AudioFrame readAudio(uint32_t now) {
    AudioFrame a{};
    um_data_t* um=nullptr;
    const float dt=audioNow_?(uint32_t)(now-audioNow_)/1000.0f:0.021f;
    audioNow_=now;
    hbnfFeedPoll(now); if(!hbnfLayHook) hbnfLayHook=hbnfLayPump; hbnfHeapGuard(millis()); const bool userSynth=hbnfSynthTrack>=0; bool virt=false;
    if(!userSynth){ um_data_t* u2=nullptr;
      if(UsermodManager::getUMData(&u2,USERMOD_ID_AUDIOREACTIVE)&&u2&&u2->u_size>=4&&u2->u_data&&u2->u_data[2]){
        const uint8_t* rf=reinterpret_cast<const uint8_t*>(u2->u_data[2]); uint16_t fs=0; for(uint8_t i=0;i<16;i++)fs+=rf[i];
        const float rv=u2->u_data[0]?*reinterpret_cast<const float*>(u2->u_data[0]):0.0f;
        hbnfRealFs=fs; hbnfRealRv=rv; const bool realLoud=(fs>=60u||rv>=14.0f||hbnfVirtFake), realQuiet=(fs<40u&&rv<8.0f&&!hbnfVirtFake);
        if(realQuiet){ hbnfVirtQuietS+=dt; hbnfVirtLoudS=0.0f; } else if(realLoud){ hbnfVirtLoudS+=dt; hbnfVirtQuietS=0.0f; }
        if(!hbnfVirt&&hbnfVirtQuietS>8.0f){ hbnfVirt=true; hbnfVirtT0=now; }
        if(hbnfVirt&&hbnfVirtLoudS>0.25f&&!hbnfVirtForce) hbnfVirt=false;
        if(hbnfVirtForce&&!hbnfVirt){ hbnfVirt=true; hbnfVirtT0=now; }
      } else hbnfVirt=false;
      virt=hbnfVirt; }
    const bool synth=userSynth||virt; if(userSynth)hbnfSynthFill(now); else if(virt)hbnfVirtFill(now);
    if (!synth && (!UsermodManager::getUMData(&um, USERMOD_ID_AUDIOREACTIVE) ||
        !um || um->u_size < 4 || !um->u_data || !um->u_data[2])) {
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
      memset(lastFft_,0,sizeof(lastFft_));memset(lastVibeAudioInputFloatBits_,0,sizeof(lastVibeAudioInputFloatBits_));
      lastVibeAudioInputSilent_=true;lastVolumeFloatBits_=0;lastAudioSourcePresent_=false;
#endif
      hbnf::VibeMetrics silent{};silent.silent=true;
      silent.bassAtt=silent.midAtt=silent.trebleAtt=0.0f;
      const hbnf::AudioExpressionSignals e=expression_.update(silent,dt);
      a.lowEnergy=unit8(e.lowEnergy);a.midEnergy=unit8(e.midEnergy);a.highEnergy=unit8(e.highEnergy);
      a.transient=unit8(e.transient);a.slowEnergy=unit8(e.slowEnergy);
      VibeAudioInput input{};input.silent=true;
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
      lastVibeAudioInputSilent_=true;
#endif
      audioFeatures_=vibeFeatures_.update(input,(uint32_t)(dt*1000.0f));
      return a;
    }

    uint8_t fftN[16];
    const uint8_t* fft = synth?hbnfSynthFft:reinterpret_cast<const uint8_t*>(um->u_data[2]);
    if(!synth){ hbnfInTrack(fft,dt); hbnfInApply(fft,fftN); fft=fftN; }
    // Exact WLED 16.0.1 AudioReactive exposes fftResult at u_data[2],
    // volumeSmth at [0], and samplePeak at [3]. Use the same representative
    // bands as WLED's own three-channel Spectrum palette: 0 / 4 / 10.
    float volume=0.0f;
    if (synth) volume=hbnfSynthVol; else if (um->u_data[0]) volume=*reinterpret_cast<const float*>(um->u_data[0]); if(!synth){ volume*=hbnfInGain; if(hbnfAllZero(fft))volume=0.0f; }
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
    memcpy(lastFft_,fft,sizeof(lastFft_));memcpy(&lastVolumeFloatBits_,&volume,sizeof(volume));lastAudioSourcePresent_=true;
#endif
    a.volume=(uint8_t)(volume<=0?0:(volume>=255?255:(uint8_t)(volume+0.5f)));
    const hbnf::VibeMetrics m=vibe_.update(fft,volume,dt);
    if(!flux_)flux_=new hbnf::Flux16();
    hbnf::FluxOut fo{}; if(flux_)fo=flux_->update(fft,dt); if(hbnfZq(dt,fft)){ fo.musical=0.0f; fo.bpmConf=0.0f; }
    hbnf::beat().flywheel=fo.musical>0.45f; if(fo.bpmConf>=0.6f&&fo.musical>0.6f)hbnf::beat().assist(fo.bpm,fo.bpmConf); hbnfDbgBpm=fo.bpm;
    memcpy(hbnfDbgFft,fft,16); for(int i=0;i<5;i++)hbnfDbgFlux[i]=fo.p[i]; hbnfDbgMus=fo.musical;
    float bP=m.bassPulse,mP=m.midPulse,tP=m.treblePulse; if(hbnfVirt)tP=0.0f;   // g112: virtual music has no treble events (no sparkle dots)
    if(!m.silent){ bP=fmaxf(bP,fo.p[0]); mP=fmaxf(mP,fmaxf(fo.p[1],fo.p[2])); tP=fmaxf(tP,fmaxf(fo.p[3],fo.p[4])); }
    { float d=fmaxf(bP,fmaxf(mP*0.9f,tP*0.7f)); d=fmaxf(d,0.55f*hbnfClampF(m.energy,0.0f,1.0f)); if(hbnfLayOn&&hbnfLay&&!hbnfVirt) d=fmaxf(d,0.80f*hbnfLay->out().lead); if(m.silent)d=0.0f; { static float silT=0.0f; silT=m.silent?silT+dt:0.0f; d=fmaxf(d,0.60f); if(hbnfVirt) d=0.32f; }  // g104: ambient floor raised 0.32 to 0.60 (clock 0.37x to 0.66x; with Auto speed about 0.33x effective) so a quiet room is visibly alive. g103 was: steady ambient floor (~0.37x clock) so a quiet room flows smoothly; music above the floor takes over within ~0.14s  // true silence (no music): a very slow ambient drift so the display never freezes
      hbnfDrive+=(d-hbnfDrive)*(1.0f-expf(-dt/(d>hbnfDrive?0.14f:0.75f))); { float dS=d; if(hbnfLayOn&&hbnfLay&&!hbnfVirt) dS=0.24f+0.76f*hbnfLay->out().inten; hbnfDriveS+=(dS-hbnfDriveS)*(1.0f-expf(-dt/2.0f)); } }
    {  // Auto: the cart sets response and motion from the music itself (sliders are ignored in Auto)
      const hbnf::BeatTracker& bt=hbnf::beat(); autoE_+=(hbnfClampF(m.energy,0.0f,1.2f)-autoE_)*(1.0f-expf(-dt/3.0f));
      float tf=(bt.bpm>50.0f&&bt.conf>0.4f)?hbnfClampF(bt.bpm/110.0f,0.7f,1.5f):1.0f; if(hbnfLayOn&&hbnfLay&&!hbnfVirt) tf=0.6f+0.5f*hbnfLay->out().inten;   // g135: tempo comes from the layers together, not one fast drum part autoT_+=(tf-autoT_)*(1.0f-expf(-dt/4.0f));
      const float mus=fo.musical; hbnfAutoSpeed=hbnfClampF(0.50f*autoT_+0.30f*autoE_,0.45f,1.10f);
      pkD_+=(hbnfDrive-pkD_)*(1.0f-expf(-dt/(hbnfDrive>pkD_?0.5f:10.0f))); const float agc=hbnfClampF(0.80f/fmaxf(pkD_,0.25f),0.75f,1.15f); hbnfAutoResp=hbnfClampF((62.0f-24.0f*autoE_)*(0.60f+0.40f*mus)*agc,28.0f,82.0f); hbnfAutoEnergy=hbnfClampF(52.0f+32.0f*autoE_,40.0f,90.0f); }
    const hbnf::AudioExpressionSignals e=expression_.update(m,dt);
    const bool peak=synth?hbnfSynthPeak:(um->u_data[3]&&*reinterpret_cast<const uint8_t*>(um->u_data[3])!=0);
    a=audioFromVibe(bP,mP,tP,m.bassAtt,m.midAtt,m.trebleAtt,m.energy,a.volume,peak); if(hbnfVirt){ a.treblePulse=0; a.trebleBody=0; a.treble=0; a.peak=false; }
    a.lowEnergy=unit8(e.lowEnergy);a.midEnergy=unit8(e.midEnergy);a.highEnergy=unit8(e.highEnergy);
    a.transient=unit8(e.transient);a.slowEnergy=unit8(e.slowEnergy);
    VibeAudioInput input{};
    for(uint8_t i=0;i<16;i++)input.fft[i]=fft[i];
    input.volume=volume/255.0f;input.bassAtt=m.bassAtt;input.midAtt=m.midAtt;input.trebleAtt=m.trebleAtt;
    input.bassPulse=bP;input.midPulse=mP;input.treblePulse=tP;
    input.energy=m.energy;input.lowEnergy=e.lowEnergy;input.midEnergy=e.midEnergy;input.highEnergy=e.highEnergy;
    input.transient=e.transient;input.slowEnergy=e.slowEnergy;input.silent=m.silent;
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
    const float traceAudioValues[13]={input.volume,input.bassAtt,input.midAtt,input.trebleAtt,
      input.bassPulse,input.midPulse,input.treblePulse,input.energy,input.lowEnergy,
      input.midEnergy,input.highEnergy,input.transient,input.slowEnergy};
    for(uint8_t i=0;i<13;i++)memcpy(&lastVibeAudioInputFloatBits_[i],&traceAudioValues[i],sizeof(float));
    lastVibeAudioInputSilent_=input.silent;
#endif
    audioFeatures_=vibeFeatures_.update(input,(uint32_t)(dt*1000.0f));
    return a;
  }
};

static FoundationRuntime runtime;

#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
static void hbnfTraceStartFrame() {
  portENTER_CRITICAL(&hbnfFrameTraceMux);
  if(!hbnfFrameTrace.armed()){portEXIT_CRITICAL(&hbnfFrameTraceMux);return;}
  hbnfTraceWorking.frameSequence=hbnfFrameTrace.nextFrameSequence();++hbnfTraceFramesSeen;
  portEXIT_CRITICAL(&hbnfFrameTraceMux);
  hbnfTraceWorking.monotonicUs=(uint64_t)esp_timer_get_time();
  hbnfTraceWorking.taskHandle=(uintptr_t)xTaskGetCurrentTaskHandle();
  hbnfTraceWorking.coreStart=(int8_t)xPortGetCoreID();hbnfTraceWorking.cpuMhzStart=(uint16_t)ESP.getCpuFreqMHz();
  hbnfTraceFrame=nullptr;
  hbnfTraceFrameActive=true;
}

static void hbnfTraceContext(const CanonicalFrame& f,const FoundationRuntime& r) {
  hbnfTraceWorking.frame=f.frame;
  hbnfTraceWorking.scene=(uint8_t)f.controls.scene;hbnfTraceWorking.vibe=(uint8_t)f.vibe;
  hbnfTraceWorking.motion=f.controls.motion;hbnfTraceWorking.matrixBrightness=f.controls.matrixBrightness;
  hbnfTraceWorking.auxBrightness=f.controls.auxBrightness;hbnfTraceWorking.audioResponse=f.controls.audioResponse;
  hbnfTraceWorking.matrixWidth=(uint8_t)SEGMENT.virtualWidth();hbnfTraceWorking.matrixHeight=(uint8_t)SEGMENT.virtualHeight();
  hbnfTraceWorking.audioSourcePresent=(uint8_t)r.lastAudioSourcePresent();
  hbnfTraceWorking.paletteMode=(uint8_t)hbnfPalette.mode;hbnfTraceWorking.paletteIndex=hbnfPalette.index;
  hbnfTraceWorking.variantMix=f.variantMix;hbnfTraceVariant(hbnfTraceWorking.current,f.variant);
  hbnfTraceVariant(hbnfTraceWorking.previous,f.previousVariant);
  hbnfTraceAudioFrame(hbnfTraceWorking.audioFrame,f.audio);
  hbnfTraceAudioFeatures(hbnfTraceWorking.audioFeatures,r.lastAudioFeatures());
  memcpy(hbnfTraceWorking.fft,r.lastFft(),sizeof(hbnfTraceWorking.fft));
  memcpy(hbnfTraceWorking.vibeAudioInputFloatBits,r.lastVibeAudioInputFloatBits(),sizeof(hbnfTraceWorking.vibeAudioInputFloatBits));
  hbnfTraceWorking.vibeAudioInputSilent=(uint8_t)r.lastVibeAudioInputSilent();
  hbnfTraceWorking.volumeFloatBits=r.lastVolumeFloatBits();
  hbnfTraceAxes(hbnfTraceWorking.vibeAxes,f.vibeAxes);
}

static void hbnfTraceEndFrame() {
  if(!hbnfTraceFrameActive)return;
  hbnfTraceFrameActive=false;
  if(!hbnfTraceEnabled())return;
  const uint64_t endUs=(uint64_t)esp_timer_get_time();
  hbnfTraceWorking.wallElapsedUs=(uint32_t)(endUs-hbnfTraceWorking.monotonicUs);
  hbnfTraceWorking.cpuMhzEnd=(uint16_t)ESP.getCpuFreqMHz();
  hbnfTraceWorking.coreEnd=(int8_t)xPortGetCoreID();
  hbnfTraceWorking.frameStartCycles=hbnfPerfWorking.start;hbnfTraceWorking.frameEndCycles=hbnfPerfWorking.start+hbnfPerfWorking.whole;
  hbnfTraceWorking.wholeFrameCycles=hbnfPerfWorking.whole;hbnfTraceWorking.kernelGrossCycles=hbnfPerfWorking.kernelGross;
  hbnfTraceWorking.audioCycles=hbnfPerfWorking.audio;hbnfTraceWorking.audioInKernelCycles=hbnfPerfWorking.audioInKernel;
  hbnfTraceWorking.colorCycles=hbnfPerfWorking.color;hbnfTraceWorking.colorInKernelCycles=hbnfPerfWorking.colorInKernel;
  hbnfTraceWorking.schedulerCycles=hbnfPerfWorking.scheduler;hbnfTraceWorking.overlayCycles=hbnfPerfWorking.overlay;
  hbnfTraceWorking.companionPrepCycles=hbnfPerfWorking.companionPrep;hbnfTraceWorking.ddpSendCycles=hbnfPerfWorking.ddpSend;
  hbnfTraceWorking.unaccountedCycles=hbnfPerfWorking.unaccounted;hbnfTraceWorking.variantSignature=hbnfPerfWorking.variant;
  const bool outlier=hbnf_r6_outlier_trace::exceeds(hbnfTraceWorking.wholeFrameCycles,hbnfR6TraceThresholdCycles);
  const bool reference=!outlier&&((hbnfTraceWorking.frameSequence%HBNF_R6_REFERENCE_INTERVAL)==0u);
  if((outlier||reference)&&hbnfTraceFrame) {
    const uint32_t traceStart=hbnfCycles();
    hbnfTraceWorking.freeHeap=ESP.getFreeHeap();
    hbnfTraceContext(*hbnfTraceFrame,runtime);
    portENTER_CRITICAL(&hbnfFrameTraceMux);
    if(!hbnfFrameTrace.armed()) {
      portEXIT_CRITICAL(&hbnfFrameTraceMux);return;
    } else if(outlier) {
      hbnfFrameTrace.append(hbnfTraceWorking);
      hbnfFrameTrace.setLastCaptureBodyCycles(hbnfCycles()-traceStart);
    } else {
      hbnfTraceReferences.append(hbnfTraceWorking);
      hbnfTraceReferences.setLastCaptureBodyCycles(hbnfCycles()-traceStart);
    }
    portEXIT_CRITICAL(&hbnfFrameTraceMux);
  }
}
#endif

static bool hbnfApplyPalette(JsonVariantConst input) {
  JsonObjectConst obj=input.as<JsonObjectConst>();if(obj.isNull())return false;
  const char* mode=obj["mode"]|"";PaletteSelection next=hbnfPalette;
  if(!strcmp(mode,"legacy")) {
    const char* id=obj["id"]|"";if(strcmp(id,"hbnf-balanced")&&strcmp(id,"copper")&&strcmp(id,"ocean"))return false;
    next.mode=PALETTE_LEGACY;
  } else if(!strcmp(mode,"wled")) {
    if(!obj["index"].is<int>())return false;const int index=obj["index"].as<int>();if(index<0||index>255)return false;
    next.mode=PALETTE_WLED;next.index=(uint8_t)index;
  } else if(!strcmp(mode,"profile")) {
    if(!obj["profile"].is<int>())return false;const int pid=obj["profile"].as<int>();if(pid<0||pid>7)return false;
    next.mode=PALETTE_PROFILE;next.index=(uint8_t)pid;hbnfProfileLoad((uint8_t)pid);
  } else if(!strcmp(mode,"solid")) {
    JsonArrayConst rgb=obj["rgb"].as<JsonArrayConst>();if(rgb.isNull()||rgb.size()!=3)return false;
    for(uint8_t i=0;i<3;i++)if(!rgb[i].is<int>()||rgb[i].as<int>()<0||rgb[i].as<int>()>255)return false;
    next.mode=PALETTE_SOLID;next.r=(uint8_t)rgb[0].as<int>();next.g=(uint8_t)rgb[1].as<int>();next.b=(uint8_t)rgb[2].as<int>();
  } else return false;
  hbnfPalette=next;
  if(strip.getSegmentsNum()) {
    if(next.mode==PALETTE_WLED)strip.getSegment(0).setPalette(next.index);
  }
  runtime.invalidateFrame();stateChanged=true;return true;
}
static uint8_t foundationEffectId=255;
static volatile uint32_t companionRenderCount=0;
static volatile uint8_t companionLastNonzero=0;

static bool hbnfFreshFft(uint8_t* o){ hbnfFeedPoll(millis()); if(hbnfSynthTrack>=0||hbnfVirt){ memcpy(o,hbnfSynthFft,16); return true; }
  um_data_t* um=nullptr; if(UsermodManager::getUMData(&um,USERMOD_ID_AUDIOREACTIVE)&&um&&um->u_size>=4&&um->u_data&&um->u_data[2]){ hbnfInApply(reinterpret_cast<const uint8_t*>(um->u_data[2]),o); return true; } return false; }
// Auto-exposure: keeps every animation in a usable range (no clipping, no dead-dim scenes). Runs on the lens output, before dithering.
static float hbnfAeGain=1.0f; static uint32_t hbnfAeLast=0;
static void hbnfAutoExpose(hbnf::LRgb* px){
  uint16_t hist[32]; memset(hist,0,sizeof hist);
  for(uint16_t i=0;i<512;i++){ uint8_t m=px[i].r>px[i].g?px[i].r:px[i].g; if(px[i].b>m)m=px[i].b; hist[m>>3]++; }
  uint16_t cum=0; int p=4; for(int k=0;k<32;k++){ cum+=hist[k]; if(cum>=486){ p=k*8+4; break; } }
  const uint32_t now=millis(); float dt=hbnfAeLast?(now-hbnfAeLast)/1000.0f:0.033f; hbnfAeLast=now; if(dt>0.1f)dt=0.1f;
  float des=150.0f/(float)(p<1?1:p); if(des<0.6f)des=0.6f; if(des>24.0f)des=24.0f;
  const float tau=des<hbnfAeGain?0.3f:(hbnfAeGain<3.0f?1.0f:0.7f); hbnfAeGain+=(des-hbnfAeGain)*(1.0f-expf(-dt/tau));
  const float g=hbnfAeGain; if(g>0.97f&&g<1.03f) return;
  for(uint16_t i=0;i<512;i++){ uint8_t m=px[i].r>px[i].g?px[i].r:px[i].g; if(px[i].b>m)m=px[i].b; if(!m)continue;
    float x=m*g; float c=x>225.0f?225.0f+30.0f*tanhf((x-225.0f)/30.0f):x; float s=c/(float)m;
    float r=px[i].r*s,gg=px[i].g*s,b=px[i].b*s; px[i].r=r>255?255:(uint8_t)(r+0.5f); px[i].g=gg>255?255:(uint8_t)(gg+0.5f); px[i].b=b>255?255:(uint8_t)(b+0.5f); }
}
class FoundationAnimartrix : public ANIMartRIX {
 public:
#if defined(HBNF_PACKET20_DIAGNOSTICS)
  struct DiagnosticState {
    int numX=0,numY=0;
    float speedFactor=1.0f;
    double animationClockMs=0.0,animationClockSpeed=1.0;
    uint32_t animationClockLastMs=0;
    bool animationClockStarted=false;
    float radialFilterRadius=23.0f;
    bool serpentine=false;
    unsigned long a=0,b=0,c=0;
    float show[10]{};
    hbnf::AnimartrixAudioBridge audio{};
    const CanonicalFrame* frame=nullptr;
    uint8_t lastKernel=255;
    uint16_t lastWidth=0,lastHeight=0;
    bool deferOutput=false;
  };

  DiagnosticState diagnosticCapture() const {
    DiagnosticState s{};
    s.numX=num_x;s.numY=num_y;s.speedFactor=speed_factor;
    s.animationClockMs=animation_clock_ms_;s.animationClockSpeed=animation_clock_speed_;
    s.animationClockLastMs=animation_clock_last_ms_;s.animationClockStarted=animation_clock_started_;
    s.radialFilterRadius=radial_filter_radius;s.serpentine=serpentine;
    s.a=a;s.b=b;s.c=c;
    s.show[0]=show0;s.show[1]=show1;s.show[2]=show2;s.show[3]=show3;s.show[4]=show4;
    s.show[5]=show5;s.show[6]=show6;s.show[7]=show7;s.show[8]=show8;s.show[9]=show9;
    s.audio=audio_;s.frame=frame_;s.lastKernel=lastKernel_;s.lastWidth=lastWidth_;
    s.lastHeight=lastHeight_;s.deferOutput=deferOutput_;
    return s;
  }

  void diagnosticRestore(const DiagnosticState& s) {
    num_x=s.numX;num_y=s.numY;speed_factor=s.speedFactor;
    animation_clock_ms_=s.animationClockMs;animation_clock_speed_=s.animationClockSpeed;
    animation_clock_last_ms_=s.animationClockLastMs;animation_clock_started_=s.animationClockStarted;
    radial_filter_radius=s.radialFilterRadius;serpentine=s.serpentine;
    a=s.a;b=s.b;c=s.c;
    show0=s.show[0];show1=s.show[1];show2=s.show[2];show3=s.show[3];show4=s.show[4];
    show5=s.show[5];show6=s.show[6];show7=s.show[7];show8=s.show[8];show9=s.show[9];
    audio_=s.audio;frame_=s.frame;lastKernel_=s.lastKernel;lastWidth_=s.lastWidth;
    lastHeight_=s.lastHeight;deferOutput_=s.deferOutput;
  }
  static bool diagnosticSame(const DiagnosticState& a,const DiagnosticState& b) {
    return a.numX==b.numX&&a.numY==b.numY&&a.speedFactor==b.speedFactor&&
      a.animationClockMs==b.animationClockMs&&a.animationClockSpeed==b.animationClockSpeed&&
      a.animationClockLastMs==b.animationClockLastMs&&a.animationClockStarted==b.animationClockStarted&&
      a.radialFilterRadius==b.radialFilterRadius&&a.serpentine==b.serpentine&&
      a.a==b.a&&a.b==b.b&&a.c==b.c&&memcmp(a.show,b.show,sizeof(a.show))==0&&
      memcmp(&a.audio,&b.audio,sizeof(a.audio))==0&&a.frame==b.frame&&
      a.lastKernel==b.lastKernel&&a.lastWidth==b.lastWidth&&a.lastHeight==b.lastHeight&&
      a.deferOutput==b.deferOutput;
  }
#endif

  void beginFrame(const CanonicalFrame& f,uint32_t now) {
    frame_=&f;
    outputScale_=hbnf_brightness::outputScale(f.controls.matrixBrightness);
    const uint16_t responseQ8=energyResponseQ8(audioGainQ8((uint8_t)hbnfAutoResp),(uint8_t)hbnfAutoEnergy);
    const uint32_t audioStart=hbnfCycles();
    audio_.beginFrameFromAudio(now,f.variant.profile,f.variant.style,f.variant.amount,responseQ8,32,16,
      (uint8_t)(220u+f.variant.kernel),f.audio.bassPulse,f.audio.midPulse,
      f.audio.treblePulse,f.audio.bassBody,f.audio.midBody,f.audio.trebleBody,
      f.audio.energy,f.audio.lowEnergy,f.audio.midEnergy,f.audio.highEnergy,
      f.audio.transient,f.audio.slowEnergy);
    hbnfPerfWorking.audio+=hbnfCycles()-audioStart;
    SEGMENT.setPalette(f.variant.palette);
  }

  // Trip: Milkdrop-style feedback field (warp + fade previous frame, add music-driven emitters). State is 3 KB (uint8).
  void Trip_Feedback() {
    const uint32_t nowMs=millis(); float dt=fbLastMs_?(nowMs-fbLastMs_)/1000.0f:0.033f; fbLastMs_=nowMs; if(dt>0.1f)dt=0.1f; fbPh_+=dt*2.0f*hbnfSpd();
    const AudioFrame& au=frame_->audio; const AudioFeatures& af=runtime.audioFeaturesNow();
    hbnf::FbIn in{au.bassPulse/255.0f,au.midPulse/255.0f,au.treblePulse/255.0f,au.bassBody/255.0f,au.midBody/255.0f,au.trebleBody/255.0f,
      au.energy/255.0f,af.spectralBrightness/255.0f,af.spectralChange/255.0f,fmodf(fbPh_,1.0f),dt};
    if(!fb_){ fb_=new (std::nothrow) hbnf::FeedbackField(); if(!fb_) return; fb_->reset(); }
    fb_->step(in,fbs_);
    uint8_t buf[32*16*3]; fb_->out(buf);
    for(int y=0;y<16;y++) for(int x=0;x<32;x++){ rgb p; const uint8_t* q=&buf[(y*32+x)*3]; p.red=q[0]; p.green=q[1]; p.blue=q[2]; setPixelColor(x,y,p); }
  }
  IRAM_ATTR void render(uint8_t kernel,uint8_t speed) {
    if (lastKernel_!=kernel || lastWidth_!=SEGMENT.virtualWidth() || lastHeight_!=SEGMENT.virtualHeight()) {
      init(SEGMENT.virtualWidth(),SEGMENT.virtualHeight(),false);
      lastKernel_=kernel; lastWidth_=SEGMENT.virtualWidth(); lastHeight_=SEGMENT.virtualHeight();
    }
    deferOutput_=true;
    memset(canonicalMatrixPixels,0,sizeof(canonicalMatrixPixels));
    const float motion=(float)frame_->controls.motion/100.0f;
    const float motionScale=hbnfAutoSpeed*(0.75f+0.50f*motion);
    setSpeedFactor(((float)speed/128.0f)*motionScale*hbnfSpd()*(hbnfVirt&&kernel<28u?hbnfVirtSpd[kernel]:1.0f));
    {
      const uint32_t nowMs=millis(); float dt=lensLastMs_?(nowMs-lensLastMs_)/1000.0f:0.03f; lensLastMs_=nowMs; if(dt>0.05f)dt=0.05f;
      const AudioFeatures& af=runtime.audioFeaturesNow(); const AudioFrame& au=frame_->audio;
      hbnf::LensFeat li{au.bassPulse/255.0f,au.bassBody/255.0f,au.midPulse/255.0f,au.midBody/255.0f,au.treblePulse/255.0f,au.trebleBody/255.0f,au.transient/255.0f,au.energy/255.0f,au.slowEnergy/255.0f,
        af.spectralBrightness/255.0f,af.spectralChange/255.0f,af.silenceConfidence/255.0f,dt*hbnfSpd()};
      stageDt_=dt; { hbnf::BeatIn bi{au.bassPulse/255.0f,au.midPulse/255.0f,au.treblePulse/255.0f,au.energy/255.0f,af.silenceConfidence>200,dt,nowMs}; hbnf::beat().update(bi); }
      { // music character (slow EMA, ~8 s) steers the generator's kernel pick; never excludes any kernel
        const float tI=0.6f*au.slowEnergy+0.4f*au.energy; const float tD=0.6f*af.spectralBrightness+0.4f*af.spectralChange*2.0f;
        const float a=1.0f-expf(-dt/8.0f); static float mI=110.0f,mD=110.0f;
        mI+=((af.silenceConfidence>200?60.0f:tI)-mI)*a; mD+=(tD-mD)*a;
        hbnf::hbnfMusI=(uint8_t)(mI<0?0:(mI>255?255:mI)); hbnf::hbnfMusD=(uint8_t)(mD<0?0:(mD>255?255:mD)); }
      const uint8_t lensVibe=(uint8_t)(frame_->vibe<5?frame_->vibe:1);
      hbnf::LensSettings ls; ls.audioGain=audioGainQ8((uint8_t)hbnfAutoResp)/256.0f;
      { float eg=(hbnfAutoOn?hbnfAutoEnergy:frame_->controls.energy)/65.0f; ls.energyGain=eg>1.6f?1.6f:eg; }
      ls.profile=hbnf::lensProfileFromCode(frame_->variant.profile); ls.style=hbnf::lensStyleFromCode(frame_->variant.style);
      ls.amount=frame_->variant.amount/224.0f; if(ls.amount>1.3f)ls.amount=1.3f;
      hbnf::hbnfNoSparkRef()=hbnfVirt; lens_.update(kernel,lensVibe,li,ls);
      hbnf::GenIn gi{li.bassPulse,li.bassBody,li.midPulse,li.midBody,li.treblePulse,li.trebleBody,li.transient,li.energy,li.slow,li.specBright,li.specChange,li.silence,dt};
      hbnf::GenSet gs; gs.audioGain=ls.audioGain; gs.energyGain=ls.energyGain; gs.amount=ls.amount;
      gen_.governor(hbnfPacingEmaQ8?(float)hbnfPacingEmaQ8/256.0f:0.0f);
      gen_.update(kernel,lensVibe,gi,gs); genVibe_=lensVibe; hbnfGenLevel=gen_.level();
      setSpeedFactor(((float)speed/128.0f)*motionScale*gen_.speedMul*hbnfSpd()*(hbnfVirt&&kernel<28u?hbnfVirtSpd[kernel]:1.0f));
    }
    { static uint8_t rvK=255; if(!hbRvCache){hbRvCache=(float*)malloc(3072*sizeof(float)); hbRvCap=hbRvCache?3072:0;}
      if(rvK!=kernel){rvK=kernel;hbRvValid=false;}
      hbRvMode=(hbRvCache&&kernel<28u&&(hbnfKernelEmaQ4[kernel]==0||hbnfKernelEmaQ4[kernel]>=(uint16_t)(30u*16u)))?1:0;
      if(deferOutput_&&frame_->variantMix!=255u)hbRvValid=false;
      hbRvN=0; }
    const uint32_t kernelStart=hbnfCycles(); hbnfPerfWorking.inKernel=true;
    switch(kernel) {
      case 0: Complex_Kaleido_3(); break;
      case 1: Big_Caleido(); break;
      case 2: Deep_Ocean(); break;
      case 3: RGB_Blobs5(); break;
      case 4: Polar_Waves(); break;
      case 5: Aurora_Curtains(); break;
      case 6: Complex_Kaleido_4(); break;
      case 7: Orbit_Petals(); break;
      case 8: Water(); break;
      case 9: RGB_Blobs4(); break;
      case 10: Complex_Kaleido_5(); break;
      case 11: Spiralus2(); break;
      case 12: Nebula_Veil(); break;
      case 13: Caleido3(); break;
      case 14: Waves(); break;
      case 15: Chasing_Spirals(); break;
      case 16: Ripple_Interference(); break;
      case 17: Center_Field(); break;
      case 18: Distance_Experiment(); break;
      case 19: Plasma_Lava(); break;
      case 20: Caleido2(); break;
      case 21: Trip_Feedback(); break;
      case 22: Scaledemo1(); break;
      case 23: Ember_Drift(); break;
      case 24: Complex_Kaleido(); break;
      case 25: RGB_Blobs3(); break;
      case 26: SM5(); break;
      default: Module_Experiment10(); break;
    }
    hbnfPerfWorking.inKernel=false; hbnfPerfWorking.kernelGross+=hbnfCycles()-kernelStart;
    if(kernel<28u){const uint32_t kc=(hbnfCycles()-kernelStart)>>4;hbnfKernelUsQ4[kernel]=hbnfKernelUsQ4[kernel]?(hbnfKernelUsQ4[kernel]*7u+kc)>>3:kc;}
    if(hbRvMode){hbRvValid=(hbRvN<=hbRvCap);hbRvPar^=1u;}
    { uint32_t ls_=0; for(uint16_t i=0;i<512;i++) ls_+=(uint32_t)canonicalMatrixPixels[i].r*77u+(uint32_t)canonicalMatrixPixels[i].g*151u+(uint32_t)canonicalMatrixPixels[i].b*28u;
      gen_.feedback((float)ls_/(256.0f*512.0f),genVibe_); }
    if(deferOutput_) {
      const uint32_t colorStart=hbnfCycles();
      const uint8_t mix=frame_->variantMix;
      const uint8_t mixE=hbnfVirt?(uint8_t)(((uint32_t)mix*mix*(765u-2u*mix))/65025u):(uint8_t)(255u-(((uint32_t)(255u-mix)*(255u-mix)*(255u-mix))/65025u));   // g117: quiet mode uses a smoothstep crossfade (no abrupt ease-out)   // ease: the new animation is moving from the first instant, the frozen old frame only lingers underneath
      { const uint8_t ar=hbnfArchOf(frame_->variant.kernel);
        if(hbnfSubjectsOn&&ar!=255){ const hbnf::BeatTracker& b2=hbnf::beat(); const AudioFrame& a2=frame_->audio;
          hbnf::SubjIn sin{a2.bassPulse/255.0f,a2.midPulse/255.0f,a2.treblePulse/255.0f,a2.energy/255.0f,a2.bassBody/255.0f,a2.midBody/255.0f,a2.trebleBody/255.0f,b2.env,b2.bpm,b2.conf,b2.beatNow,b2.downbeatNow,b2.beatCount,stageDt_,false};
          if(hbnfLayOn&&!hbnfVirt&&hbnfLay){ const float it=hbnfLay->out().inten; sin.beat=false; sin.downbeat=false; sin.beatEnv=0.35f; sin.bpm=52.0f+46.0f*it; sin.energy=0.25f+0.75f*it; { const hbnf::LayerOut& LO=hbnfLay->out(); const float gq=hbnfClampF(LO.energy/0.12f,0.0f,1.0f); sin.bass=gq*LO.bass; sin.mid=gq*LO.lead; sin.treble=gq*fmaxf(LO.tex,LO.hat*0.6f); sin.beatEnv=gq*LO.bed; sin.bassBody=sin.bass; sin.midBody=sin.mid; sin.trebleBody=sin.treble; } sin.conf=0.0f; sin.calm=true; }   // g135: shapes ride the song's intensity, not the beat grid
          subj_.render(ar,sin,subjMask_);
          const uint8_t fh=(uint8_t)(frame_->frame>>1); const uint16_t fr=(uint16_t)(128u+(uint16_t)(fh<128?fh:255-fh)), fg=(uint16_t)(255u-fr/2u), fb=(uint16_t)(fh>>1);
          for(uint16_t i=0;i<512;i++){ const uint16_t mi00=(uint16_t)subjMask_[i]+(subjMask_[i]>>7); const uint16_t ey=(uint16_t)(((i>>5)<(15u-(i>>5)))?(i>>5):(15u-(i>>5))); const uint16_t ew=ey>=3u?256u:(uint16_t)(ey*85u); const uint16_t mi0=(uint16_t)((mi00*ew)>>8); const uint16_t mi=(uint16_t)(96u+(((uint32_t)(256u-96u)*mi0)>>8)); Rgb8& p=canonicalMatrixPixels[i];
            uint16_t r=p.r,g=p.g,bl=p.b; const uint16_t v=r>g?(r>bl?r:bl):(g>bl?g:bl);
            if(v<24u){ r=(uint16_t)((fr*mi0)>>8); g=(uint16_t)((fg*mi0)>>8); bl=(uint16_t)((fb*mi0)>>8); } else { const uint16_t sc=(uint16_t)(46000u/v); r=(uint16_t)((r*sc)>>8); g=(uint16_t)((g*sc)>>8); bl=(uint16_t)((bl*sc)>>8); if(r>255)r=255; if(g>255)g=255; if(bl>255)bl=255; }
            p=Rgb8((uint8_t)((r*mi)>>8),(uint8_t)((g*mi)>>8),(uint8_t)((bl*mi)>>8)); } } }
      for(uint16_t y=0;y<16;y++) for(uint16_t x=0;x<32;x++) {
        const uint16_t i=y*32u+x;
        canonicalMatrixPixels[i]=blend(transitionFromPixels[i],canonicalMatrixPixels[i],mixE);
        lensIn_[i]={canonicalMatrixPixels[i].r,canonicalMatrixPixels[i].g,canonicalMatrixPixels[i].b};
      }
      lens_.apply(lensIn_,lensOut_); hbnfAutoExpose(lensOut_);
      { const hbnf::BeatTracker& bt=hbnf::beat(); const AudioFeatures& af2=runtime.audioFeaturesNow();
        float resp=(hbnfAutoOn?hbnfAutoResp:frame_->controls.audioResponse)/50.0f; if(resp<0.3f)resp=0.3f; if(resp>1.5f)resp=1.5f;
        const float depth=(0.35f+0.65f*bt.conf)*resp*(1.0f-af2.silenceConfidence/255.0f)*hbnfBeatDepthMul(frame_->variant.kernel);
        hbnf::StageIn si{(uint8_t)(frame_->vibe<5?frame_->vibe:1),depth,frame_->audio.treblePulse/255.0f,stageDt_,frame_->frame,hbnfDbgFlux[0],fmaxf(hbnfDbgFlux[1],hbnfDbgFlux[2]),fmaxf(hbnfDbgFlux[3],hbnfDbgFlux[4]),0.0f,0.0f,0.0f};
        { uint8_t ffa[16]; if(hbnfFreshFft(ffa)){ const uint32_t nm=millis(); float fdt=fastMs_?(nm-fastMs_)/1000.0f:0.03f; fastMs_=nm; const hbnf::FastOnset::Out fo2=fast_.update(ffa,fdt);
            si.kick=fo2.p[0]; si.snare=fmaxf(fo2.p[1],fo2.p[2]); si.hat=fmaxf(fo2.p[3],fo2.p[4]); si.lvlB=fo2.lvlB; si.lvlM=fo2.lvlM;
            if(hbnfLayOn&&hbnfLay){ const hbnf::LayerOut& LL=hbnfLay->out(); si.kick=fmaxf(LL.kick,0.6f*si.kick); si.snare=fmaxf(LL.snare,0.6f*si.snare); si.hat=fmaxf(LL.hat,0.5f*si.hat); }
            si.hit=hbnfClampF(resp,0.3f,1.5f)*(1.0f-af2.silenceConfidence/255.0f)*(hbnfArchOf(frame_->variant.kernel)!=255?0.85f:1.0f); } }
        if(hbnfVirt){ si.depth*=0.25f; si.kick=0.0f; si.snare=0.0f; si.hat=0.0f; si.hit=0.0f; si.treble=0.0f; }   // g112: no stage flashes/sparkle in virtual-music mode
        if(hbnfLayOn&&!hbnfVirt){ si.depth=0.0f; si.hit=0.0f; si.kick=0.0f; si.snare=0.0f; si.hat=0.0f; si.lvlB=0.0f; si.lvlM=0.0f; si.treble=0.0f; }   // g129: layers carry the music as motion; the beat stage only keeps a faint accent (no brightness pulsing)
        { hbnf::StageLook lk; if(hbnfAutoOn){ float aw[5]; runtime.autoWeights(aw); lk=hbnf::lookBlend(aw); } else lk=hbnf::lookForVibe(si.vibe);
          si.kern=(float)(frame_->variant.kernel+1u); si.lok=1.0f; si.lpd=lk.pd; si.lra=lk.ra; si.lsa=lk.sa; si.lfl=lk.fl; si.lcon=lk.con; }
        stage_.apply(reinterpret_cast<uint8_t*>(lensOut_),bt,si);
        if(bt.downbeatNow&&hbnfLay) hbnfLay->downMs=millis();
        { uint8_t* lsc=reinterpret_cast<uint8_t*>(lensIn_);   // the lens input buffer is free after lens_.apply: reuse it as layer-stage scratch
          if(hbnfLay){ hbnf::LayerLook lk; lk.amt=(hbnfLayOn&&!hbnfVirt)?hbnfClampF(resp,0.6f,1.3f)*(1.0f-af2.silenceConfidence/255.0f):0.0f; { // g125: per-look layer emphasis (vox,bass,perc,harm) x per-part mood so verse/chorus/bridge read differently
              static const uint8_t W[28][4]={{100,100,100,100},{80,110,120,100},{90,130,70,120},{110,100,100,90},{90,120,80,120},{120,80,70,130},{80,100,130,100},{110,90,110,100},
                {90,120,80,110},{100,110,110,90},{80,100,130,100},{110,90,120,90},{100,90,70,140},{80,100,130,100},{90,120,90,110},{110,100,120,80},
                {80,110,130,90},{90,100,100,120},{100,110,100,100},{90,130,80,110},{80,100,130,100},{100,100,110,110},{90,100,120,100},{110,90,80,130},
                {80,100,130,100},{100,110,110,90},{90,110,110,100},{100,100,100,100}};
              const uint8_t ki=frame_->variant.kernel<28u?frame_->variant.kernel:27u; const uint8_t pm=hbnfLayOut.part%3u;
              const float pv[3][4]={{1.0f,1.0f,1.0f,1.0f},{0.85f,1.15f,1.2f,0.9f},{1.2f,0.9f,0.85f,1.2f}};
              static float cw[4]={1,1,1,1}; const float tw[4]={W[ki][0]*0.01f*pv[pm][0],W[ki][1]*0.01f*pv[pm][1],W[ki][2]*0.01f*pv[pm][2],W[ki][3]*0.01f*pv[pm][3]}; const float gw=1.0f-expf(-stageDt_/1.5f);
              for(int q=0;q<4;q++) cw[q]+=(tw[q]-cw[q])*gw;   // g128: weights glide between parts, never jump
              lk.vox=cw[0]; lk.bass=cw[1]; lk.perc=cw[2]; lk.harm=cw[3]; }
            if(hbnfJrOn&&hbnfJrPK){ const uint8_t* ql=reinterpret_cast<const uint8_t*>(lensOut_); uint32_t sl=0; for(uint16_t i=0;i<1536;i++){ sl+=(uint32_t)abs((int)ql[i]-(int)hbnfJrPK[i]); } hbnfJrDL=sl/1536.0f; memcpy(hbnfJrPK,ql,1536); } if(hbnfLayOn&&!hbnfVirt){ // g139: continuity governor. Normal motion passes untouched; any frame that changes far more than the recent norm (a look cut, a scene switch inside a kernel) is eased in over ~0.5 s instead of jumping
            static uint8_t* gv=nullptr; static bool gvI=false; if(!gv)gv=(uint8_t*)malloc(1536);
            if(gv){ uint8_t* qg=reinterpret_cast<uint8_t*>(lensOut_); if(!gvI){ memcpy(gv,qg,1536); gvI=true; } else { uint32_t sg=0; for(uint16_t i=0;i<1536;i++) sg+=(uint32_t)abs((int)qg[i]-(int)gv[i]); const float dg=sg/1536.0f; float ag=dg<=4.0f?1.0f:4.0f/dg; if(ag<0.10f)ag=0.10f; const int32_t a8=(int32_t)(ag*256.0f);
                if(a8>=256){ memcpy(gv,qg,1536); } else { for(uint16_t i=0;i<1536;i++){ const int32_t v=(int32_t)gv[i]+((((int32_t)qg[i]-(int32_t)gv[i])*a8)>>8); gv[i]=(uint8_t)v; qg[i]=(uint8_t)v; } } } } }
          else { static bool* dummy=nullptr; (void)dummy; }
          if(!layStage_) layStage_=new hbnf::LayerStage(); if(layStage_) hbnfStageRun(layStage_,reinterpret_cast<uint8_t*>(lensOut_),lk,stageDt_,lsc,frame_->frame); } }
        {// g85e dark guard: a look that stays near black while the music is playing is re-rolled (owner rule: no extended black displays)
          static uint32_t darkSince=0,darkCool=0;const uint32_t nd=millis();
          const uint8_t* qd=reinterpret_cast<const uint8_t*>(lensOut_);uint32_t ad=0;for(uint16_t i=0;i<1536;i++)ad+=qd[i];
          uint16_t fsum=0;for(uint8_t fi=0;fi<16;fi++)fsum+=hbnfDbgFft[fi];hbnfLensLum=(uint16_t)(ad/1536u);hbnfFsumDbg=fsum;const bool dark=(ad/1536u)<8u&&(fsum>80u||frame_->audio.energy>50u);
          if(!dark)darkSince=0;else{if(!darkSince)darkSince=nd;else if((nd-darkSince)>1200u&&(int32_t)(nd-darkCool)>=0){darkCool=nd+900u;darkSince=0;hbnfDarkFires++;hbnfQuickNext=true;hbnfRerollRequested=true;}}
        }
        if(hbnfJrOn){ if(!hbnfJrBuf){ hbnfJrBuf=(HbnfJr*)calloc(48,sizeof(HbnfJr)); hbnfJrPF=(uint8_t*)malloc(1536); hbnfJrPK=(uint8_t*)malloc(1536); hbnfJrN=0; hbnfJrTot=0; hbnfJrMeanF=hbnfJrMeanK=2.0f; hbnfJrLast=0; }
          if(hbnfJrBuf&&hbnfJrPF&&hbnfJrPK){ const uint8_t* qf=reinterpret_cast<const uint8_t*>(lensOut_); uint32_t sf=0,sk=0;
            for(uint16_t i=0;i<1536;i++){ sf+=(uint32_t)abs((int)qf[i]-(int)hbnfJrPF[i]); }
            const float df=sf/1536.0f, dk=hbnfJrDL; const uint32_t tn=millis(); const uint32_t gap=hbnfJrLast?tn-hbnfJrLast:33u; hbnfJrLast=tn;
            if(hbnfJrN<48&&hbnfJrTot>10&&(df>2.5f*hbnfJrMeanF&&df>5.0f)){ HbnfJr& e=hbnfJrBuf[hbnfJrN++]; e.ms=tn; e.dF=(uint8_t)(df>255?255:df); e.dK=(uint8_t)(dk>255?255:dk); e.dt=(uint8_t)(gap>255?255:gap); e.kern=kernel;
              e.fl=(uint8_t)((frame_->variantMix<255?1:0)|(hbnfDarkFires&3u)<<1|((hbnfPartFires&3u)<<3)|(hbnfVirt?32:0)|((hbnfVarChanges&1u)<<6)); e.arch=hbnfArchOf(kernel); e.rr=(uint8_t)(hbnfLayOut.chord*255.0f); e.rsv=(uint8_t)(hbnfLayOut.leadOn*255.0f); }
            hbnfJrMeanF+=(df-hbnfJrMeanF)*0.05f; hbnfJrMeanK+=(dk-hbnfJrMeanK)*0.05f; if(hbnfJrTot<60000)hbnfJrTot++;
            memcpy(hbnfJrPF,qf,1536); } }
        else if(hbnfJrBuf){ free(hbnfJrBuf); free(hbnfJrPF); free(hbnfJrPK); hbnfJrBuf=nullptr; hbnfJrPF=hbnfJrPK=nullptr; }
        if(hbnfLatRing){ const uint8_t* q=reinterpret_cast<const uint8_t*>(lensOut_); uint32_t acc=0; for(uint16_t i=0;i<1536;i++)acc+=q[i]; HbnfLatRec& lr=hbnfLatRing[hbnfLatN%320u]; lr.us=micros(); lr.lum=(uint8_t)(acc/1536u); lr.k=(uint8_t)(si.kick*255.0f); lr.sn=(uint8_t)(si.snare*255.0f); lr.h=(uint8_t)(si.hat*255.0f); const uint32_t ag=(micros()-hbnfRxLastUs)/1000u; lr.age=(uint8_t)(ag>255u?255u:ag); hbnfLatN++; } }
      hbnfEdgeGuard(reinterpret_cast<uint8_t*>(lensOut_));
      HBNF_TAP(3,reinterpret_cast<const uint8_t*>(lensOut_)); if(hbnfFrmOn&&layStage_){ hbnfTapWV[0]=layStage_->tapW[0]; hbnfTapWV[1]=layStage_->tapW[1]; hbnfTapWV[2]=layStage_->tapW[2]; }
      { // g117: quiet mode temporal smoothing (about 0.2 s) removes frame-to-frame jitter/flash in every look; music mode is untouched
        static uint16_t* sm=nullptr; static bool smI=false;
        if(hbnfVirt){ if(!sm)sm=(uint16_t*)malloc(1536*sizeof(uint16_t));
          if(sm){ uint8_t* q=reinterpret_cast<uint8_t*>(lensOut_); const float a_=1.0f-expf(-(stageDt_>0.001f?stageDt_:0.03f)/(kernel==21u?0.70f:0.30f)); const int32_t a8=(int32_t)(a_*256.0f);
            if(!smI){ for(uint16_t k=0;k<1536;k++) sm[k]=(uint16_t)((uint16_t)q[k]<<8); smI=true; }
            else for(uint16_t k=0;k<1536;k++){ const int32_t d=((int32_t)q[k]<<8)-(int32_t)sm[k]; sm[k]=(uint16_t)((int32_t)sm[k]+((d*a8)>>8)); q[k]=(uint8_t)(sm[k]>>8); } } }
        else { smI=false; if(sm){ free(sm); sm=nullptr; } } }   // g121: give the 3 KB back while music plays
      for(uint16_t y=0;y<16;y++) for(uint16_t x=0;x<32;x++) {
        const uint16_t i=y*32u+x;
        const Rgb8 matrix=ditherOut(i,lensOut_[i].r,lensOut_[i].g,lensOut_[i].b);
        SEGMENT.setPixelColorXY(x,y,RGBW32(matrix.r,matrix.g,matrix.b,0));
      }
      hbnfPerfWorking.color+=hbnfCycles()-colorStart;
      if(mix==255u) deferOutput_=false;
    }
    canonicalMatrixFrame=frame_->frame;
    canonicalMatrixValid=true;
  }

  void setPixelColor(int x,int y,rgb pixel) { writePixel(x,y,pixel); }
  void setPixelColor(int index,rgb pixel) {
    const int width=SEGMENT.virtualWidth();
    writePixel(width?index%width:0,width?index/width:0,pixel);
  }

 private:
  uint8_t outputScale_=255;
  static Rgb8 hbnfScaleMatrixOutput(const Rgb8& canonical,uint8_t scale) {
    const Rgb8 gammaCorrected=SEGMENT.check2?Rgb8(gamma8(canonical.r),gamma8(canonical.g),gamma8(canonical.b)):canonical;
    return hbnf_brightness::scaleOutputPixel(gammaCorrected,canonical,scale);
  }

  // Temporal dithering: gamma and brightness are computed at 16 bits and the rounding error is carried to the
  // next frame per channel, which removes dark-end banding on 8-bit LEDs (matters most for dim scenes and night levels).
  uint16_t ditherLut_[256]; bool ditherLutGamma_=false, ditherLutReady_=false; int16_t ditherErr_[512*3]{};
  Rgb8 ditherOut(uint16_t i,uint8_t r,uint8_t g,uint8_t b) {
    const bool gm=SEGMENT.check2;
    if(!ditherLutReady_||ditherLutGamma_!=gm) {
      for(int v=0;v<256;v++) ditherLut_[v]=gm?(uint16_t)(powf(v/255.0f,2.2f)*65535.0f+0.5f):(uint16_t)(v*257);
      ditherLutGamma_=gm; ditherLutReady_=true;
    }
    const uint32_t sc=outputScale_;
    if(!sc) return Rgb8(0,0,0);
    const uint8_t in[3]={r,g,b}; uint8_t out[3];
    for(int c=0;c<3;c++) {
      int32_t v=(int32_t)(((uint32_t)ditherLut_[in[c]]*sc)/255u)+ditherErr_[i*3+c];
      int32_t q=(v+128)>>8; if(q<0)q=0; if(q>255)q=255;
      int32_t e=v-(q<<8); if(e>255)e=255; if(e<-255)e=-255;
      ditherErr_[i*3+c]=(int16_t)e; out[c]=(uint8_t)q;
    }
    return Rgb8(out[0],out[1],out[2]);
  }

  hbnf::AnimartrixAudioBridge audio_{};
  hbnf::SceneEngine2 lens_{}; hbnf::FeedbackField* fb_=nullptr; hbnf::FbStyle fbs_{}; uint32_t fbLastMs_=0;
  hbnf::GenDirector gen_{}; uint8_t genVibe_=1; hbnf::BeatStage stage_{}; hbnf::LayerStage* layStage_=nullptr; hbnf::FastOnset fast_{}; uint32_t fastMs_=0; float stageDt_=0.03f; hbnf::SubjectEngine subj_{}; float fbPh_=0.0f; uint8_t subjMask_[512]{};
  hbnf::LRgb lensIn_[512]{},lensOut_[512]{};
  uint32_t lensLastMs_=0;
  const CanonicalFrame* frame_=nullptr;
  uint8_t lastKernel_=255;
  uint16_t lastWidth_=0,lastHeight_=0;
  bool deferOutput_=false;

  __attribute__((noinline)) void writePixel(int x,int y,rgb pixel) {
    uint8_t r=pixel.red,g=pixel.green,b=pixel.blue;
    uint16_t tx=(uint16_t)x,ty=(uint16_t)y;
    if(frame_->variant.transform&1u) tx=(uint16_t)(31u-tx);
    if(frame_->variant.transform&2u) ty=(uint16_t)(15u-ty);
    if(frame_->variant.transform&4u){tx=(uint16_t)((tx+frame_->variant.salt%32u)%32u);ty=(uint16_t)((ty+(frame_->variant.salt>>5)%16u)%16u);}
    const uint32_t audioStart=hbnfCycles(); audio_.modulate(tx,ty,r,g,b);
    const uint32_t audioCycles=hbnfCycles()-audioStart; hbnfPerfWorking.audio+=audioCycles;
    if(hbnfPerfWorking.inKernel)hbnfPerfWorking.audioInKernel+=audioCycles;
    const uint32_t colorStart=hbnfCycles();
    const uint8_t hue=(uint8_t)(frame_->variant.palette*37u+frame_->variant.salt%31u+(int16_t)frame_->variant.hueOffset);
    const Rgb8 colored=hbnfPalette.mode==PALETTE_LEGACY?hueRotate(Rgb8(r,g,b),hue):hbnfPaletteColor(r,g,b,hue);
    const uint32_t colorCycles=hbnfCycles()-colorStart; hbnfPerfWorking.color+=colorCycles;
    if(hbnfPerfWorking.inKernel)hbnfPerfWorking.colorInKernel+=colorCycles;
    const Rgb8 rendered=composeVibeColor(colored,*frame_,tx,ty);
    if(x>=0&&x<32&&y>=0&&y<16&&tx<32&&ty<16) canonicalMatrixPixels[ty*32u+tx]=rendered;
    if(deferOutput_) return;
    const Rgb8 matrix=hbnfScaleMatrixOutput(rendered,outputScale_);
    SEGMENT.setPixelColorXY(tx,ty,RGBW32(matrix.r,matrix.g,matrix.b,0));
  }

  static Rgb8 blend(const Rgb8& from,const Rgb8& to,uint8_t mix) {
    const uint16_t inv=255u-mix;
    return Rgb8((uint8_t)(((uint16_t)from.r*inv+(uint16_t)to.r*mix+127u)/255u),
                (uint8_t)(((uint16_t)from.g*inv+(uint16_t)to.g*mix+127u)/255u),
                (uint8_t)(((uint16_t)from.b*inv+(uint16_t)to.b*mix+127u)/255u));
  }
};
static FoundationAnimartrix foundationAnimartrix;

#if defined(HBNF_PACKET20_DIAGNOSTICS)
// Single volatile in-RAM snapshot. The packet runner aborts on restart; this
// state is never represented as durable across a reboot.
struct Packet20Snapshot {
  FoundationRuntime runtime;
  FoundationAnimartrix::DiagnosticState renderer;
  PaletteSelection palette;
  OverlayState commandOverlay;
  HbnfLiveSnapshot live;
  HbnfPerfFrame perfWorking,perfLatest;
  render_parameters animationState;
  oscillators timingState;
  modulators movementState;
  rgb pixelState;
  Rgb8 matrixPixels[32*16];
  Rgb8 transitionPixels[32*16];
  uint32_t matrixOutput[32*16];
  uint32_t auxOutput[23];
  uint32_t matrixFrame=0,companionFrames=0,lastDdpSendMs=0;
  uint8_t companionNonzero=0,effectId=255,segmentPalette=0;
  bool matrixValid=false;
};
static_assert(std::is_trivially_copyable<FoundationRuntime>::value,"Packet20 runtime snapshot must be byte-copyable");
static_assert(std::is_trivially_copyable<FoundationAnimartrix::DiagnosticState>::value,"Packet20 renderer snapshot must be byte-copyable");
enum class Packet20SnapshotState : uint8_t { IDLE, REQUESTED, CAPTURING, READY, RESTORED, FAILED };
static Packet20Snapshot packet20Saved{};
static Packet20Snapshot packet20Verify{};
static bool packet20SavedValid=false,packet20RestoreVerified=false;
static uint32_t packet20SnapshotId=0,packet20SnapshotHash=0,packet20SnapshotGeneration=0;
static volatile Packet20SnapshotState packet20SnapshotState=Packet20SnapshotState::IDLE;
static volatile bool packet20RestoreRequested=false;
static portMUX_TYPE packet20SnapshotMux=portMUX_INITIALIZER_UNLOCKED;
static uint8_t packet20Selected=255;
static bool packet20LastCommandAccepted=false;
static char packet20LastCommand[12]="";
static void packet20Capture(Packet20Snapshot& s);

static const char* packet20SnapshotStateName(Packet20SnapshotState state) {
  switch(state) {
    case Packet20SnapshotState::IDLE:return "IDLE";
    case Packet20SnapshotState::REQUESTED:return "REQUESTED";
    case Packet20SnapshotState::CAPTURING:return "CAPTURING";
    case Packet20SnapshotState::READY:return "READY";
    case Packet20SnapshotState::RESTORED:return "RESTORED";
    default:return "FAILED";
  }
}

// Called only by the Matrix renderer after a complete frame. The async JSON
// callback only queues a generation; all large copies remain renderer-owned.

static uint32_t packet20Hash(const Packet20Snapshot& s) {
  uint32_t h=2166136261u;
  auto add=[&](const void* data,size_t size) {
    const uint8_t* bytes=(const uint8_t*)data;
    for(size_t i=0;i<size;i++){h^=bytes[i];h*=16777619u;}
  };
#define HBNF_P20_HASH_FIELD(field) add(&s.field,sizeof(s.field))
  HBNF_P20_HASH_FIELD(runtime);HBNF_P20_HASH_FIELD(renderer);HBNF_P20_HASH_FIELD(palette);
  HBNF_P20_HASH_FIELD(commandOverlay);HBNF_P20_HASH_FIELD(live);HBNF_P20_HASH_FIELD(perfWorking);
  HBNF_P20_HASH_FIELD(perfLatest);HBNF_P20_HASH_FIELD(animationState);HBNF_P20_HASH_FIELD(timingState);
  HBNF_P20_HASH_FIELD(movementState);HBNF_P20_HASH_FIELD(pixelState);add(s.matrixPixels,sizeof(s.matrixPixels));
  add(s.transitionPixels,sizeof(s.transitionPixels));add(s.matrixOutput,sizeof(s.matrixOutput));
  add(s.auxOutput,sizeof(s.auxOutput));
  HBNF_P20_HASH_FIELD(matrixFrame);HBNF_P20_HASH_FIELD(companionFrames);HBNF_P20_HASH_FIELD(lastDdpSendMs);HBNF_P20_HASH_FIELD(companionNonzero);
  HBNF_P20_HASH_FIELD(effectId);HBNF_P20_HASH_FIELD(segmentPalette);HBNF_P20_HASH_FIELD(matrixValid);
#undef HBNF_P20_HASH_FIELD
  return h?h:1u;
}

static void packet20Capture(Packet20Snapshot& s) {
  memcpy(&s.runtime,&runtime,sizeof(runtime));
  s.renderer=foundationAnimartrix.diagnosticCapture();
  memcpy(&s.palette,&hbnfPalette,sizeof(hbnfPalette));
  portENTER_CRITICAL(&hbnfOverlayMux);memcpy(&s.commandOverlay,&hbnfCommandOverlay,sizeof(hbnfCommandOverlay));portEXIT_CRITICAL(&hbnfOverlayMux);
  portENTER_CRITICAL(&hbnfLiveMux);memcpy(&s.live,&hbnfLive,sizeof(hbnfLive));portEXIT_CRITICAL(&hbnfLiveMux);
  portENTER_CRITICAL(&hbnfPerfMux);memcpy(&s.perfWorking,&hbnfPerfWorking,sizeof(hbnfPerfWorking));memcpy(&s.perfLatest,&hbnfPerfLatest,sizeof(hbnfPerfLatest));portEXIT_CRITICAL(&hbnfPerfMux);
  memcpy(&s.animationState,&animation,sizeof(animation));memcpy(&s.timingState,&timings,sizeof(timings));
  memcpy(&s.movementState,&move,sizeof(move));memcpy(&s.pixelState,&pixel,sizeof(pixel));
  memcpy(s.matrixPixels,canonicalMatrixPixels,sizeof(canonicalMatrixPixels));
  memcpy(s.transitionPixels,transitionFromPixels,sizeof(transitionFromPixels));
  for(uint8_t y=0;y<16;y++)for(uint8_t x=0;x<32;x++)s.matrixOutput[y*32u+x]=SEGMENT.getPixelColorXY(x,y);
  for(uint8_t i=0;i<23;i++)s.auxOutput[i]=strip.getPixelColor(512u+i);
  s.matrixFrame=canonicalMatrixFrame;s.matrixValid=canonicalMatrixValid;
  s.companionFrames=companionRenderCount;s.lastDdpSendMs=hbnfLastDdpSendMs;s.companionNonzero=companionLastNonzero;
  s.effectId=foundationEffectId;s.segmentPalette=SEGMENT.palette;
}

static bool packet20Same(const Packet20Snapshot& a,const Packet20Snapshot& b) {
#define HBNF_P20_SAME(field) (memcmp(&a.field,&b.field,sizeof(a.field))==0)
  return a.runtime.diagnosticEquivalent(b.runtime)&&FoundationAnimartrix::diagnosticSame(a.renderer,b.renderer)&&HBNF_P20_SAME(palette)&&
    HBNF_P20_SAME(commandOverlay)&&HBNF_P20_SAME(live)&&HBNF_P20_SAME(perfWorking)&&
    HBNF_P20_SAME(perfLatest)&&HBNF_P20_SAME(animationState)&&HBNF_P20_SAME(timingState)&&
    HBNF_P20_SAME(movementState)&&HBNF_P20_SAME(pixelState)&&
    memcmp(a.matrixPixels,b.matrixPixels,sizeof(a.matrixPixels))==0&&
    memcmp(a.transitionPixels,b.transitionPixels,sizeof(a.transitionPixels))==0&&
    memcmp(a.matrixOutput,b.matrixOutput,sizeof(a.matrixOutput))==0&&
    memcmp(a.auxOutput,b.auxOutput,sizeof(a.auxOutput))==0&&
    HBNF_P20_SAME(matrixFrame)&&HBNF_P20_SAME(companionFrames)&&HBNF_P20_SAME(lastDdpSendMs)&&HBNF_P20_SAME(companionNonzero)&&
    HBNF_P20_SAME(effectId)&&HBNF_P20_SAME(segmentPalette)&&HBNF_P20_SAME(matrixValid);
#undef HBNF_P20_SAME
}

static void packet20Restore() {
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
  portENTER_CRITICAL(&hbnfFrameTraceMux);hbnfFrameTrace.stop();portEXIT_CRITICAL(&hbnfFrameTraceMux);
#endif
  memcpy(&runtime,&packet20Saved,sizeof(runtime));
  runtime.diagnosticEndAfterRestore(millis());
  foundationAnimartrix.diagnosticRestore(packet20Saved.renderer);
  memcpy(&hbnfPalette,&packet20Saved.palette,sizeof(hbnfPalette));
  portENTER_CRITICAL(&hbnfOverlayMux);memcpy(&hbnfCommandOverlay,&packet20Saved.commandOverlay,sizeof(hbnfCommandOverlay));portEXIT_CRITICAL(&hbnfOverlayMux);
  portENTER_CRITICAL(&hbnfLiveMux);memcpy(&hbnfLive,&packet20Saved.live,sizeof(hbnfLive));portEXIT_CRITICAL(&hbnfLiveMux);
  portENTER_CRITICAL(&hbnfPerfMux);memcpy(&hbnfPerfWorking,&packet20Saved.perfWorking,sizeof(hbnfPerfWorking));memcpy(&hbnfPerfLatest,&packet20Saved.perfLatest,sizeof(hbnfPerfLatest));portEXIT_CRITICAL(&hbnfPerfMux);
  memcpy(&animation,&packet20Saved.animationState,sizeof(animation));memcpy(&timings,&packet20Saved.timingState,sizeof(timings));
  memcpy(&move,&packet20Saved.movementState,sizeof(move));memcpy(&pixel,&packet20Saved.pixelState,sizeof(pixel));
  memcpy(canonicalMatrixPixels,packet20Saved.matrixPixels,sizeof(canonicalMatrixPixels));
  memcpy(transitionFromPixels,packet20Saved.transitionPixels,sizeof(transitionFromPixels));
  canonicalMatrixFrame=packet20Saved.matrixFrame;canonicalMatrixValid=packet20Saved.matrixValid;
  companionRenderCount=packet20Saved.companionFrames;hbnfLastDdpSendMs=packet20Saved.lastDdpSendMs;companionLastNonzero=packet20Saved.companionNonzero;
  foundationEffectId=packet20Saved.effectId;SEGMENT.setPalette(packet20Saved.segmentPalette);
  for(uint8_t y=0;y<16;y++)for(uint8_t x=0;x<32;x++)SEGMENT.setPixelColorXY(x,y,packet20Saved.matrixOutput[y*32u+x]);
  for(uint8_t i=0;i<23;i++)strip.setPixelColor(512u+i,packet20Saved.auxOutput[i]);
  packet20Selected=runtime.variant().kernel;
}

#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
static uint8_t hbnfTraceReadKind=0; // 1 outlier, 2 normal reference, 3 worst
static uint32_t hbnfTraceReadCursor=0;
static void hbnfTraceVariantJson(JsonObject out,const hbnf_r6_outlier_trace::Record::Variant& v) {
  out["signature"]=v.signature;out["kernel"]=v.kernel;out["family"]=v.family;out["palette"]=v.palette;
  out["speed"]=v.speed;out["profileCode"]=v.profile;out["styleCode"]=v.style;out["amount"]=v.amount;
  out["hueOffset"]=v.hueOffset;out["transform"]=v.transform;out["warp"]=v.warp;
  out["salt"]=v.salt;out["dwellSeconds"]=v.dwellSeconds;
}
static void hbnfTraceRecordJson(JsonObject out,const hbnf_r6_outlier_trace::Record& r) {
  out["frameSequence"]=r.frameSequence;out["frame"]=r.frame;
  out["monotonicStartUsHi"]=hbnf_r6_outlier_trace::timestampHigh(r.monotonicUs);
  out["monotonicStartUsLo"]=hbnf_r6_outlier_trace::timestampLow(r.monotonicUs);
  out["wallElapsedUs"]=r.wallElapsedUs;out["traceCaptureBodyCycles"]=r.traceCaptureBodyCycles;
  out["freeHeapAtFrameEnd"]=r.freeHeap;
  JsonObject timing=out.createNestedObject("timing");
  timing["wholeCcountElapsedCycles"]=r.wholeFrameCycles;timing["framePreparationCcountElapsedCycles"]=r.schedulerCycles;
  timing["kernelGrossCcountElapsedCycles"]=r.kernelGrossCycles;timing["audioCcountElapsedCycles"]=r.audioCycles;
  timing["audioWithinKernelCcountElapsedCycles"]=r.audioInKernelCycles;
  timing["paletteCcountElapsedCycles"]=r.colorCycles;timing["paletteWithinKernelCcountElapsedCycles"]=r.colorInKernelCycles;
  timing["overlayCcountElapsedCycles"]=r.overlayCycles;
  timing["companionPrepCcountElapsedCycles"]=r.companionPrepCycles;timing["ddpSendCcountElapsedCycles"]=r.ddpSendCycles;
  timing["unaccountedCcountElapsedCycles"]=r.unaccountedCycles;
  timing["basis"]="CCOUNT elapsed core cycles; can include interruption/preemption; not task CPU time";
  JsonObject schedule=out.createNestedObject("executionContext");schedule["taskHandle"]=static_cast<uint32_t>(r.taskHandle);
  schedule["coreStart"]=r.coreStart;schedule["coreEnd"]=r.coreEnd;schedule["cpuMhzStart"]=r.cpuMhzStart;schedule["cpuMhzEnd"]=r.cpuMhzEnd;
  schedule["sameCore"]=r.coreStart==r.coreEnd;schedule["sameFrequency"]=r.cpuMhzStart==r.cpuMhzEnd;
  schedule["taskRuntimeStatsAvailable"]=false;
  JsonObject ctx=out.createNestedObject("runtime");ctx["scene"]=r.scene;ctx["vibe"]=r.vibe;ctx["motion"]=r.motion;
  ctx["matrixBrightness"]=r.matrixBrightness;ctx["auxBrightness"]=r.auxBrightness;ctx["audioResponse"]=r.audioResponse;
  ctx["matrixWidth"]=r.matrixWidth;ctx["matrixHeight"]=r.matrixHeight;ctx["paletteMode"]=r.paletteMode;
  ctx["paletteIndex"]=r.paletteIndex;ctx["variantMix"]=r.variantMix;ctx["audioSourcePresent"]=r.audioSourcePresent;
  JsonObject variant=out.createNestedObject("postVibeVariant");hbnfTraceVariantJson(variant,r.current);
  JsonObject previous=out.createNestedObject("previousVariant");hbnfTraceVariantJson(previous,r.previous);
  const char* afNames[17]={"bass","mid","treble","volume","peak","bassBody","midBody","trebleBody","bassPulse","midPulse","treblePulse","energy","lowEnergy","midEnergy","highEnergy","transient","slowEnergy"};
  JsonObject af=out.createNestedObject("audioFrame");for(uint8_t i=0;i<17;i++)af[afNames[i]]=r.audioFrame[i];
  const char* featureNames[13]={"energyShort","energyMedium","energySlow","lowPressure","lowTransient","midBody","midChange","highDetail","highTransient","spectralBrightness","spectralChange","activity","silenceConfidence"};
  JsonObject feat=out.createNestedObject("audioFeatures");for(uint8_t i=0;i<13;i++)feat[featureNames[i]]=r.audioFeatures[i];
  JsonArray fft=out.createNestedArray("fft16");for(uint8_t v:r.fft)fft.add(v);
  const char* inputNames[13]={"volume","bassAtt","midAtt","trebleAtt","bassPulse","midPulse","treblePulse","energy","lowEnergy","midEnergy","highEnergy","transient","slowEnergy"};
  JsonObject input=out.createNestedObject("vibeAudioInputFloatBits");for(uint8_t i=0;i<13;i++)input[inputNames[i]]=r.vibeAudioInputFloatBits[i];
  out["vibeAudioInputSilent"]=r.vibeAudioInputSilent;out["wledAudioVolumeFloatBits"]=r.volumeFloatBits;
  const char* axisNames[9]={"structure","flow","depth","symmetry","detail","paletteMotion","density","negativeSpace","transitionEnergy"};
  JsonObject axes=out.createNestedObject("vibeAxes");for(uint8_t i=0;i<9;i++)axes[axisNames[i]]=r.vibeAxes[i];
}
static void hbnfTraceJson(JsonObject p20) {
  JsonObject trace=p20.createNestedObject("frameContextTrace");
  bool enabled,worstValid;uint32_t count,overflow,outliers,referenceCount,referenceTotal,referenceOverflow,framesSeen;
  uint32_t thresholdCycles,readCursor;uint16_t traceCpuMHz;uint8_t readKind;
  portENTER_CRITICAL(&hbnfFrameTraceMux);
  enabled=hbnfFrameTrace.armed();count=hbnfFrameTrace.count();overflow=hbnfFrameTrace.overflowCount();
  outliers=hbnfFrameTrace.outlierCount();worstValid=hbnfFrameTrace.worstValid();
  referenceCount=(uint32_t)hbnfTraceReferences.count();referenceTotal=hbnfTraceReferences.total();referenceOverflow=hbnfTraceReferences.overflow();
  framesSeen=hbnfTraceFramesSeen;thresholdCycles=hbnfR6TraceThresholdCycles;traceCpuMHz=hbnfR6TraceCpuMHz;
  readKind=hbnfTraceReadKind;readCursor=hbnfTraceReadCursor;
  portEXIT_CRITICAL(&hbnfFrameTraceMux);
  trace["enabled"]=enabled;trace["outlierCapacity"]=HBNF_R6_OUTLIER_CAPACITY;trace["outlierRetainedCount"]=count;
  trace["outlierCount"]=outliers;trace["outlierOverflowCount"]=overflow;trace["worstValid"]=worstValid;
  trace["thresholdUs"]=42.03125;trace["thresholdCycles"]=thresholdCycles;
  trace["cpuMHzAtTraceStart"]=traceCpuMHz;trace["cpuMHzAtReadback"]=ESP.getCpuFreqMHz();
  trace["cpuTaskRuntimeStatsAvailable"]=false;
  trace["timingBasis"]="esp_timer monotonic wall elapsed plus ESP32 CCOUNT elapsed core cycles; CCOUNT is not task CPU time";
  trace["normalReferenceIntervalFrames"]=HBNF_R6_REFERENCE_INTERVAL;
  trace["normalReferenceCapacity"]=HBNF_R6_REFERENCE_CAPACITY;trace["normalReferenceRetainedCount"]=referenceCount;
  trace["normalReferenceTotalCount"]=referenceTotal;trace["normalReferenceOverwrittenCount"]=referenceOverflow;
  trace["framesSeen"]=framesSeen;
  if(enabled||!readKind)return;
  JsonObject row=trace.createNestedObject("readback");row["kind"]=readKind==1?"outlier":(readKind==2?"reference":"worst");row["cursor"]=readCursor;
  hbnf_r6_outlier_trace::Record r{};bool valid=false;
  portENTER_CRITICAL(&hbnfFrameTraceMux);
  if(readKind==1&&readCursor<count){r=hbnfFrameTrace.chronological(readCursor);valid=true;}
  else if(readKind==2&&readCursor<referenceCount){r=hbnfTraceReferences.chronological(readCursor);valid=true;}
  else if(readKind==3&&worstValid){r=hbnfFrameTrace.worst();valid=true;}
  portEXIT_CRITICAL(&hbnfFrameTraceMux);
  row["valid"]=valid;if(valid)hbnfTraceRecordJson(row,r);
}
#endif

static void packet20ServiceAtRendererSafePoint() {
  bool restore=false;
  uint32_t generation=0;
  portENTER_CRITICAL(&packet20SnapshotMux);
  if(packet20RestoreRequested) {
    packet20RestoreRequested=false;restore=true;
  } else if(packet20SnapshotState==Packet20SnapshotState::REQUESTED) {
    packet20SnapshotState=Packet20SnapshotState::CAPTURING;
    generation=packet20SnapshotGeneration;
  }
  portEXIT_CRITICAL(&packet20SnapshotMux);
  if(restore) {
    packet20Restore();
    packet20Capture(packet20Verify);
    const bool verified=packet20Same(packet20Saved,packet20Verify);
    portENTER_CRITICAL(&packet20SnapshotMux);
    packet20RestoreVerified=verified;
    if(verified) {
      packet20SavedValid=false;
      packet20SnapshotState=Packet20SnapshotState::RESTORED;
    } else packet20SnapshotState=Packet20SnapshotState::FAILED;
    portEXIT_CRITICAL(&packet20SnapshotMux);
    return;
  }
  if(!generation)return;
  if(!runtime.diagnosticActive()) {
    portENTER_CRITICAL(&packet20SnapshotMux);
    if(packet20SnapshotGeneration==generation)packet20SnapshotState=Packet20SnapshotState::FAILED;
    portEXIT_CRITICAL(&packet20SnapshotMux);
    return;
  }
  packet20Capture(packet20Saved);
  const uint32_t hash=packet20Hash(packet20Saved);
  portENTER_CRITICAL(&packet20SnapshotMux);
  if(packet20SnapshotGeneration==generation) {
    packet20SnapshotId=generation;packet20SnapshotHash=hash;packet20SavedValid=true;
    packet20RestoreVerified=false;packet20SnapshotState=Packet20SnapshotState::READY;
  }
  portEXIT_CRITICAL(&packet20SnapshotMux);
}

static bool packet20Command(JsonObjectConst command) {
  const char* op=command["op"]|"";
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
  if(!strcmp(op,"traceStart")) {
    if(!runtime.diagnosticActive()||!packet20SavedValid||hbnfTraceEnabled()||hbnfR6TraceStartConsumed||!hbnfTailEnabled)return false;
    portENTER_CRITICAL(&packet20SnapshotMux);const bool ready=packet20SnapshotState==Packet20SnapshotState::READY;portEXIT_CRITICAL(&packet20SnapshotMux);
    const uint16_t mhz=(uint16_t)ESP.getCpuFreqMHz();
    if(!ready||!mhz||mhz!=(F_CPU/1000000u))return false;
    portENTER_CRITICAL(&hbnfFrameTraceMux);
    hbnfR6TraceCpuMHz=mhz;
    hbnfR6TraceThresholdCycles=(uint32_t)mhz*42031u+(uint32_t)mhz/4u;
    hbnfTraceReferences.clear();hbnfTraceFramesSeen=0;hbnfTraceReadKind=0;hbnfTraceReadCursor=0;
    hbnfFrameTrace.start();hbnfR6TraceStartConsumed=hbnfR6TraceThresholdCycles!=0;
    if(!hbnfR6TraceStartConsumed)hbnfFrameTrace.stop();
    portEXIT_CRITICAL(&hbnfFrameTraceMux);
    if(!hbnfR6TraceStartConsumed)return false;
    return true;
  }
  if(!strcmp(op,"traceStop")) {
    if(!hbnfTraceEnabled())return false;
    portENTER_CRITICAL(&hbnfFrameTraceMux);hbnfFrameTrace.stop();portEXIT_CRITICAL(&hbnfFrameTraceMux);
    return true;
  }
  if(!strcmp(op,"traceRead")) {
    if(hbnfTraceEnabled()||!hbnfR6TraceStartConsumed||!command["cursor"].is<uint32_t>())return false;
    const char* kind=command["kind"]|"outlier";
    if(strcmp(kind,"outlier")&&strcmp(kind,"reference")&&strcmp(kind,"worst"))return false;
    const uint32_t cursor=command["cursor"].as<uint32_t>();
    if(!strcmp(kind,"worst")&&cursor!=0)return false;
    portENTER_CRITICAL(&hbnfFrameTraceMux);
    const bool valid=(!strcmp(kind,"outlier")&&cursor<hbnfFrameTrace.count())||
       (!strcmp(kind,"reference")&&cursor<hbnfTraceReferences.count())||(!strcmp(kind,"worst")&&hbnfFrameTrace.worstValid());
    if(valid){hbnfTraceReadKind=!strcmp(kind,"outlier")?1:(!strcmp(kind,"reference")?2:3);hbnfTraceReadCursor=cursor;}
    portEXIT_CRITICAL(&hbnfFrameTraceMux);
    return valid;
  }
#endif
  if(!strcmp(op,"begin")) {
    bool allowed=false;
    portENTER_CRITICAL(&packet20SnapshotMux);
    const bool restored=packet20SnapshotState==Packet20SnapshotState::RESTORED&&packet20RestoreVerified&&!packet20SavedValid;
    const bool initial=packet20SnapshotState==Packet20SnapshotState::IDLE&&!packet20SavedValid;
    allowed=(initial||restored)&&!runtime.diagnosticActive();
    if(allowed)packet20RestoreVerified=false;
    portEXIT_CRITICAL(&packet20SnapshotMux);
    if(!allowed)return false;
    runtime.diagnosticBegin();packet20RestoreVerified=false;packet20Selected=runtime.variant().kernel;
    return true;
  }
  if(!runtime.diagnosticActive())return false;
  if(!strcmp(op,"select")) {
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
    if(hbnfTraceEnabled())return false;
#endif
    if(!command["kernel"].is<uint8_t>())return false;
    const uint8_t kernel=command["kernel"].as<uint8_t>();
    if(!runtime.diagnosticSelectKernel(kernel))return false;
    packet20Selected=kernel;packet20RestoreVerified=false;return true;
  }
  if(!strcmp(op,"snapshot")) {
    bool queued=false;
    portENTER_CRITICAL(&packet20SnapshotMux);
    if(!packet20SavedValid&&packet20SnapshotState==Packet20SnapshotState::IDLE) {
      ++packet20SnapshotGeneration;if(!packet20SnapshotGeneration)++packet20SnapshotGeneration;
      packet20SnapshotState=Packet20SnapshotState::REQUESTED;queued=true;
    }
    portEXIT_CRITICAL(&packet20SnapshotMux);
    return queued;
  }
  if(!strcmp(op,"restore")) {
    if(!command["snapshotId"].is<uint32_t>())return false;
    bool queued=false;
    portENTER_CRITICAL(&packet20SnapshotMux);
    if(packet20SavedValid&&packet20SnapshotState==Packet20SnapshotState::READY&&
       !packet20RestoreRequested&&command["snapshotId"].as<uint32_t>()==packet20SnapshotId) {
      packet20RestoreRequested=true;packet20RestoreVerified=false;queued=true;
    }
    portEXIT_CRITICAL(&packet20SnapshotMux);
    return queued;
  }
  return false;
}
#endif

static void ensureFoundationMatrixSegment() {
  if (strip.getSegmentsNum() == 0 || foundationEffectId == 255) return;

  // WLED applies its configured boot preset in beginStrip() before usermod
  // setup. Take ownership after that restore and cancel any restored playlist
  // on every loop so it cannot reassert an ordinary WLED effect on segment 0.
  if (currentPlaylist >= 0) unloadPlaylist();
  Segment& matrix = strip.getSegment(0);
  if (matrix.mode != foundationEffectId) matrix.setMode(foundationEffectId);
  matrix.setOption(SEG_OPTION_ON, true);
}

static void ensureCompanionSegment() {
  if (strip.getSegmentsNum() < 2) strip.appendSegment(512,534);
  if (strip.getSegmentsNum() < 2) return;

  Segment& companion=strip.getSegment(1);
  if (companion.start != 512 || companion.stop != 534) companion.setGeometry(512,534);
  if (companion.mode != foundationEffectId) companion.setMode(foundationEffectId);
  companion.setOption(SEG_OPTION_ON,true);
  companion.setOpacity(255);

  for (size_t i=2;i<strip.getSegmentsNum();++i) {
    Segment& extra=strip.getSegment(i);
    if (extra.start == 512 && extra.stop == 534) extra.deactivate();
  }
}

static Rgb8 fieldColor(const CanonicalFrame& f,uint16_t x,uint16_t y,uint16_t width,uint16_t height) {
  return renderFoundationPixel(f,x,y,width,height);
}

static uint32_t packed(const Rgb8& c) {
  return RGBW32(c.r,c.g,c.b,0);
}


// ---- Matrix games (1 or 2 players, join by client id). States: 0 idle 1 lobby 2 countdown 3 play 4 over. ----
static portMUX_TYPE hbnfGameMux=portMUX_INITIALIZER_UNLOCKED;
static hbnf::Snake hbnfSnake; static hbnf::Pong hbnfPong; static hbnf::Breakout hbnfBreakout; static hbnf::Tetris hbnfTetris; static hbnf::Flappy hbnfFlappy;
static hbnf::Maze* hbnfMaze=nullptr; static hbnf::Racer* hbnfRacer=nullptr; static hbnf::Frogger* hbnfFrogger=nullptr; static hbnf::Invaders* hbnfInvaders=nullptr; static hbnf::Invaders2* hbnfInvaders2=nullptr; static hbnf::Snake2 hbnfSnake2; static hbnf::Tetris2 hbnfTetris2; static hbnf::Breakout2 hbnfBreakout2; static hbnf::Flappy2 hbnfFlappy2;
static hbnf::Game* hbnfGame=nullptr;
static hbnf::Four* hbnfFour=nullptr; static hbnf::Dino* hbnfDino=nullptr; static hbnf::Tron* hbnfTron=nullptr;
static hbnf::Hockey* hbnfHockey=nullptr; static hbnf::Putt* hbnfPutt=nullptr; static hbnf::Lander* hbnfLander=nullptr; static int16_t hbnfGV[2]={-1,-1};
static uint8_t hbnfGameId=0; // 1 snake 2 pong 3 breakout 4 tetris 5 flappy 6 snake2 7 tetris2 8 breakout2 9 flappy2
static uint8_t hbnfGSt=0,hbnfGNeed=1; static uint32_t hbnfGSlot[2]={0,0},hbnfGSeen[2]={0,0}; static bool hbnfGLegacy=false; static hbnf::PauseState hbnfGamePause;
static hbnf::Input hbnfGamePending{};
static bool hbnfGameInputDirty=false;
static uint32_t hbnfGameLastInputMs=0,hbnfGameLastStepMs=0,hbnfGameOverMs=0,hbnfGCdMs=0;
static const uint32_t HBNF_GAME_IDLE_MS=45000u,HBNF_GAME_LOBBY_MS=120000u,HBNF_GAME_OVER_SHOW_MS=30000u,HBNF_GAME_CD_MS=3000u,HBNF_GAME_STALE_MS=12000u;
static int8_t hbnfGT[2]={-1,-1}; static uint8_t hbnfGRdy=0; // bit per slot: ready (lobby) / wants rematch (game over)
static bool hbnfGameActive(){return hbnfGSt!=0;}
static uint32_t hbnfGSeed=0; // fixed seed from the client (challenges); 0 = clock
static uint8_t hbnfGStopWhy=0; static uint32_t hbnfGStopAt=0,hbnfGStopCid=0; // why the last game ended: 1 lobby timeout, 2 idle, 3 over screen done, 4 client exit, 5 json stop, 6 alloc, 9 other
static void hbnfGameStop(uint8_t why=9,uint32_t cid=0){hbnfGStopWhy=why;hbnfGStopAt=millis();hbnfGStopCid=cid;portENTER_CRITICAL(&hbnfGameMux);hbnfGame=nullptr;hbnfGameId=0;hbnfGSt=0;hbnfGSlot[0]=hbnfGSlot[1]=0;hbnfGLegacy=false;hbnfGameInputDirty=false;hbnfGT[0]=hbnfGT[1]=-1;hbnfGRdy=0;hbnfGamePause.reset();portEXIT_CRITICAL(&hbnfGameMux);}
static uint8_t hbnfGameIdFor(const char* n){
  static const char* const N[21]={"snake","pong","breakout","tetris","flappy","snake2","tetris2","breakout2","flappy2","invaders","invaders2","frogger","maze","moto","racer","four","dino","tron","hockey","putt","lander"};
  for(uint8_t i=0;i<21;i++) if(!strcmp(n,N[i])) return i+1; return 0; }
static hbnf::Game* hbnfGameObj(uint8_t id){
  switch(id){case 19:if(!hbnfHockey)hbnfHockey=new(std::nothrow) hbnf::Hockey;return hbnfHockey;case 20:if(!hbnfPutt)hbnfPutt=new(std::nothrow) hbnf::Putt;return hbnfPutt;case 21:if(!hbnfLander)hbnfLander=new(std::nothrow) hbnf::Lander;return hbnfLander;case 16:if(!hbnfFour)hbnfFour=new(std::nothrow) hbnf::Four;return hbnfFour;case 17:if(!hbnfDino)hbnfDino=new(std::nothrow) hbnf::Dino;return hbnfDino;case 18:if(!hbnfTron)hbnfTron=new(std::nothrow) hbnf::Tron;return hbnfTron;
    case 1:return &hbnfSnake;case 2:return &hbnfPong;case 3:return &hbnfBreakout;case 4:return &hbnfTetris;case 5:return &hbnfFlappy;
    case 6:return &hbnfSnake2;case 7:return &hbnfTetris2;case 8:return &hbnfBreakout2;case 9:return &hbnfFlappy2;case 10:if(!hbnfInvaders)hbnfInvaders=new(std::nothrow) hbnf::Invaders;return hbnfInvaders;case 11:if(!hbnfInvaders2)hbnfInvaders2=new(std::nothrow) hbnf::Invaders2;return hbnfInvaders2;case 12:if(!hbnfFrogger)hbnfFrogger=new(std::nothrow) hbnf::Frogger;return hbnfFrogger;case 13:if(!hbnfMaze)hbnfMaze=new(std::nothrow) hbnf::Maze;return hbnfMaze;case 14:return nullptr; /* Dirt Track removed */ case 15:if(!hbnfRacer)hbnfRacer=new(std::nothrow) hbnf::Racer;return hbnfRacer;default:return nullptr;} }
static void hbnfGameBegin(uint32_t now){ // reset the game and enter play
  if(!hbnfGame) return; hbnfGame->reset(hbnfGSeed?hbnfGSeed:(now^0x9E3779B9u)); hbnfGamePending=hbnf::Input{};
  hbnfGV[0]=hbnfGV[1]=-1; hbnfGamePending.p2human=(hbnfGNeed>1); hbnfGameInputDirty=(hbnfGameId>=16); /* new games learn at once whether a second player is in */ hbnfGameLastInputMs=hbnfGameLastStepMs=now; hbnfGameOverMs=0; hbnfGamePause.reset(); hbnfGSt=3; }
static int hbnfGameSlotOf(uint32_t cid){ if(hbnfGLegacy) return 0; if(!cid) return -1; if(hbnfGSlot[0]==cid) return 0; if(hbnfGSlot[1]==cid) return 1; return -1; }
static bool hbnfGameOpen(const char* name,uint32_t cid,bool solo,uint32_t now){
  const uint8_t id=hbnfGameIdFor(name); if(!id||!cid) return false; hbnf::Game* const go=hbnfGameObj(id); if(!go) return false;
  portENTER_CRITICAL(&hbnfGameMux);
  hbnfGameId=id; hbnfGame=go; hbnfGLegacy=false; hbnfGSlot[0]=cid; hbnfGSlot[1]=0; hbnfGSeen[0]=now; hbnfGSeen[1]=0;
  const bool cpuCapable=(id==2||id==16||id==18||id==19||id==20);
  hbnfGNeed=(cpuCapable||(id>=6&&id!=10&&id<12))?((solo&&cpuCapable)?1:2):1; hbnfGameLastInputMs=now; hbnfGCdMs=now; hbnfGRdy=0; hbnfGSt=hbnfGNeed>1?1:2;
  portEXIT_CRITICAL(&hbnfGameMux); return true; }
static bool hbnfGameJoin(uint32_t cid,uint32_t now){
  bool ok=false; portENTER_CRITICAL(&hbnfGameMux);
  if(hbnfGSt!=0&&cid){
    if(hbnfGSlot[0]==cid){hbnfGSeen[0]=now;ok=true;}
    else if(hbnfGSlot[1]==cid){hbnfGSeen[1]=now;ok=true;}
    else if(hbnfGSt==1&&hbnfGNeed>1&&(hbnfGSlot[1]==0||now-hbnfGSeen[1]>HBNF_GAME_STALE_MS)){ hbnfGSlot[1]=cid; hbnfGSeen[1]=now; hbnfGRdy=0; hbnfGameLastInputMs=now; ok=true; }
  }
  portEXIT_CRITICAL(&hbnfGameMux); return ok; }
static void hbnfGameApply(uint32_t cid,char d,bool hasAxis,int8_t axis,uint32_t now){
  portENTER_CRITICAL(&hbnfGameMux);
  const int sl=hbnfGameSlotOf(cid);
  if(hbnfGSt>=2&&sl>=0){
    if(!hbnfGLegacy) hbnfGSeen[sl]=now;
    if(hbnfGSt==3){
      if(!hbnfGamePause.paused()){
      if(d){ bool ok=true; hbnf::Dir dir=hbnf::RIGHT; if(d=='u')dir=hbnf::UP; else if(d=='d')dir=hbnf::DOWN; else if(d=='l')dir=hbnf::LEFT; else if(d=='r')dir=hbnf::RIGHT; else if(d=='x')dir=hbnf::DROP; else ok=false;
        if(ok){ if(sl==0){hbnfGamePending.dir=dir;hbnfGamePending.dirSet=true;} else {hbnfGamePending.dir2=dir;hbnfGamePending.dir2Set=true;} } }
      if(hasAxis){ if(sl==0) hbnfGamePending.p1=axis; else hbnfGamePending.p2=axis; }
      hbnfGameInputDirty=true; }
    }
    hbnfGameLastInputMs=now; }
  portEXIT_CRITICAL(&hbnfGameMux); }
static void hbnfGameStatus(uint32_t cid,char* out,size_t n){
  portENTER_CRITICAL(&hbnfGameMux);
  const uint8_t st=hbnfGSt,gid=hbnfGameId,need=hbnfGNeed; const int sl=hbnfGameSlotOf(cid); const bool a=hbnfGSlot[0]!=0||hbnfGLegacy,b=hbnfGSlot[1]!=0,paused=hbnfGamePause.paused();
  hbnf::Game* g=st>=3?hbnfGame:nullptr; const uint32_t cd=hbnfGCdMs; portEXIT_CRITICAL(&hbnfGameMux);  // before reset() a game object holds no valid score
  const uint32_t now=millis(); const int rem=(st==2)?(int)(HBNF_GAME_CD_MS>now-cd?HBNF_GAME_CD_MS-(now-cd):0):0;
  snprintf(out,n,"{\"s\":%u,\"g\":%u,\"n\":%u,\"a\":%u,\"b\":%u,\"me\":%d,\"p1\":%u,\"p2\":%u,\"w\":%u,\"cd\":%d,\"l\":%u,\"x\":%u,\"r\":%u,\"e\":%u,\"z\":%u}",st,gid,need,a?1:0,b?1:0,sl,g?(unsigned)g->points():0,g?(unsigned)g->score2():0,g?(unsigned)g->winner():0,rem,g?(unsigned)g->livesLeft():0,g?(unsigned)g->extra():0,(unsigned)hbnfGRdy,(unsigned)hbnfGSeed,paused?1:0); }
static bool hbnfGameCommand(JsonObjectConst g,uint32_t now){ // legacy JSON path (single unlabeled client)
  const char* op=g["op"]|"";
  if(!strcmp(op,"stop")){hbnfGameStop(5);return true;}
  if(!strcmp(op,"start")){
    const uint8_t id=hbnfGameIdFor(g["name"]|""); if(!id)return false; hbnfGSeed=0;
    portENTER_CRITICAL(&hbnfGameMux); hbnfGameId=id; hbnfGame=hbnfGameObj(id); hbnfGLegacy=true; hbnfGSlot[0]=hbnfGSlot[1]=0; hbnfGNeed=1; hbnfGameBegin(now); portEXIT_CRITICAL(&hbnfGameMux); return true; }
  if(!strcmp(op,"input")){
    if(hbnfGSt!=3||hbnfGamePause.paused()) return false;
    const char* d=g["dir"]|""; portENTER_CRITICAL(&hbnfGameMux);
    if(*d){ hbnf::Dir dir=hbnf::RIGHT; bool ok=true; if(!strcmp(d,"up"))dir=hbnf::UP; else if(!strcmp(d,"down"))dir=hbnf::DOWN; else if(!strcmp(d,"left"))dir=hbnf::LEFT; else if(!strcmp(d,"right"))dir=hbnf::RIGHT; else ok=false; if(ok){hbnfGamePending.dir=dir;hbnfGamePending.dirSet=true;} }
    if(!g["p1"].isNull())hbnfGamePending.p1=(int8_t)constrain(g["p1"].as<int>(),-1,1);
    if(!g["p2"].isNull()){hbnfGamePending.p2=(int8_t)constrain(g["p2"].as<int>(),-1,1);hbnfGamePending.p2human=true;}
    hbnfGameInputDirty=true;hbnfGameLastInputMs=now; portEXIT_CRITICAL(&hbnfGameMux); return true; }
  if(!strcmp(op,"restart")){ if(!hbnfGameId) return false; portENTER_CRITICAL(&hbnfGameMux); hbnfGameBegin(now); portEXIT_CRITICAL(&hbnfGameMux); return true; }
  return false; }
static void hbnfGameFlood(hbnf::Frame& f,hbnf::Px c){ for(int x=0;x<hbnf::GW;x++){ f.set(x,0,c); f.set(x,hbnf::GH-1,c); } }
// Game layer composited over the running animation (dimmed behind), faded in and out.
static hbnf::Frame* hbnfGF=nullptr; static uint16_t hbnfGAlpha=0; static uint32_t hbnfGFxMs=0;
static bool hbnfGameWanted(){ return hbnfGSt!=0||hbnfGAlpha>0; }
static void hbnfGameHud(hbnf::Frame& f,hbnf::Game* g,uint8_t gid){
  const hbnf::Px W{70,70,80},B{0,70,125},O{130,62,0};
  const unsigned s1=g->score(),s2=g->score2();
  switch(gid){
    case 1: case 5: case 17: hbnf::drawNum(f,1,1,s1,1,W,true); break;
    case 2: hbnf::drawNum(f,12-(s1>9?4:0),3,s1,1,B,true); hbnf::drawNum(f,20,3,s2,1,O,true); break;
    case 3: hbnf::drawNum(f,1,10,s1,1,W,true); break;
    case 4: hbnf::drawNum(f,1,1,g->extra(),1,W,true); break;
    case 6: case 9: hbnf::drawNum(f,1,1,s1,1,B,true); hbnf::drawNum(f,31-hbnf::numWidth(s2,1),1,s2,1,O,true); break;
    case 10: hbnf::drawNum(f,1,10,s1,1,W,true); break;
    case 11: hbnf::drawNum(f,1,10,s1,1,B,true); hbnf::drawNum(f,31-hbnf::numWidth(s2,1),10,s2,1,O,true); break;
    case 8: hbnf::drawNum(f,1,10,s1,1,B,true); hbnf::drawNum(f,31-hbnf::numWidth(s2,1),10,s2,1,O,true); break;
    default: break; } }
static bool hbnfGameCompose(uint8_t matrixBrightness){
  const uint32_t now=millis(); uint8_t st; hbnf::Game* g; hbnf::Input in; bool dirty; uint8_t gid,need; int8_t tg[2];
  portENTER_CRITICAL(&hbnfGameMux);
  st=hbnfGSt; g=hbnfGame; gid=hbnfGameId; need=hbnfGNeed; tg[0]=hbnfGT[0]; tg[1]=hbnfGT[1];
  in=hbnfGamePending; in.v1=hbnfGV[0]; in.v2=hbnfGV[1]; hbnfGV[0]=hbnfGV[1]=-1; dirty=hbnfGameInputDirty; hbnfGameInputDirty=false; hbnfGamePending.dirSet=false; hbnfGamePending.dir2Set=false;
  portEXIT_CRITICAL(&hbnfGameMux);
  const uint32_t dtf=hbnfGFxMs?now-hbnfGFxMs:0; hbnfGFxMs=now; const uint32_t stepA=dtf>200u?200u*255u/550u:dtf*255u/550u;
  const bool want=(st!=0&&g);
  if(!hbnfGF){ if(!want) return false; hbnfGF=new(std::nothrow) hbnf::Frame; if(!hbnfGF){ hbnfGameStop(); return false; } hbnfGF->clear(); hbnfGAlpha=0; }
  if(want){ hbnfGAlpha=(uint16_t)((hbnfGAlpha+stepA)>255u?255u:(hbnfGAlpha+stepA)); }
  else { hbnfGAlpha=(uint16_t)(hbnfGAlpha>stepA?hbnfGAlpha-stepA:0); if(!hbnfGAlpha){ delete hbnfGF; hbnfGF=nullptr; hbnfGFxMs=0; return false; } }
  hbnf::Frame& f=*hbnfGF;
  if(want){
    bool over=false; uint32_t since=now-hbnfGameLastInputMs; bool paused=false; portENTER_CRITICAL(&hbnfGameMux); paused=hbnfGamePause.paused(); if(paused&&st==3){hbnfGameLastInputMs=now;hbnfGameLastStepMs=now;since=0;} portEXIT_CRITICAL(&hbnfGameMux);
    bool stopped=false;
    if(st==1){
      if(since>HBNF_GAME_LOBBY_MS){hbnfGameStop(1);stopped=true;}
      else{ f.clear(); const bool blink=((now/350u)&1u)!=0; const bool j1=hbnfGSlot[0]!=0,j2=hbnfGSlot[1]!=0;
        const bool r1=(hbnfGRdy&1)!=0,r2=(hbnfGRdy&2)!=0; hbnf::drawDigit(f,4,2,1,3,j1?((r1||!j2)?hbnf::Px{0,170,255}:(blink?hbnf::Px{0,170,255}:hbnf::Px{0,50,80})):hbnf::Px{0,35,55}); hbnf::drawDigit(f,19,2,2,3,j2?(r2?hbnf::Px{255,130,0}:(blink?hbnf::Px{255,130,0}:hbnf::Px{70,35,0})):(blink?hbnf::Px{110,55,0}:hbnf::Px{30,15,0}));
        for(int y=0;y<hbnf::GH;y++) f.set(15,y,{40,40,40}); hbnfGameFlood(f,(r1&&r2)?hbnf::Px{0,200,70}:(j2?hbnf::Px{20,20,20}:(blink?hbnf::Px{70,70,70}:hbnf::Px{0,0,0}))); }
    } else if(st==2){
      const uint32_t e=now-hbnfGCdMs; if(e>=HBNF_GAME_CD_MS){ portENTER_CRITICAL(&hbnfGameMux); hbnfGameBegin(now); hbnfGT[0]=hbnfGT[1]=-1; portEXIT_CRITICAL(&hbnfGameMux); st=3; in=hbnf::Input{}; dirty=false; tg[0]=tg[1]=-1; }
      else { f.clear(); const int d=3-(int)(e/1000u); const uint32_t ph=e%1000u; const uint8_t v=(uint8_t)(255-ph*190u/1000u); hbnf::drawDigit(f,11,0,d,3,{v,v,v});
        if(hbnfGNeed>1&&hbnfGSlot[0]) for(int y=5;y<11;y++) f.set(1,y,{0,170,255}); if(hbnfGSlot[1]) for(int y=5;y<11;y++) f.set(30,y,{255,130,0}); }
    }
    if(st==3&&paused){ if(dirty)g->input(in); g->render(f); for(int y=5;y<11;y++){f.set(15,y,{255,220,80});f.set(17,y,{255,220,80});} }
    else if(!stopped&&(st==3||st==4)){
      if(st==3&&since>HBNF_GAME_IDLE_MS){hbnfGameStop(2);stopped=true;}
      else{
        if(g->over()){ if(!hbnfGameOverMs){hbnfGameOverMs=now; portENTER_CRITICAL(&hbnfGameMux); hbnfGSt=4; portEXIT_CRITICAL(&hbnfGameMux);} else if(now-hbnfGameOverMs>HBNF_GAME_OVER_SHOW_MS){hbnfGameStop(3);stopped=true;} over=true; }
        else { for(int sl=0;sl<2;sl++) if(tg[sl]>=0){ const int8_t c=g->paddle(sl); if(c>=0){ const int8_t ax=c<tg[sl]?1:(c>tg[sl]?-1:0); if(sl==0) in.p1=ax; else in.p2=ax; dirty=true; } }
          if(dirty) g->input(in); uint32_t dt=now-hbnfGameLastStepMs; if(dt>100u)dt=100u; hbnfGameLastStepMs=now; g->step(dt); if(g->over()){ over=true; if(!hbnfGameOverMs){hbnfGameOverMs=now; portENTER_CRITICAL(&hbnfGameMux); hbnfGSt=4; portEXIT_CRITICAL(&hbnfGameMux);} } }
        if(!stopped){ g->render(f);
          if(!over) hbnfGameHud(f,g,gid);
          else { if(gid!=16) for(int y=0;y<hbnf::GH;y++)for(int x=0;x<hbnf::GW;x++){ hbnf::Px& p=f.p[y][x]; p.r/=4;p.g/=4;p.b/=4; }
            const unsigned s1=g->points(),s2=g->score2();
            if(need>1||gid==16||gid==18||gid==19){ const uint8_t w=g->winner(); const bool on=((now/250u)&1u)!=0; const hbnf::Px c=w==1?hbnf::Px{0,170,255}:(w==2?hbnf::Px{255,130,0}:hbnf::Px{200,200,200});
              if(on){ for(int y=0;y<hbnf::GH;y++){ f.set(0,y,c); f.set(hbnf::GW-1,y,c);} }
              const int sc=(s1>99||s2>99)?1:2; if(gid!=16) hbnf::drawNum(f,2,sc==2?3:5,s1,sc,{0,170,255},false); if(gid!=16) hbnf::drawNum(f,30-hbnf::numWidth(s2,sc),sc==2?3:5,s2,sc,{255,130,0},false); }
            else { const int sc=s1>999?1:2; const int w=hbnf::numWidth(s1,sc); hbnf::drawNum(f,(32-w)/2,sc==2?3:5,s1,sc,{255,236,200},false); } } } }
    }
  }
  const uint8_t scale=hbnf_brightness::outputScale(matrixBrightness);
  const uint32_t a=hbnfGAlpha; const uint32_t bgS=255u-a*(255u-64u)/255u; // animation stays visible at ~25% behind the game
  const uint16_t w=SEGMENT.virtualWidth(),h=SEGMENT.virtualHeight();
  for(uint16_t y=0;y<h&&y<hbnf::GH;y++)for(uint16_t x=0;x<w&&x<hbnf::GW;x++){
    const uint32_t bg=SEGMENT.getPixelColorXY(x,y); uint32_t r=((bg>>16)&255u)*bgS/255u,gg=((bg>>8)&255u)*bgS/255u,b=(bg&255u)*bgS/255u;
    const hbnf::Px& p=f.p[y][x];
    if(p.r|p.g|p.b){ Rgb8 c(p.r,p.g,p.b); const Rgb8 o=hbnf_brightness::scaleOutputPixel(c,c,scale); r=(r*(255u-a)+o.r*a)/255u; gg=(gg*(255u-a)+o.g*a)/255u; b=(b*(255u-a)+o.b*a)/255u; }
    SEGMENT.setPixelColorXY(x,y,packed(Rgb8((uint8_t)r,(uint8_t)gg,(uint8_t)b))); }
  return true;
}


// ---- Native audio visualizers (selected over JSON; persist until "off"). ----
static hbnf::VizAnalysis hbnfVizAn;
static hbnf::VizSpectrum hbnfVizSpectrum;
static hbnf::VizRings hbnfVizRings;
static hbnf::VizFire hbnfVizFire;
static hbnf::VizPlasma hbnfVizPlasma;
static hbnf::VizFountain hbnfVizFountain;
static volatile uint8_t hbnfVizMode=0; // 0 off,1 spectrum,2 rings,3 fire,4 plasma,5 fountain
static uint32_t hbnfVizLastMs=0;
static bool hbnfVizCommand(JsonVariantConst v){
  if(v.isNull()){hbnfVizMode=0;return true;}
  const char* m=v.is<const char*>()?v.as<const char*>():"";
  uint8_t id=0;
  if(!strcmp(m,"spectrum"))id=1;else if(!strcmp(m,"rings"))id=2;else if(!strcmp(m,"fire"))id=3;else if(!strcmp(m,"plasma"))id=4;else if(!strcmp(m,"fountain"))id=5;else if(strcmp(m,"off"))return false;
  hbnfVizLastMs=0;hbnfVizMode=id;return true;
}
static bool hbnfVizAuto=false;
static uint32_t hbnfVizAutoNextMs=0,hbnfVizAutoStartMs=0,hbnfVizAutoEndMs=0,hbnfVizQuietSince=0,hbnfVizRand=0x9E3779B9u;
static uint8_t hbnfVizAutoMode=0;
static uint32_t hbnfVizRnd(){hbnfVizRand^=hbnfVizRand<<13;hbnfVizRand^=hbnfVizRand>>17;hbnfVizRand^=hbnfVizRand<<5;return hbnfVizRand;}
static void hbnfVizReadAudio(hbnf::VizAudio& a){
  um_data_t* um=nullptr;
  if(UsermodManager::getUMData(&um,USERMOD_ID_AUDIOREACTIVE)&&um&&um->u_size>=3&&um->u_data&&um->u_data[2]){
    const uint8_t* fft=reinterpret_cast<const uint8_t*>(um->u_data[2]);
    float sum=0;
    for(int i=0;i<16;i++){float v=fft[i]/255.0f;v=hbnf::vclamp(v*1.15f);a.band[i]=v;sum+=v;}
    a.bass=(a.band[0]+a.band[1]+a.band[2])/3.0f;
    float m=0;for(int i=4;i<10;i++)m+=a.band[i];a.mid=m/6.0f;
    float t=0;for(int i=11;i<16;i++)t+=a.band[i];a.treble=t/5.0f;
    a.energy=sum/16.0f;
  }
}
// Per-vibe interlude schedule. Returns visualizer id (0 = normal animation) and a 0..255 fade.
static uint8_t hbnfVizAutoPick(Vibe vibe,uint32_t now,float energy,uint8_t& fade){
  fade=255;
  const bool loud=energy>0.10f;
  if(hbnfVizAutoMode){
    if(energy<0.04f){ if(!hbnfVizQuietSince)hbnfVizQuietSince=now; } else hbnfVizQuietSince=0;
    const bool quietLong=hbnfVizQuietSince&&now-hbnfVizQuietSince>4000u;
    if(quietLong||now>=hbnfVizAutoEndMs){hbnfVizAutoMode=0;if(quietLong&&hbnfVizAutoNextMs<now+30000u)hbnfVizAutoNextMs=now+30000u;return 0;}
    const uint32_t inMs=now-hbnfVizAutoStartMs,outMs=hbnfVizAutoEndMs-now;
    const uint32_t edge=inMs<outMs?inMs:outMs;
    if(edge<700u)fade=(uint8_t)(255u*edge/700u);
    return hbnfVizAutoMode;
  }
  if(!hbnfVizAutoNextMs){hbnfVizAutoNextMs=now+60000u+(hbnfVizRnd()%30000u);return 0;}
  if(now<hbnfVizAutoNextMs||!loud)return 0;
  static const uint8_t pool[5][3]={{2,2,4},{1,2,2},{3,1,3},{4,5,4},{2,4,5}}; // chill,groove,heavy,psychedelic,cosmic
  static const uint16_t gapS[5]={150,100,80,90,130};
  const uint8_t vi=vibe<5?vibe:1;
  hbnfVizAutoMode=pool[vi][hbnfVizRnd()%3];
  hbnfVizAutoStartMs=now;hbnfVizAutoEndMs=now+22000u+(hbnfVizRnd()%12000u);hbnfVizQuietSince=0;
  hbnfVizAutoNextMs=hbnfVizAutoEndMs+(uint32_t)gapS[vi]*1000u+(hbnfVizRnd()%40000u);
  hbnfVizLastMs=0;
  fade=0;return hbnfVizAutoMode;
}
static bool hbnfVizRender(uint8_t matrixBrightness,Vibe vibe){
  const uint32_t now=millis();
  hbnf::VizAudio a{};
  hbnfVizReadAudio(a);
  uint8_t mode=hbnfVizMode,fade=255;
  if(!mode){ if(!hbnfVizAuto)return false; mode=hbnfVizAutoPick(vibe,now,a.energy,fade); if(!mode)return false; }
  float dt=hbnfVizLastMs?((now-hbnfVizLastMs)/1000.0f):0.033f;hbnfVizLastMs=now;
  if(dt<0.005f)dt=0.005f;if(dt>0.1f)dt=0.1f;
  hbnfVizAn.update(a,dt);
  hbnf::VFrame f;
  switch(mode){
    case 1:hbnfVizSpectrum.render(a,hbnfVizAn,f);break;
    case 2:hbnfVizRings.render(a,hbnfVizAn,f,dt);break;
    case 3:hbnfVizFire.render(a,hbnfVizAn,f,dt);break;
    case 4:hbnfVizPlasma.render(a,hbnfVizAn,f,dt);break;
    default:hbnfVizFountain.render(a,hbnfVizAn,f,dt);break;
  }
  const uint8_t base=hbnf_brightness::outputScale(matrixBrightness);
  const uint8_t scale=(uint8_t)(((uint16_t)base*fade+127u)/255u);
  const uint16_t w=SEGMENT.virtualWidth(),h=SEGMENT.virtualHeight();
  for(uint16_t y=0;y<h&&y<hbnf::VH;y++)for(uint16_t x=0;x<w&&x<hbnf::VW;x++){
    const hbnf::VRgb& p=f.p[y][x];
    const Rgb8 c(gamma8(p.r),gamma8(p.g),gamma8(p.b));
    const Rgb8 o=hbnf_brightness::scaleOutputPixel(c,c,scale);
    SEGMENT.setPixelColorXY(x,y,packed(o));
  }
  return true;
}

static void mode_hbnf_foundation(void) {
  const bool matrixSegment=SEGMENT.start==0;
  if(matrixSegment){hbnfPerfWorking=HbnfPerfFrame{};hbnfPerfWorking.active=true;hbnfPerfWorking.start=hbnfCycles();
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
    hbnfTraceStartFrame();
#endif
  }
  const uint32_t schedulerStart=hbnfCycles();
  const CanonicalFrame& f=runtime.frame();
  if(matrixSegment){hbnfPerfWorking.scheduler+=hbnfCycles()-schedulerStart;hbnfPerfWorking.kernel=f.variant.kernel;hbnfPerfWorking.variant=f.variant.signature;
    hbnfPacingObserve(f.variant.signature,f.variantMix,f.variant.kernel,millis());
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
    if(hbnfTraceFrameActive)hbnfTraceFrame=&f;
#endif
  }

  // The virtual type-80 bus is Matrix segment 1. Handle it before asking WLED
  // whether the segment is 2D: mapped DDP segments can inherit 2D dimensions.
  if (SEGMENT.start == 512 && SEGLEN == 22) {
    const uint32_t companionStart=hbnfCycles();
    Rgb8 companion[22]{};
    renderCompanion22(f,[](const CanonicalFrame& frame,uint16_t x,uint16_t y) {
      (void)frame; return canonicalMatrixFrame?canonicalMatrixPixels[y*32u+x]:Rgb8{};
    },companion);
    uint8_t nonzero=0;
    for(uint16_t i=0;i<22;i++) {
      if(companion[i].r||companion[i].g||companion[i].b) nonzero++;
      SEGMENT.setPixelColor(i,packed(companion[i]));
    }
    companionLastNonzero=nonzero;
    companionRenderCount++;
    hbnfPerfWorking.companionPrep+=hbnfCycles()-companionStart;
    return;
  }

  if (SEGMENT.is2D()) {
    if(matrixSegment&&hbnfVizRender(f.controls.matrixBrightness,f.vibe)){
      if(hbnfGameWanted()&&hbnfGameCompose(f.controls.matrixBrightness))return;
      const uint32_t ovStart=hbnfCycles();
      if(!hbnfRenderCommandOverlay(f.controls.matrixBrightness,f.vibe))hbnfRenderLiveOverlay(f.controls.matrixBrightness);
      hbnfPerfWorking.overlay+=hbnfCycles()-ovStart;
      return;
    }
    foundationAnimartrix.beginFrame(f,millis());
    foundationAnimartrix.render(f.variant.kernel,f.variant.speed);
    if(matrixSegment&&hbnfGameWanted()&&hbnfGameCompose(f.controls.matrixBrightness))return;
    const uint32_t overlayStart=hbnfCycles();
    if(!hbnfRenderCommandOverlay(f.controls.matrixBrightness,f.vibe))hbnfRenderLiveOverlay(f.controls.matrixBrightness);
    hbnfPerfWorking.overlay+=hbnfCycles()-overlayStart;
#if defined(HBNF_PACKET20_DIAGNOSTICS)
    if(matrixSegment)packet20ServiceAtRendererSafePoint();
#endif
    return;
  }

  const uint16_t len=SEGLEN;
  for(uint16_t i=0;i<len;i++) {
    uint16_t x=0,y=0;
    if(len==22) perimeterCoord22((uint8_t)i,x,y);
    else { x=(uint16_t)(((uint32_t)i*31u)/(len>1?len-1:1)); y=15; }
    Rgb8 c=fieldColor(f,x,y,32,16);
    const Rgb8 gammaCorrected=SEGMENT.check2?Rgb8(gamma8(c.r),gamma8(c.g),gamma8(c.b)):c;
    SEGMENT.setPixelColor(i,packed(hbnf_brightness::scaleOutputPixel(gammaCorrected,c,hbnf_brightness::outputScale(f.controls.matrixBrightness))));
  }
}

static Scene sceneFrom(JsonVariantConst v,Scene fallback) {
  if (v.is<const char*>()) {
    const char* s=v.as<const char*>();
    if (!strcmp(s,"course-flow")) return COURSE_FLOW;
    if (!strcmp(s,"field-mix")) return FIELD_MIX;
    if (!strcmp(s,"hbnf-signature")) return SIGNATURE;
    if (!strcmp(s,"quiet-cosmos")) return QUIET_COSMOS;
    return fallback;
  }
  if (v.is<int>()) {
    int n=v.as<int>(); if(n<0)n=0; if(n>3)n=3;
    return (Scene)n;
  }
  return fallback;
}

static bool vibeFrom(JsonVariantConst v,Vibe& out) {
  if(v.is<int>()) { const int n=v.as<int>();if(n<0||n>(int)VIBE_AUTO)return false;out=(Vibe)n;return true; }
  if(!v.is<const char*>())return false;
  const char* s=v.as<const char*>();
  if(!strcmp(s,"chill"))out=VIBE_CHILL;
  else if(!strcmp(s,"groove"))out=VIBE_GROOVE;
  else if(!strcmp(s,"heavy"))out=VIBE_HEAVY;
  else if(!strcmp(s,"psychedelic"))out=VIBE_PSYCHEDELIC;
  else if(!strcmp(s,"cosmic"))out=VIBE_COSMIC;
  else if(!strcmp(s,"auto"))out=VIBE_AUTO;
  else return false;
  return true;
}

// UV follow: the Elite streams two UV levels (rim, bar) to the SP803E over DDP.
// The SP803E keeps its own solid and brightness settings; when this stream stops
// it returns to them after its realtime timeout. Default mode is off (no traffic).
struct HbnfUv{uint8_t mode[2]={0,0};uint8_t cap[2]={255,255};uint8_t base[2]={0,0};uint8_t gain[2]={128,128};uint8_t smooth=60;uint8_t out[2]={0,0};float env[2]={0,0};float pk[2]={60,60};uint32_t lastMs=0;uint8_t seq=0;uint8_t ip[4]={192,168,77,11};};
static HbnfUv hbnfUv;
struct HbnfAllOff{bool active=false;uint8_t m=24,a=24;uint8_t mode[2]={0,0};};static HbnfAllOff hbnfAllOff;
static uint8_t hbnfUvRing[150][2];static uint16_t hbnfUvRingN=0;static bool hbnfUvTest=false;static uint32_t hbnfUvTestNext=0;
static uint32_t hbnfUvTicks=0,hbnfUvFires=0,hbnfUvFills=0,hbnfUvDtMax=0;
static uint8_t hbnfTr[300][3];static uint16_t hbnfTrN=0;static bool hbnfTrReq=false;
static WiFiUDP hbnfUvUdp;
static void hbnfUvInit(){}
static void hbnfUvSend(uint8_t rim,uint8_t bar){
  if(!Network.isConnected())return;
  uint8_t p[16];
  hbnfUv.seq=(uint8_t)((hbnfUv.seq%15u)+1u);
  p[0]=0x41;p[1]=hbnfUv.seq;p[2]=0x0B;p[3]=1;
  p[4]=0;p[5]=0;p[6]=0;p[7]=66; // pixel 22 * 3 channels
  p[8]=0;p[9]=6;
  p[10]=rim;p[11]=rim;p[12]=rim;p[13]=bar;p[14]=bar;p[15]=bar;
  hbnfUvUdp.beginPacket(IPAddress(hbnfUv.ip[0],hbnfUv.ip[1],hbnfUv.ip[2],hbnfUv.ip[3]),4048);
  hbnfUvUdp.write(p,16);hbnfUvUdp.endPacket();
}
static void hbnfUvTick(const AudioFrame& a,uint32_t now){
  // Per lamp: mode 0 off, 1 solid at cap, 2 follow audio (ceiling cap, intensity gain 128=1.0x).
  if(now-hbnfUv.lastMs<20u)return;
  hbnfUv.lastMs=now;hbnfUvTicks++;
  const bool any=hbnfUv.mode[0]||hbnfUv.mode[1];
  static uint8_t hbnfUvOffSend=0;
  static float hbnfUvPls[2]={0,0};
  if(!any){hbnfUv.out[0]=hbnfUv.out[1]=0;hbnfUv.env[0]=hbnfUv.env[1]=0;static uint32_t hbnfUvZ=0;if(hbnfUvOffSend){hbnfUvOffSend--;hbnfUvSend(0,0);}else if(now-hbnfUvZ>=250u){hbnfUvZ=now;hbnfUvSend(0,0);}return;}
  hbnfUvOffSend=30;
  // hbnfUvPunch: beat-locked. Rim = kick/transient pulses, bar = mid/treble pulses; band energy only as a faint floor.
  const uint8_t hbnfUvP0=a.bassPulse>a.transient?a.bassPulse:a.transient;
  const uint8_t hbnfUvF0=(uint8_t)(a.lowEnergy/6u);
  const uint8_t tr=hbnfUvP0>hbnfUvF0?hbnfUvP0:hbnfUvF0;
  const uint8_t hbnfUvP1=a.treblePulse>a.midPulse?a.treblePulse:a.midPulse;
  const uint8_t hbnfUvF1=(uint8_t)((a.midEnergy>a.highEnergy?a.midEnergy:a.highEnergy)/3u);
  const uint8_t tb=hbnfUvP1>hbnfUvF1?hbnfUvP1:hbnfUvF1;
  uint8_t raw[2]={tr,tb};
  bool hbnfUvMute=false;
  {// hbnfUvStale: constant or silent audio must never hold UV on (frozen frame, AGC-amplified noise).
    static uint32_t hbnfUvStaleSig=0,hbnfUvStaleSince=0;
    const uint32_t sg=((uint32_t)a.bassPulse<<24)^((uint32_t)a.transient<<16)^((uint32_t)a.lowEnergy<<8)^((uint32_t)a.midEnergy)^((uint32_t)a.highEnergy<<12)^((uint32_t)a.treblePulse<<4)^((uint32_t)a.midPulse<<20);
    if(sg!=hbnfUvStaleSig){hbnfUvStaleSig=sg;hbnfUvStaleSince=now;}
    const bool stale=(now-hbnfUvStaleSince)>400u;
    const bool quiet=((uint16_t)a.lowEnergy+a.midEnergy+a.highEnergy)<14u;
    hbnfUvMute=(stale||quiet);
  }
  {// hbnfUvBeat: bass onsets drive fixed-shape pulses; tempo lock fills missed beats once locked
    static float pv=0,fpk=24,pvb=0,fpkb=24,P=500.0f;static uint32_t lastT=0,lastB=0,lastNow=0;static uint8_t conf=0,fills=0;
    float dt=(float)(now-lastNow);if(lastNow==0||dt>200.0f)dt=23.0f;lastNow=now;
    float fl=(float)a.bass-pv;pv=(float)a.bass;if(fl<0)fl=0;
    fpk*=0.9985f;if(fl>fpk)fpk=fl;if(fpk<24.0f)fpk=24.0f;
    const float mb=(float)(a.mid>a.treble?a.mid:a.treble);
    float flb=mb-pvb;pvb=mb;if(flb<0)flb=0;
    fpkb*=0.9985f;if(flb>fpkb)fpkb=flb;if(fpkb<24.0f)fpkb=24.0f;
    static float bpkA=60,bpkB=60;static bool armA=true,armB=true;
    bpkA*=0.996f;if((float)a.bass>bpkA)bpkA=(float)a.bass;if(bpkA<60.0f)bpkA=60.0f;
    bpkB*=0.996f;if(mb>bpkB)bpkB=mb;if(bpkB<60.0f)bpkB=60.0f;
    if(!armA&&(float)a.bass<0.4f*bpkA)armA=true;
    if(!armB&&mb<0.4f*bpkB)armB=true;
    {const float tau=30.0f+1.5f*(float)hbnfUv.smooth;hbnfUvPls[0]*=expf(-dt/tau);hbnfUvPls[1]*=expf(-dt/(tau*0.8f));}
    if(hbnfUvMute){hbnfUvPls[0]=0;hbnfUvPls[1]=0;conf=0;fills=0;}
    else{
      bool fire=false;
      if(armA&&(float)a.bass>=0.55f*bpkA&&a.bass>=40&&(now-lastT)>140u){armA=false;
        uint32_t iv=now-lastT;lastT=now;fire=true;fills=0;
        if(iv>=260u&&iv<=1000u){float d=(float)iv-P;if(fabsf(d)<0.18f*P){P+=0.3f*d;if(conf<8)conf++;}else{if(conf>0)conf--;if(conf==0)P=(float)iv;}}
        else if(iv>1000u)conf=0;
      }else if(conf>=3&&fills<2&&(now-lastT)>(uint32_t)(P*1.12f)&&(now-lastT)<(uint32_t)(P*1.6f)){lastT+=(uint32_t)P;fills++;hbnfUvFills++;fire=true;}
      if(fire){float g=(float)a.bassPulse/255.0f;if(g<0.62f)g=0.62f;hbnfUvPls[0]=g;hbnfUvFires++;}
      if(armB&&mb>=0.55f*bpkB&&mb>=40.0f&&(now-lastB)>140u){armB=false;lastB=now;{float g=(float)a.treblePulse>(float)a.midPulse?(float)a.treblePulse/255.0f:(float)a.midPulse/255.0f;if(g<0.62f)g=0.62f;hbnfUvPls[1]=g;}}
    }
    if(hbnfUvTest&&(int32_t)(now-hbnfUvTestNext)>=0){hbnfUvTestNext=now+500u;hbnfUvPls[0]=1.0f;hbnfUvFires++;}
    raw[0]=(uint8_t)(hbnfUvPls[0]*255.0f);raw[1]=(uint8_t)(hbnfUvPls[1]*255.0f);
  }
  const float decay=0.45f+0.35f*((float)hbnfUv.smooth/100.0f);
  const float attack=0.95f-0.25f*((float)hbnfUv.smooth/100.0f);
  for(uint8_t i=0;i<2;i++){
    if(hbnfUv.mode[i]==0){hbnfUv.out[i]=0;hbnfUv.env[i]=0;continue;}
    if(hbnfUv.mode[i]==1){hbnfUv.out[i]=hbnfUv.cap[i];hbnfUv.env[i]=0;continue;}
    float n=hbnfUvPls[i];if(n>1.0f)n=1.0f;if(n<0.02f)n=0;
    hbnfUv.env[i]=n*255.0f;
    const float ex=0.4f+1.2f*((float)hbnfUv.gain[i]/255.0f);
    const float pk=(float)hbnfUv.cap[i];const float bs=fmaxf((float)hbnfUv.base[i],0.22f*pk);   // g90: Beat mode settles at a dim glow, never dark
    float v=pk>bs?bs+(pk-bs)*powf(n,ex):bs;
    if(v>255.0f)v=255.0f;
    hbnfUv.out[i]=(uint8_t)v;
  }
  {static uint32_t pn=0;uint32_t dd=now-pn;pn=now;uint8_t* e=hbnfTr[hbnfTrN%300];e[0]=tr;e[1]=hbnfUv.out[0];e[2]=(uint8_t)(dd>255?255:dd);hbnfTrN++;}
  {static uint32_t rp=0;uint32_t d2=now-rp;rp=now;uint8_t* r=hbnfUvRing[hbnfUvRingN%150];r[0]=(uint8_t)(d2>255?255:d2);r[1]=hbnfUv.out[0];hbnfUvRingN++;}
  hbnfUvSend(hbnfUv.out[0],hbnfUv.out[1]);
}
static void hbnfUvLamp(JsonObjectConst l,uint8_t i){
  const char* m=l["mode"]|"";
  if(!strcmp(m,"follow"))hbnfUv.mode[i]=2;else if(!strcmp(m,"solid"))hbnfUv.mode[i]=1;else if(!strcmp(m,"off"))hbnfUv.mode[i]=0;
  if(l["level"].is<int>())hbnfUv.cap[i]=(uint8_t)constrain(l["level"].as<int>(),0,255);
  if(l["base"].is<int>())hbnfUv.base[i]=(uint8_t)constrain(l["base"].as<int>(),0,255);
  if(l["gain"].is<int>())hbnfUv.gain[i]=(uint8_t)constrain(l["gain"].as<int>(),0,255);
}
static void hbnfUvCommand(JsonObjectConst u){
  // Legacy flat form: mode applies to both lamps; rim/bar ints set that lamp's level.
  const char* m=u["mode"]|"";
  for(uint8_t i=0;i<2;i++){
    if(!strcmp(m,"follow"))hbnfUv.mode[i]=2;else if(!strcmp(m,"solid"))hbnfUv.mode[i]=1;else if(!strcmp(m,"off"))hbnfUv.mode[i]=0;
  }
  if(u["rim"].is<int>())hbnfUv.cap[0]=(uint8_t)constrain(u["rim"].as<int>(),0,255);
  if(u["bar"].is<int>())hbnfUv.cap[1]=(uint8_t)constrain(u["bar"].as<int>(),0,255);
  if(u["rim"].is<JsonObjectConst>())hbnfUvLamp(u["rim"].as<JsonObjectConst>(),0);
  if(u["bar"].is<JsonObjectConst>())hbnfUvLamp(u["bar"].as<JsonObjectConst>(),1);
  if(u["gain"].is<int>()){uint8_t g=(uint8_t)constrain(u["gain"].as<int>(),0,255);hbnfUv.gain[0]=hbnfUv.gain[1]=g;}
  if(u["smooth"].is<int>())hbnfUv.smooth=(uint8_t)constrain(u["smooth"].as<int>(),0,100);
  const char* t=u["target"]|"";
  unsigned a1,a2,a3,a4;if(*t&&sscanf(t,"%u.%u.%u.%u",&a1,&a2,&a3,&a4)==4&&a1<256&&a2<256&&a3<256&&a4<256){hbnfUv.ip[0]=a1;hbnfUv.ip[1]=a2;hbnfUv.ip[2]=a3;hbnfUv.ip[3]=a4;}
}

class HbnfFoundationV1Usermod : public Usermod {
  bool routeRegistered_=false;
 public:
  void setup() override {
    noWifiSleep=true;
    hbnfUvInit();
    const uint32_t seed=(uint32_t)ESP.getEfuseMac() ^ esp_random() ^ micros();
    hbnfPacingRebuildMask();
    runtime.initialize(seed,millis());
    // Reserve WLED master brightness and segment opacity for transport/headroom.
    // Independent HBNF sliders apply in the Matrix renderer and before DDP.
    bri=255; briLast=255; strip.setBrightness(255,true);
    for (size_t i=0;i<strip.getSegmentsNum();++i) {
      Segment& seg=strip.getSegment(i);
      if (seg.isActive()) { seg.setOpacity(255); seg.setOption(SEG_OPTION_ON,true); }
    }
    foundationEffectId=strip.addEffect(255,&mode_hbnf_foundation,HBNF_FX_DATA);
    ensureFoundationMatrixSegment();
    ensureCompanionSegment();
  }

  void addToConfig(JsonObject& root) override {
    JsonObject h=root.createNestedObject("hbnfFoundationV1");
    h["matrixBrightness"]=hbnfAllOff.active?hbnfAllOff.m:runtime.controls().matrixBrightness;
    h["auxBrightness"]=hbnfAllOff.active?hbnfAllOff.a:runtime.controls().auxBrightness;
    {JsonObject u=h.createNestedObject("uv");const uint8_t* md=hbnfUv.mode;JsonArray am=u.createNestedArray("m");am.add(hbnfAllOff.active?hbnfAllOff.mode[0]:md[0]);am.add(hbnfAllOff.active?hbnfAllOff.mode[1]:md[1]);JsonArray ac=u.createNestedArray("c");ac.add(hbnfUv.cap[0]);ac.add(hbnfUv.cap[1]);JsonArray ab=u.createNestedArray("b");ab.add(hbnfUv.base[0]);ab.add(hbnfUv.base[1]);JsonArray ag=u.createNestedArray("g");ag.add(hbnfUv.gain[0]);ag.add(hbnfUv.gain[1]);u["s"]=hbnfUv.smooth;}
    h["vibe"]=(uint8_t)runtime.controls().vibe;
    h["motion"]=runtime.controls().motion;h["aresp"]=runtime.controls().audioResponse;h["energy"]=runtime.controls().energy;h["scene"]=(uint8_t)runtime.controls().scene;h["allOff"]=hbnfAllOff.active;
  }

  bool readFromConfig(JsonObject& root) override {
    JsonObject h=root["hbnfFoundationV1"];
    bool complete=!h.isNull() && !h["matrixBrightness"].isNull() && !h["auxBrightness"].isNull();
    uint8_t matrix=h["matrixBrightness"] | 24;
    uint8_t aux=h["auxBrightness"] | 24;
    runtime.restoreSettings(matrix,aux);
    {JsonObject u=h["uv"];if(!u.isNull()){for(uint8_t i=0;i<2;i++){if(u["m"][i].is<int>())hbnfUv.mode[i]=(uint8_t)constrain(u["m"][i].as<int>(),0,2);if(u["c"][i].is<int>())hbnfUv.cap[i]=(uint8_t)constrain(u["c"][i].as<int>(),0,255);if(u["b"][i].is<int>())hbnfUv.base[i]=(uint8_t)constrain(u["b"][i].as<int>(),0,255);if(u["g"][i].is<int>())hbnfUv.gain[i]=(uint8_t)constrain(u["g"][i].as<int>(),0,255);}if(u["s"].is<int>())hbnfUv.smooth=(uint8_t)constrain(u["s"].as<int>(),0,100);}}
    if(!h["vibe"].isNull()&&h["vibe"].is<int>()&&h["vibe"].as<int>()>=0&&h["vibe"].as<int>()<=(int)VIBE_AUTO)
      runtime.controls().vibe=(Vibe)h["vibe"].as<int>();
    {Controls& cc=runtime.controls();
     if(h["motion"].is<int>())cc.motion=(uint8_t)constrain(h["motion"].as<int>(),0,100);
     if(h["aresp"].is<int>())cc.audioResponse=(uint8_t)constrain(h["aresp"].as<int>(),0,100);
     if(h["energy"].is<int>())cc.energy=(uint8_t)constrain(h["energy"].as<int>(),0,100);
     if(h["scene"].is<int>())cc.scene=(Scene)constrain(h["scene"].as<int>(),0,3);
     if(h["allOff"].is<bool>()&&h["allOff"].as<bool>()){
       hbnfAllOff.active=true;hbnfAllOff.m=cc.matrixBrightness;hbnfAllOff.a=cc.auxBrightness;hbnfAllOff.mode[0]=hbnfUv.mode[0];hbnfAllOff.mode[1]=hbnfUv.mode[1];
       cc.matrixBrightness=0;cc.auxBrightness=0;hbnfUv.mode[0]=hbnfUv.mode[1]=0;
     }}
    return complete;
  }

  void connected() override {
    if(routeRegistered_) return;
    server.on("/hbnf/favicon-16.png",HTTP_GET,[](AsyncWebServerRequest* request){
      AsyncWebServerResponse* response=request->beginResponse_P(200,"image/png",HBNF_HOME_SCREEN_FAVICON_16_PNG,sizeof(HBNF_HOME_SCREEN_FAVICON_16_PNG));
      response->addHeader("Cache-Control","public, max-age=31536000, immutable");
      request->send(response);
    });
    server.on("/hbnf/favicon-32.png",HTTP_GET,[](AsyncWebServerRequest* request){
      AsyncWebServerResponse* response=request->beginResponse_P(200,"image/png",HBNF_HOME_SCREEN_FAVICON_32_PNG,sizeof(HBNF_HOME_SCREEN_FAVICON_32_PNG));
      response->addHeader("Cache-Control","public, max-age=31536000, immutable");
      request->send(response);
    });
    server.on("/hbnf/favicon-48.png",HTTP_GET,[](AsyncWebServerRequest* request){
      AsyncWebServerResponse* response=request->beginResponse_P(200,"image/png",HBNF_HOME_SCREEN_FAVICON_48_PNG,sizeof(HBNF_HOME_SCREEN_FAVICON_48_PNG));
      response->addHeader("Cache-Control","public, max-age=31536000, immutable");
      request->send(response);
    });
    server.on("/hbnf/g",HTTP_GET,[](AsyncWebServerRequest* request){
      auto GQ=[&](const char* k)->String{ AsyncWebParameter* q=request->getParam(k); return q?q->value():String(); };
      const String o=GQ("o"); const uint32_t cid=(uint32_t)strtoul(GQ("i").c_str(),nullptr,10); const uint32_t now=millis();
      if(o=="open"||o=="again") hbnfGSeed=(uint32_t)strtoul(GQ("e").c_str(),nullptr,10);
      if(o=="open") hbnfGameOpen(GQ("g").c_str(),cid,GQ("s")=="1",now);
      else if(o=="join") hbnfGameJoin(cid,now);
      else if(o=="in"){ const String vv=GQ("v"); if(vv.length()){ portENTER_CRITICAL(&hbnfGameMux); const int slv=hbnfGameSlotOf(cid); if(slv>=0&&hbnfGSt==3){ hbnfGameLastInputMs=now; if(!hbnfGamePause.paused()){ hbnfGV[slv]=(int16_t)constrain(vv.toInt(),0,4095); hbnfGameInputDirty=true; } } portEXIT_CRITICAL(&hbnfGameMux); }
        const String d=GQ("d"); const String p=GQ("p"); const String t=GQ("t"); hbnfGameApply(cid,d.length()?d[0]:0,p.length()>0,(int8_t)constrain(p.toInt(),-1,1),now);
        const String hb=GQ("h"); if(hb.length()){ portENTER_CRITICAL(&hbnfGameMux); if(hbnfGameSlotOf(cid)==0&&hbnfGSt==3){ hbnfGameLastInputMs=now; if(!hbnfGamePause.paused()){ hbnfGamePending.held=(uint8_t)(hb.toInt()&63); hbnfGameInputDirty=true; } } portEXIT_CRITICAL(&hbnfGameMux); }
        if(t.length()){ portENTER_CRITICAL(&hbnfGameMux); const int sl=hbnfGameSlotOf(cid); if(sl>=0&&hbnfGSt==3){hbnfGameLastInputMs=now;if(!hbnfGamePause.paused())hbnfGT[sl]=(int8_t)constrain(t.toInt(),-1,40);} portEXIT_CRITICAL(&hbnfGameMux); } }
      else if(o=="pause"){ const bool has=request->hasParam("p"); const bool requested=GQ("p")=="1"; portENTER_CRITICAL(&hbnfGameMux); const int sl=hbnfGameSlotOf(cid); if(sl>=0&&hbnfGSt==3){ if(has)hbnfGamePause.set(requested);else hbnfGamePause.toggle(); hbnfGamePending=hbnf::Input{}; hbnfGamePending.p2human=(hbnfGNeed>1); hbnfGV[0]=hbnfGV[1]=-1; hbnfGT[0]=hbnfGT[1]=-1; hbnfGameInputDirty=true; hbnfGameLastInputMs=now; hbnfGameLastStepMs=now; } portEXIT_CRITICAL(&hbnfGameMux); }
      else if(o=="stop"||o=="exit"){ if(hbnfGameSlotOf(cid)>=0||!cid) hbnfGameStop(4,cid); }
      else if(o=="again"){ portENTER_CRITICAL(&hbnfGameMux); if(hbnfGameId&&hbnfGameSlotOf(cid)>=0&&hbnfGSt>=3){ if(hbnfGSt==4){ const int sl2=hbnfGameSlotOf(cid); hbnfGRdy|=(uint8_t)(1u<<sl2); if(hbnfGNeed<2||hbnfGRdy==3){ hbnfGRdy=0; hbnfGSt=2; hbnfGCdMs=now; hbnfGameOverMs=0; hbnfGameLastInputMs=now; } else hbnfGameLastInputMs=now; } } portEXIT_CRITICAL(&hbnfGameMux); }
      else if(o=="ready"){ portENTER_CRITICAL(&hbnfGameMux); const int sl3=hbnfGameSlotOf(cid); if(hbnfGSt==1&&hbnfGNeed>1&&hbnfGSlot[1]&&sl3>=0){ hbnfGRdy|=(uint8_t)(1u<<sl3); hbnfGameLastInputMs=now; if(hbnfGRdy==3){ hbnfGRdy=0; hbnfGSt=2; hbnfGCdMs=now; } } portEXIT_CRITICAL(&hbnfGameMux); }
      char buf[240]; hbnfGameStatus(cid,buf,sizeof(buf));
      AsyncWebServerResponse* response=request->beginResponse(200,"application/json",buf);
      response->addHeader("Cache-Control","no-store"); // WLED DefaultHeaders already adds CORS; a second ACAO header makes browsers reject the response
      request->send(response);
    });
    server.on("/hbnf/lat",HTTP_GET,[](AsyncWebServerRequest* request){
      if(!hbnfLatRing){ hbnfLatRing=(HbnfLatRec*)calloc(320,sizeof(HbnfLatRec)); hbnfRxRing=(uint32_t*)calloc(512,4); hbnfLatN=0; hbnfRxN=0; request->send(200,"text/plain","armed"); return; }
      if(request->hasParam("reset")){ hbnfLatN=0; hbnfRxN=0; request->send(200,"text/plain","reset"); return; }
      const bool wantR=request->hasParam("r");
      AsyncWebServerResponse* response=wantR?request->beginResponse_P(200,"application/octet-stream",(const uint8_t*)hbnfRxRing,512*4):request->beginResponse_P(200,"application/octet-stream",(const uint8_t*)hbnfLatRing,320*sizeof(HbnfLatRec));
      response->addHeader("X-LatN",String(hbnfLatN)); response->addHeader("X-RxN",String(hbnfRxN)); response->addHeader("X-Rec",String((unsigned)sizeof(HbnfLatRec)));
      response->addHeader("Cache-Control","no-store"); request->send(response);
    });
    server.on("/hbnf/reboot",HTTP_POST,[](AsyncWebServerRequest* request){
      request->send(200,"text/plain","rebooting");
      xTaskCreate([](void*){ vTaskDelay(pdMS_TO_TICKS(400)); esp_restart(); },"hbnfrb",2048,nullptr,1,nullptr);
    });
    server.on("/hbnf/build.json",HTTP_GET,[](AsyncWebServerRequest* request){
      AsyncWebServerResponse* response=request->beginResponse_P(200,"application/json",HBNF_BUILD_JSON);
      response->addHeader("Cache-Control","no-store");
      request->send(response);
    });
    server.on("/hbnf",HTTP_GET,[](AsyncWebServerRequest* request){
      AsyncWebServerResponse* response=request->beginResponse_P(200,FPSTR(CONTENT_TYPE_HTML),HBNF_LOCAL_UI);
      response->addHeader("Cache-Control","no-store, no-cache, must-revalidate, max-age=0");
      response->addHeader("Pragma","no-cache");
      response->addHeader("Expires","0");
      request->send(response);
    });
    AsyncCallbackJsonWebHandler* liveHandler=new AsyncCallbackJsonWebHandler("/hbnf/live",[](AsyncWebServerRequest* request){
      AsyncWebHeader* origin=request->getHeader("Origin");
      AsyncWebHeader* host=request->getHeader("Host");
      const String expectedOrigin=host?(String("http://")+host->value()):String("");
      if(!origin||expectedOrigin.isEmpty()||origin->value()!=expectedOrigin) {
        request->send(403,"application/json","{\"ok\":false}");
        return;
      }
      DynamicJsonDocument doc(2048);
      DeserializationError error=deserializeJson(doc,(const uint8_t*)request->_tempObject);
      if(error||!hbnfAcceptLiveSnapshot(doc.as<JsonObjectConst>())) {
        request->send(400,"application/json","{\"ok\":false}");
        return;
      }
      request->send(200,"application/json","{\"ok\":true}");
    },1536);
    liveHandler->setMethod(HTTP_POST);
    liveHandler->setMaxContentLength(1536);
    server.addHandler(liveHandler);
    routeRegistered_=true;
  }

  void loop() override {
    runtime.tick(millis());
    hbnfUvTick(runtime.lastAudio(),millis());
    ensureFoundationMatrixSegment();
    ensureCompanionSegment();
    // WLED boot presets and its standard UI may rewrite global/segment brightness.
    // Keep both bus paths at unity; only the two HBNF-owned scales dim the outputs.
    if (bri != 255 || briLast != 255) { bri=255; briLast=255; strip.setBrightness(255,true); }
    for (size_t i=0;i<strip.getSegmentsNum();++i) {
      Segment& seg=strip.getSegment(i);
      if (seg.isActive() && (seg.opacity!=255 || !seg.on)) { seg.setOpacity(255); seg.setOption(SEG_OPTION_ON,true); }
    }
  }

  void addToJsonState(JsonObject& root) override {
    JsonObject h=root["HBNF"];
    if(h.isNull()) h=root.createNestedObject("HBNF");
    const Controls& c=runtime.controls();
    const AudioFrame& a=runtime.lastAudio();
    h["schema"]="foundation-v1";h["allOff"]=hbnfAllOff.active;h["persist"]=1;{JsonObject gs=h.createNestedObject("gameStop");gs["why"]=hbnfGStopWhy;gs["agoMs"]=hbnfGStopAt?(uint32_t)(millis()-hbnfGStopAt):0u;gs["cid"]=hbnfGStopCid;}
    if(hbnfTrReq){String hx;hx.reserve(1800);const uint16_t n=hbnfTrN<300?hbnfTrN:300;const uint16_t st=hbnfTrN<300?0:(hbnfTrN%300);for(uint16_t i=0;i<n;i++){const uint8_t* e=hbnfTr[(st+i)%300];char b6[7];snprintf(b6,7,"%02x%02x%02x",e[0],e[1],e[2]);hx+=b6;}h["uvTrace"]=hx;}
    {JsonObject u=h.createNestedObject("uv");static const char* mn[3]={"off","solid","follow"};JsonObject r=u.createNestedObject("rim");r["mode"]=mn[hbnfUv.mode[0]];r["level"]=hbnfUv.cap[0];r["base"]=hbnfUv.base[0];r["gain"]=hbnfUv.gain[0];r["out"]=hbnfUv.out[0];JsonObject b=u.createNestedObject("bar");b["mode"]=mn[hbnfUv.mode[1]];b["level"]=hbnfUv.cap[1];b["base"]=hbnfUv.base[1];b["gain"]=hbnfUv.gain[1];b["out"]=hbnfUv.out[1];u["smooth"]=hbnfUv.smooth;u["mode"]=(hbnfUv.mode[0]==hbnfUv.mode[1])?mn[hbnfUv.mode[0]]:"mixed";u["rimOut"]=hbnfUv.out[0];u["tk"]=hbnfUvTicks;u["fr"]=hbnfUvFires;u["fl"]=hbnfUvFills;if(hbnfUvTest){String hx;hx.reserve(320);const uint16_t n=hbnfUvRingN<150?hbnfUvRingN:150;const uint16_t st=hbnfUvRingN<150?0:(hbnfUvRingN%150);for(uint16_t i=0;i<n;i++){const uint8_t* e=hbnfUvRing[(st+i)%150];char b4[5];snprintf(b4,5,"%02x%02x",e[0],e[1]);hx+=b4;}u["trace"]=hx;}u["barOut"]=hbnfUv.out[1];}
    h["candidate"]=FPSTR(HBNF_CANDIDATE);
    h["transport"]="wled-native-ddp-unicast";
    h["effectId"]=foundationEffectId;
    h["scene"]=(uint8_t)c.scene;
    h["vibe"]=(uint8_t)c.vibe;h["fw"]="g163";h["atime"]=hbnfAudioTime;h["virt"]=hbnfVirt;h["rfs"]=hbnfRealFs;h["rrv"]=(int)hbnfRealRv;h["subj"]=hbnfSubjectsOn;h["bpm"]=(int)(hbnf::beat().bpm+0.5f);h["beatConf"]=(int)(hbnf::beat().conf*100.0f);
    h["activeVibe"]=(uint8_t)runtime.resolvedVibe();
    h["motion"]=c.motion;
    h["audioResponse"]=c.audioResponse;
    h["energy"]=c.energy;
    h["matrixBrightness"]=c.matrixBrightness;
    h["auxBrightness"]=c.auxBrightness;
    JsonObject palette=h["palette"];
    if(palette.isNull())palette=h.createNestedObject("palette");
    palette["mode"]=hbnfPalette.mode==PALETTE_WLED?"wled":(hbnfPalette.mode==PALETTE_SOLID?"solid":(hbnfPalette.mode==PALETTE_PROFILE?"profile":"legacy"));
    if(hbnfPalette.mode==PALETTE_PROFILE)palette["profile"]=hbnfPalette.index;
    if(hbnfPalette.mode==PALETTE_WLED)palette["index"]=hbnfPalette.index;
    if(hbnfPalette.mode==PALETTE_SOLID){JsonArray rgb=palette.createNestedArray("rgb");rgb.add(hbnfPalette.r);rgb.add(hbnfPalette.g);rgb.add(hbnfPalette.b);}
    OverlayState overlay;portENTER_CRITICAL(&hbnfOverlayMux);overlay=hbnfCommandOverlay;portEXIT_CRITICAL(&hbnfOverlayMux);
    if(overlayVisible(overlay,millis()))h["overlayId"]=overlay.id;else h["overlayId"]=nullptr;
    h["kernel"]=runtime.variant().kernel;
    h["variantSignature"]=runtime.variant().signature;
    h["variantDwellSeconds"]=runtime.variant().dwellSeconds;
    {JsonArray ku=h.createNestedArray("kernelUs");for(uint8_t k=0;k<28u;k++)ku.add(hbnfCycleUs(hbnfKernelUsQ4[k]<<4));}h["slowKernelMask"]=hbnf::slowKernelMask();h["genLevel"]=hbnfGenLevel;h["pacingEmaMs"]=(float)hbnfPacingEmaQ8/256.0f;h["pacingQuarantined"]=hbnfPacingQuarantined;{JsonArray ke=h.createNestedArray("kernelEmaMs");for(uint8_t k=0;k<28u;k++)ke.add((float)hbnfKernelEmaQ4[k]/16.0f);}
#if defined(HBNF_PACKET20_DIAGNOSTICS)
    JsonObject p20=h.createNestedObject("packet20Diagnostic");
    p20["enabled"]=runtime.diagnosticActive();p20["selectedKernel"]=runtime.variant().kernel;
    p20["snapshotValid"]=packet20SavedValid;p20["snapshotId"]=packet20SnapshotId;
    Packet20SnapshotState snapshotState;portENTER_CRITICAL(&packet20SnapshotMux);snapshotState=packet20SnapshotState;portEXIT_CRITICAL(&packet20SnapshotMux);
    p20["snapshotState"]=packet20SnapshotStateName(snapshotState);p20["snapshotGeneration"]=packet20SnapshotGeneration;
    p20["snapshotHash"]=packet20SnapshotHash;p20["restoreVerified"]=packet20RestoreVerified;
    p20["lastCommand"]=packet20LastCommand;p20["lastCommandAccepted"]=packet20LastCommandAccepted;
    // Raw ESP reset evidence for one bounded diagnostic boot; no heuristics.
    p20["resetReasonCore0"]=(int)rtc_get_reset_reason(0);
    p20["resetReasonCore1"]=(int)rtc_get_reset_reason(1);
    p20["espResetReason"]=(int)esp_reset_reason();
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
    hbnfTraceJson(p20);
#endif
#endif
    h["companionRenderCount"]=(uint32_t)companionRenderCount;
    h["companionLastNonzeroPixels"]=companionLastNonzero;
    HbnfPerfFrame perf; portENTER_CRITICAL(&hbnfPerfMux); perf=hbnfPerfLatest; portEXIT_CRITICAL(&hbnfPerfMux);
    JsonObject timing=h.createNestedObject("timing");
    timing["kernel"]=perf.kernel; timing["variantSignature"]=perf.variant;
    timing["wholeFrameUs"]=hbnfCycleUs(perf.whole);
    timing["kernelRenderUs"]=hbnfCycleUs(perf.kernelGross>perf.audioInKernel+perf.colorInKernel?perf.kernelGross-perf.audioInKernel-perf.colorInKernel:0);
    timing["audioModulationUs"]=hbnfCycleUs(perf.audio);
    timing["schedulerVariantUs"]=hbnfCycleUs(perf.scheduler);
    timing["paletteColorUs"]=hbnfCycleUs(perf.color);
    timing["overlayUs"]=hbnfCycleUs(perf.overlay);
    timing["companionPrepUs"]=hbnfCycleUs(perf.companionPrep);
    timing["companionDdpSendUs"]=hbnfCycleUs(perf.ddpSend);
    timing["auxProjectionAgeMs"]=(uint32_t)(millis()-hbnfLastDdpSendMs);
    timing["unaccountedUs"]=hbnfCycleUs(perf.unaccounted);
    timing["fps"]=strip.getFps(); timing["companionRenderCount"]=(uint32_t)companionRenderCount;
    timing["freeHeap"]=ESP.getFreeHeap(); timing["rssi"]=WiFi.RSSI(); timing["uptimeSec"]=millis()/1000u;
#if defined(HBNF_PACKET20_DIAGNOSTICS)
    JsonObject foundationTelemetry=h.createNestedObject("foundationTelemetry");
    bool tailsEnabled,tailOverflow=false;uint16_t tailCount;uint8_t tailKernel;double q[8][3]{};double maxima[8]{};double averages[8]{};
    portENTER_CRITICAL(&hbnfTailMux);tailsEnabled=hbnfTailEnabled;tailCount=hbnfTailCount;tailKernel=hbnfTailKernel;
    if(tailsEnabled&&tailCount){
      for(uint8_t metric=0;metric<8;metric++){
        tailOverflow|=hbnfTailHist[metric][HBNF_TAIL_BINS-1]!=0;
        const uint16_t targets[3]={(uint16_t)((tailCount+1)/2),(uint16_t)((95u*tailCount+99u)/100u),(uint16_t)((99u*tailCount+99u)/100u)};
        uint32_t cumulative=0;uint8_t qFound=0;
        for(uint16_t bin=0;bin<HBNF_TAIL_BINS;bin++){
          cumulative+=hbnfTailHist[metric][bin];
          while(qFound<3&&cumulative>=targets[qFound]){q[metric][qFound]=(bin*HBNF_TAIL_BIN_US+HBNF_TAIL_BIN_US/2)/1000.0;qFound++;}
        }
        averages[metric]=(double)hbnfTailSum[metric]/(1000.0*tailCount);maxima[metric]=hbnfTailMax[metric]/1000.0;
      }
    }
    portEXIT_CRITICAL(&hbnfTailMux);
    foundationTelemetry["enabled"]=tailsEnabled;foundationTelemetry["sampleCount"]=tailCount;foundationTelemetry["kernelId"]=tailKernel;
    foundationTelemetry["minimumFreeHeapBytes"]=esp_get_minimum_free_heap_size();
    foundationTelemetry["largestFreeBlockBytes"]=heap_caps_get_largest_free_block(MALLOC_CAP_8BIT);
    if(tailsEnabled&&tailCount){
      foundationTelemetry["frameMsAvg"]=averages[0];foundationTelemetry["frameMsP50"]=q[0][0];foundationTelemetry["frameMsP95"]=q[0][1];foundationTelemetry["frameMsP99"]=q[0][2];foundationTelemetry["frameMsMax"]=maxima[0];
      const char* stageP95[7]={"kernelMsP95","paletteMsP95","audioMsP95","schedulerMsP95","overlayMsP95","auxPrepareSendMsP95","unaccountedMsP95"};
      const char* stageAvg[7]={"kernelMsAvg","paletteMsAvg","audioMsAvg","schedulerMsAvg","overlayMsAvg","auxPrepareSendMsAvg","unaccountedMsAvg"};
      for(uint8_t stage=0;stage<7;stage++){foundationTelemetry[stageP95[stage]]=q[stage+1][1];foundationTelemetry[stageAvg[stage]]=averages[stage+1];}
      foundationTelemetry["frameTailBinResolutionUs"]=HBNF_TAIL_BIN_US;
      foundationTelemetry["frameTailOverflow"]=tailOverflow;
    }else{foundationTelemetry["frameMsAvg"]=nullptr;foundationTelemetry["frameMsP50"]=nullptr;foundationTelemetry["frameMsP95"]=nullptr;foundationTelemetry["frameMsP99"]=nullptr;foundationTelemetry["frameMsMax"]=nullptr;}
#endif
    bool liveActive;uint32_t liveSeen;uint16_t liveAcePot;uint8_t liveCount;char liveLabel[5]{};
    portENTER_CRITICAL(&hbnfLiveMux);liveActive=hbnfLive.active;liveSeen=hbnfLive.lastSeenMs;liveAcePot=hbnfLive.acePot;liveCount=hbnfLive.count;strlcpy(liveLabel,hbnfLive.label,sizeof(liveLabel));portEXIT_CRITICAL(&hbnfLiveMux);
    h["liveActive"]=liveActive&&(uint32_t)(millis()-liveSeen)<120000u;
    h["liveLabel"]=liveLabel;
    h["liveAcePot"]=liveAcePot;
    h["liveEntryCount"]=liveCount;
    JsonObject audio=h["audio"];
    if(audio.isNull()) audio=h.createNestedObject("audio");
    audio["bass"]=a.bass;
    audio["mid"]=a.mid;
    audio["treble"]=a.treble;
    audio["volume"]=a.volume;
    audio["peak"]=a.peak;
    audio["inGain"]=hbnfInGain;
    if(hbnfFrmOn){ String fh; fh.reserve(3080); for(uint16_t i=0;i<512;i++){ const uint32_t px=strip.getPixelColor(i); char b[8]; snprintf(b,8,"%02x%02x%02x",(unsigned)R(px),(unsigned)G(px),(unsigned)B(px)); fh+=b; } audio["frm"]=fh; audio["tw"]=((uint32_t)hbnfTapWV[0]<<16)|((uint32_t)hbnfTapWV[1]<<8)|hbnfTapWV[2]; audio["tq"]=((uint32_t)hbnfTap[3][0]<<16)|((uint32_t)hbnfTap[3][1]<<8)|hbnfTap[3][2]; }
    if(hbnfJrBuf){ String js; js.reserve(48*28); js+=String((unsigned)hbnfJrTot)+"f"+String(hbnfJrMeanF,1)+";"; for(uint8_t i=0;i<hbnfJrN;i++){ const HbnfJr&e=hbnfJrBuf[i]; js+=String((unsigned)(e.ms&0xFFFFFu))+","+String(e.dF)+","+String(e.dK)+","+String(e.dt)+","+String(e.kern)+","+String(e.fl)+","+String(e.arch)+","+String(e.rr)+","+String(e.rsv)+";"; } audio["jrs"]=js; }
    { JsonObject ly=audio.createNestedObject("lay"); const hbnf::LayerOut& L=hbnfLayOut; ly["on"]=hbnfLayOn; ly["eg"]=hbnfEdgeHits; ly["k"]=(int)(L.kick*100); ly["s"]=(int)(L.snare*100); ly["h"]=(int)(L.hat*100); ly["b"]=(int)(L.bass*100);
      ly["l"]=(int)(L.lead*100); ly["lo"]=(int)(L.leadOn*100); ly["p"]=(int)(L.pitch*100); ly["bed"]=(int)(L.bed*100); ly["ch"]=(int)(L.chord*100); ly["in"]=(int)(L.inten*100); ly["bd"]=(int)(L.build*100); ly["dr"]=(int)(L.drop*100); ly["mo"]=(int)(L.mood*100);
      ly["part"]=L.part; ly["parts"]=L.partCount; ly["nb"]=hbnfLay?hbnfLay->nb:0; ly["ns"]=hbnfLay?hbnfLay->ns:0; ly["seq"]=hbnfSpecSeq; ly["st"]=hbnfStageUs; ly["pu"]=hbnfPumpUs; ly["ext"]=hbnfSpecExt; ly["hmin"]=hbnfHeapMinK; ly["hc"]=(int)(getContiguousFreeHeap()/1024u); }
    { JsonArray ff=audio.createNestedArray("fft"); for(int i=0;i<16;i++)ff.add(hbnfDbgFft[i]); JsonArray fl=audio.createNestedArray("flux"); for(int i=0;i<5;i++)fl.add((int)(hbnfDbgFlux[i]*100.0f)); audio["musical"]=(int)(hbnfDbgMus*100.0f); audio["fluxBpm"]=(int)hbnfDbgBpm;audio["dkF"]=hbnfDarkFires;audio["lensLum"]=hbnfLensLum;audio["fsum"]=hbnfFsumDbg; audio["autoResp"]=(int)hbnfAutoResp; audio["autoSpd"]=(int)(hbnfAutoSpeed*100.0f); audio["nov"]=(int)(hbnfDbgNov*100.0f); }
  }

  void readFromJsonState(JsonObject& root) override {
    if(!root["on"].isNull()&&!root["on"].as<bool>()) {
      portENTER_CRITICAL(&hbnfOverlayMux);clearOverlay(hbnfCommandOverlay);portEXIT_CRITICAL(&hbnfOverlayMux);
    }
    JsonObject h=root["HBNF"];
    if(h.isNull()) return;
#if defined(HBNF_PACKET20_DIAGNOSTICS)
    if(!h["foundationTelemetry"]["enabled"].isNull()) {
      if(!hbnfTailSetEnabled(h["foundationTelemetry"]["enabled"].as<bool>()))return;
    }
    if(h.containsKey("packet20Diagnostic")) {
      JsonObjectConst command=h["packet20Diagnostic"].as<JsonObjectConst>();
      strlcpy(packet20LastCommand,command["op"]|"invalid",sizeof(packet20LastCommand));
      packet20LastCommandAccepted=packet20Command(command);
      if(!packet20LastCommandAccepted)return;
    }
#endif
    bool hbnfAoSet=false;
    if(h["allOff"].is<bool>()){
      Controls& cc=runtime.controls();
      if(h["allOff"].as<bool>()){
        if(!hbnfAllOff.active){hbnfAllOff.active=true;hbnfAllOff.m=cc.matrixBrightness;hbnfAllOff.a=cc.auxBrightness;hbnfAllOff.mode[0]=hbnfUv.mode[0];hbnfAllOff.mode[1]=hbnfUv.mode[1];}
        cc.matrixBrightness=0;cc.auxBrightness=0;hbnfUv.mode[0]=hbnfUv.mode[1]=0;hbnfAoSet=true;
        runtime.invalidateFrame();stateChanged=true;runtime.markConfigDirty(millis());
      }else if(hbnfAllOff.active){
        hbnfAllOff.active=false;cc.matrixBrightness=hbnfAllOff.m;cc.auxBrightness=hbnfAllOff.a;hbnfUv.mode[0]=hbnfAllOff.mode[0];hbnfUv.mode[1]=hbnfAllOff.mode[1];hbnfAoSet=true;
        runtime.invalidateFrame();stateChanged=true;runtime.markConfigDirty(millis());
      }
    }
    if(!hbnfAoSet&&hbnfAllOff.active&&(h.containsKey("uv")||(!h["matrixBrightness"].isNull()&&h["matrixBrightness"].as<int>()>0)||(!h["auxBrightness"].isNull()&&h["auxBrightness"].as<int>()>0))){Controls& c0=runtime.controls();c0.matrixBrightness=hbnfAllOff.m;c0.auxBrightness=hbnfAllOff.a;hbnfUv.mode[0]=hbnfAllOff.mode[0];hbnfUv.mode[1]=hbnfAllOff.mode[1];hbnfAllOff.active=false;runtime.markConfigDirty(millis());}
    if(h.containsKey("uv")){hbnfUvCommand(h["uv"].as<JsonObjectConst>());runtime.markConfigDirty(millis());}
    if(h["uvTrace"].is<int>())hbnfTrReq=h["uvTrace"].as<int>()!=0;
    if(h["uvTest"].is<int>())hbnfUvTest=h["uvTest"].as<int>()!=0;
    if(h.containsKey("palette"))hbnfApplyPalette(h["palette"]);
    if(h.containsKey("overlay"))hbnfAcceptOverlay(h["overlay"],h["overlay"].isNull(),millis());
    if(h.containsKey("viz"))hbnfVizCommand(h["viz"]);
    if(h["vizAuto"].is<bool>())hbnfVizAuto=h["vizAuto"].as<bool>();
    if(h.containsKey("game")){if(h["game"].isNull())hbnfGameStop();else hbnfGameCommand(h["game"].as<JsonObjectConst>(),millis());}
    Controls& c=runtime.controls();
    bool renderChanged=false,settingsChanged=false;
    const uint8_t hbM0=c.motion,hbA0=c.audioResponse,hbE0=c.energy;
    if(!h["motion"].isNull()) { uint8_t v=(uint8_t)constrain(h["motion"].as<int>(),0,100); renderChanged|=v!=c.motion; c.motion=v; }
    if(!h["audioResponse"].isNull()) { uint8_t v=(uint8_t)constrain(h["audioResponse"].as<int>(),0,100); renderChanged|=v!=c.audioResponse; c.audioResponse=v; }
    if(h["energy"].is<int>()) { const int raw=h["energy"].as<int>(); if(raw>=0&&raw<=100) { uint8_t v=(uint8_t)raw; renderChanged|=v!=c.energy; c.energy=v; } }
    if(!h["matrixBrightness"].isNull()) { uint8_t v=(uint8_t)constrain(h["matrixBrightness"].as<int>(),0,255); settingsChanged|=v!=c.matrixBrightness; c.matrixBrightness=v; }
    if(!h["auxBrightness"].isNull()) { uint8_t v=(uint8_t)constrain(h["auxBrightness"].as<int>(),0,255); settingsChanged|=v!=c.auxBrightness; c.auxBrightness=v; }
    bool vibeChanged=false;
    if(!h["vibe"].isNull()) { Vibe requested;if(vibeFrom(h["vibe"],requested)&&requested!=c.vibe){runtime.selectVibe(requested,millis());renderChanged=true;vibeChanged=true;} }
    if(h.containsKey("synth")){int sn=h["synth"].isNull()?-1:h["synth"].as<int>();if(sn>=0&&sn<4){hbnfSynthT0=millis();hbnfSynthTrack=(int8_t)sn;}else hbnfSynthTrack=-1;renderChanged=true;}
    if(h.containsKey("atime")){hbnfAudioTime=h["atime"].as<int>()!=0;renderChanged=true;}
    if(h.containsKey("frm")){hbnfFrmOn=h["frm"].as<int>()!=0;}
    if(h.containsKey("jr")){hbnfJrOn=h["jr"].as<int>()!=0; if(hbnfJrOn&&hbnfJrBuf)hbnfJrN=0;}
    if(h.containsKey("subj")){hbnfSubjectsOn=h["subj"].as<int>()!=0;renderChanged=true;}
    if(h.containsKey("lay")){hbnfLayOn=h["lay"].as<int>()!=0;renderChanged=true;}if(h.containsKey("ldbg")){hbnfLayDbg=(uint8_t)h["ldbg"].as<int>();}
    if(h.containsKey("layreset")&&hbnfLay){hbnfLay->reset();hbnfLay->seq=hbnfSpecSeq;}
    if(h.containsKey("rfake")){hbnfVirtFake=h["rfake"].as<int>()!=0;renderChanged=true;}
    if(h.containsKey("vforce")){hbnfVirtForce=h["vforce"].as<int>()!=0;if(!hbnfVirtForce)hbnfVirt=false;renderChanged=true;}
    if(h.containsKey("vspd")){JsonArray va=h["vspd"].as<JsonArray>();for(uint8_t vi=0;vi<28&&vi<va.size();vi++){float vv=va[vi].as<float>();hbnfVirtSpd[vi]=vv<0.2f?0.2f:(vv>4.0f?4.0f:vv);}renderChanged=true;}
    if(h.containsKey("pin")){int pn=h["pin"].isNull()?-1:h["pin"].as<int>();hbnfPinKernel=(int8_t)((pn>=0&&pn<28)?pn:-1);hbnfQuickNext=true;hbnfRerollRequested=true;renderChanged=true;}
    if(h.containsKey("next")){hbnfQuickNext=true;hbnfRerollRequested=true;renderChanged=true;}
    Scene previous=c.scene;
    if(!h["scene"].isNull()) c.scene=sceneFrom(h["scene"],c.scene);
    if(previous!=c.scene) { runtime.chooseSceneVariant(millis()); renderChanged=true; }
    if(settingsChanged||vibeChanged||previous!=c.scene||hbM0!=c.motion||hbA0!=c.audioResponse||hbE0!=c.energy) runtime.markConfigDirty(millis());
    if(settingsChanged || renderChanged) { runtime.invalidateFrame(); stateChanged=true; }
    bri=255; briLast=255;
    strip.setBrightness(255,true);
  }

  uint16_t getId() override { return USERMOD_ID_USER_FX; }
};

static HbnfFoundationV1Usermod hbnfFoundationV1;
REGISTER_USERMOD(hbnfFoundationV1);

 } // namespace

extern "C" void hbnfPerfDdpStart() { if(hbnfPerfWorking.active)hbnfPerfWorking.ddpStart=hbnfCycles(); }
extern "C" void hbnfPerfDdpEnd() { if(hbnfPerfWorking.active&&hbnfPerfWorking.ddpStart){hbnfPerfWorking.ddpSend+=hbnfCycles()-hbnfPerfWorking.ddpStart;hbnfLastDdpSendMs=millis();} }
extern "C" void hbnfPerfFrameEnd() {
  if(!hbnfPerfWorking.active)return;
  const uint32_t end=hbnfCycles(); hbnfPerfWorking.whole=end-hbnfPerfWorking.start;
  const uint64_t accounted=(uint64_t)hbnfPerfWorking.scheduler+(hbnfPerfWorking.kernelGross>hbnfPerfWorking.audioInKernel+hbnfPerfWorking.colorInKernel?hbnfPerfWorking.kernelGross-hbnfPerfWorking.audioInKernel-hbnfPerfWorking.colorInKernel:0)+hbnfPerfWorking.audio+hbnfPerfWorking.color+hbnfPerfWorking.overlay+hbnfPerfWorking.companionPrep+hbnfPerfWorking.ddpSend;
  hbnfPerfWorking.unaccounted=accounted<hbnfPerfWorking.whole?(uint32_t)(hbnfPerfWorking.whole-accounted):0;
#if defined(HBNF_R6_FRAME_CONTEXT_TRACE)
  hbnfTraceEndFrame();
#endif
#if defined(HBNF_PACKET20_DIAGNOSTICS)
  portENTER_CRITICAL(&hbnfTailMux);
  if(hbnfTailEnabled){
    if(hbnfTailKernel!=hbnfPerfWorking.kernel){hbnfTailKernel=hbnfPerfWorking.kernel;hbnfTailCount=0;memset(hbnfTailHist,0,sizeof(hbnfTailHist));memset(hbnfTailSum,0,sizeof(hbnfTailSum));memset(hbnfTailMax,0,sizeof(hbnfTailMax));}
    if(hbnfTailCount>=60000){for(uint8_t m=0;m<8;m++){for(uint16_t b=0;b<HBNF_TAIL_BINS;b++)hbnfTailHist[m][b]/=2;hbnfTailSum[m]/=2;}hbnfTailCount/=2;}
    uint32_t values[8]={hbnfCycleUs(hbnfPerfWorking.whole),hbnfCycleUs(hbnfPerfWorking.kernelGross>hbnfPerfWorking.audioInKernel+hbnfPerfWorking.colorInKernel?hbnfPerfWorking.kernelGross-hbnfPerfWorking.audioInKernel-hbnfPerfWorking.colorInKernel:0),hbnfCycleUs(hbnfPerfWorking.color),hbnfCycleUs(hbnfPerfWorking.audio),hbnfCycleUs(hbnfPerfWorking.scheduler),hbnfCycleUs(hbnfPerfWorking.overlay),hbnfCycleUs(hbnfPerfWorking.companionPrep+hbnfPerfWorking.ddpSend),hbnfCycleUs(hbnfPerfWorking.unaccounted)};
    for(uint8_t metric=0;metric<8;metric++){uint16_t bin=values[metric]/HBNF_TAIL_BIN_US;if(bin>=HBNF_TAIL_BINS)bin=HBNF_TAIL_BINS-1;if(hbnfTailHist[metric][bin]!=UINT16_MAX)hbnfTailHist[metric][bin]++;hbnfTailSum[metric]+=values[metric];if(values[metric]>hbnfTailMax[metric])hbnfTailMax[metric]=values[metric];}
    if(hbnfTailCount<UINT16_MAX)hbnfTailCount++;
  }
  portEXIT_CRITICAL(&hbnfTailMux);
#endif
  portENTER_CRITICAL(&hbnfPerfMux); hbnfPerfLatest=hbnfPerfWorking; portEXIT_CRITICAL(&hbnfPerfMux);
  hbnfPerfWorking.active=false;
}
