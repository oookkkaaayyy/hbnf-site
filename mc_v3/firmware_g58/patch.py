import re
h=open('hbnf_games.h').read()
# --- Game base virtuals
h=h.replace("  virtual uint8_t winner() const { return 0; }\n};","  virtual uint8_t winner() const { return 0; }\n  virtual int8_t paddle(uint8_t) const { return -1; }\n  virtual uint8_t livesLeft() const { return 0; }\n  virtual uint16_t extra() const { return 0; }\n};",1)
def after(h,anchor,add,start=0):
    i=h.index(anchor,start)+len(anchor); return h[:i]+add+h[i:]
h=after(h,"uint8_t winner() const override { return !over_?0:(s1_>s2_?1:2); }","\n  int8_t paddle(uint8_t s) const override { return s?y2_+PH/2:y1_+PH/2; }")
h=after(h,"uint8_t bricksLeft() const { return left_; }","\n  int8_t paddle(uint8_t s) const override { return s?-1:px_+PW/2; }\n  uint8_t livesLeft() const override { return lives_; }\n  uint16_t extra() const override { return BROWS*BCOLS-left_; }")
i=h.index("class Breakout2"); j=h.index("};",i)
h=h[:j]+"  int8_t paddle(uint8_t s) const override { return px_[s&1]+PW/2; }\n  uint8_t livesLeft() const override { return lives_; }\n"+h[j:]
h=after(h,"uint16_t length() const { return len_; }","\n  uint16_t extra() const override { return len_; }")
h=after(h,"uint16_t lines() const { return lines_; }","\n  uint16_t extra() const override { return lines_; }")
# --- drawNum helpers
helpers='''
inline int numWidth(unsigned n,int s){ int d=1; while(n>=10){n/=10;d++;} return d*3*s+(d-1)*s; }
// Draw n with its left edge at x. onlyEmpty keeps gameplay pixels untouched.
inline void drawNum(Frame& f,int x,int y,unsigned n,int s,Px c,bool onlyEmpty){ if(n>9999)n=9999; int d=1; unsigned t=n; while(t>=10){t/=10;d++;}
  for(int i=d-1;i>=0;i--){ unsigned v=n; for(int k=0;k<i;k++) v/=10; v%=10; const int ox=x+(d-1-i)*(3*s+s);
    uint16_t g=DIG3[v]; for(int r=0;r<5;r++)for(int q=0;q<3;q++) if((g>>(14-(r*3+q)))&1) for(int a=0;a<s;a++)for(int b=0;b<s;b++){ int px=ox+q*s+a,py=y+r*s+b; if(px<0||px>=GW||py<0||py>=GH) continue; if(onlyEmpty&&(f.p[py][px].r|f.p[py][px].g|f.p[py][px].b)) continue; f.p[py][px]=c; } } }
'''
i=h.index("class Snake2")
h=h[:i]+helpers+"\n"+h[i:]
open('hbnf_games.h','w').write(h)

c=open('usermod_g58.cpp').read()
a=c.index("static void hbnfGameFlood"); b=c.index("// ---- Native audio visualizers")
new=r'''static void hbnfGameFlood(hbnf::Frame& f,hbnf::Px c){ for(int x=0;x<hbnf::GW;x++){ f.set(x,0,c); f.set(x,hbnf::GH-1,c); } }
// Game layer composited over the running animation (dimmed behind), faded in and out.
static hbnf::Frame* hbnfGF=nullptr; static uint16_t hbnfGAlpha=0; static uint32_t hbnfGFxMs=0;
static bool hbnfGameWanted(){ return hbnfGSt!=0||hbnfGAlpha>0; }
static void hbnfGameHud(hbnf::Frame& f,hbnf::Game* g,uint8_t gid){
  const hbnf::Px W{150,150,160},B{0,120,210},O{220,105,0};
  const unsigned s1=g->score(),s2=g->score2();
  switch(gid){
    case 1: case 5: hbnf::drawNum(f,1,1,s1,1,W,true); break;
    case 2: hbnf::drawNum(f,12-(s1>9?4:0),3,s1,1,B,true); hbnf::drawNum(f,20,3,s2,1,O,true); break;
    case 3: hbnf::drawNum(f,1,7,s1,1,W,true); break;
    case 4: hbnf::drawNum(f,1,1,g->extra(),1,W,true); break;
    case 6: case 9: hbnf::drawNum(f,1,1,s1,1,B,true); hbnf::drawNum(f,31-hbnf::numWidth(s2,1),1,s2,1,O,true); break;
    case 8: hbnf::drawNum(f,1,7,s1,1,B,true); hbnf::drawNum(f,31-hbnf::numWidth(s2,1),7,s2,1,O,true); break;
    default: break; } }
static bool hbnfGameCompose(uint8_t matrixBrightness){
  const uint32_t now=millis(); uint8_t st; hbnf::Game* g; hbnf::Input in; bool dirty; uint8_t gid,need; int8_t tg[2];
  portENTER_CRITICAL(&hbnfGameMux);
  st=hbnfGSt; g=hbnfGame; gid=hbnfGameId; need=hbnfGNeed; tg[0]=hbnfGT[0]; tg[1]=hbnfGT[1];
  in=hbnfGamePending; dirty=hbnfGameInputDirty; hbnfGameInputDirty=false; hbnfGamePending.dirSet=false; hbnfGamePending.dir2Set=false;
  portEXIT_CRITICAL(&hbnfGameMux);
  const uint32_t dtf=hbnfGFxMs?now-hbnfGFxMs:0; hbnfGFxMs=now; const uint32_t stepA=dtf>200u?200u*255u/550u:dtf*255u/550u;
  const bool want=(st!=0&&g);
  if(!hbnfGF){ if(!want) return false; hbnfGF=new(std::nothrow) hbnf::Frame; if(!hbnfGF){ hbnfGameStop(); return false; } hbnfGF->clear(); hbnfGAlpha=0; }
  if(want){ hbnfGAlpha=(uint16_t)((hbnfGAlpha+stepA)>255u?255u:(hbnfGAlpha+stepA)); }
  else { hbnfGAlpha=(uint16_t)(hbnfGAlpha>stepA?hbnfGAlpha-stepA:0); if(!hbnfGAlpha){ delete hbnfGF; hbnfGF=nullptr; hbnfGFxMs=0; return false; } }
  hbnf::Frame& f=*hbnfGF;
  if(want){
    bool over=false; const uint32_t since=now-hbnfGameLastInputMs;
    bool stopped=false;
    if(st==1){
      if(since>HBNF_GAME_LOBBY_MS){hbnfGameStop();stopped=true;}
      else{ f.clear(); const bool blink=((now/350u)&1u)!=0; const bool j1=hbnfGSlot[0]!=0,j2=hbnfGSlot[1]!=0;
        hbnf::drawDigit(f,4,2,1,3,j1?hbnf::Px{0,170,255}:hbnf::Px{0,35,55}); hbnf::drawDigit(f,19,2,2,3,j2?hbnf::Px{255,130,0}:(blink?hbnf::Px{110,55,0}:hbnf::Px{30,15,0}));
        for(int y=0;y<hbnf::GH;y++) f.set(15,y,{40,40,40}); hbnfGameFlood(f,j2?hbnf::Px{0,200,70}:(blink?hbnf::Px{70,70,70}:hbnf::Px{0,0,0})); }
    } else if(st==2){
      const uint32_t e=now-hbnfGCdMs; if(e>=HBNF_GAME_CD_MS){ portENTER_CRITICAL(&hbnfGameMux); hbnfGameBegin(now); hbnfGT[0]=hbnfGT[1]=-1; portEXIT_CRITICAL(&hbnfGameMux); st=3; in=hbnf::Input{}; dirty=false; tg[0]=tg[1]=-1; }
      else { f.clear(); const int d=3-(int)(e/1000u); const uint32_t ph=e%1000u; const uint8_t v=(uint8_t)(255-ph*190u/1000u); hbnf::drawDigit(f,11,0,d,3,{v,v,v});
        if(hbnfGSlot[0]) for(int y=5;y<11;y++) f.set(1,y,{0,170,255}); if(hbnfGSlot[1]) for(int y=5;y<11;y++) f.set(30,y,{255,130,0}); }
    }
    if(!stopped&&(st==3||st==4)){
      if(st==3&&since>HBNF_GAME_IDLE_MS){hbnfGameStop();stopped=true;}
      else{
        if(g->over()){ if(!hbnfGameOverMs){hbnfGameOverMs=now; portENTER_CRITICAL(&hbnfGameMux); hbnfGSt=4; portEXIT_CRITICAL(&hbnfGameMux);} else if(now-hbnfGameOverMs>HBNF_GAME_OVER_SHOW_MS){hbnfGameStop();stopped=true;} over=true; }
        else { for(int sl=0;sl<2;sl++) if(tg[sl]>=0){ const int8_t c=g->paddle(sl); if(c>=0){ const int8_t ax=c<tg[sl]?1:(c>tg[sl]?-1:0); if(sl==0) in.p1=ax; else in.p2=ax; dirty=true; } }
          if(dirty) g->input(in); uint32_t dt=now-hbnfGameLastStepMs; if(dt>100u)dt=100u; hbnfGameLastStepMs=now; g->step(dt); if(g->over()){ over=true; if(!hbnfGameOverMs){hbnfGameOverMs=now; portENTER_CRITICAL(&hbnfGameMux); hbnfGSt=4; portEXIT_CRITICAL(&hbnfGameMux);} } }
        if(!stopped){ g->render(f);
          if(!over) hbnfGameHud(f,g,gid);
          else { for(int y=0;y<hbnf::GH;y++)for(int x=0;x<hbnf::GW;x++){ hbnf::Px& p=f.p[y][x]; p.r/=4;p.g/=4;p.b/=4; }
            const unsigned s1=g->score(),s2=g->score2();
            if(need>1){ const uint8_t w=g->winner(); const bool on=((now/250u)&1u)!=0; const hbnf::Px c=w==1?hbnf::Px{0,170,255}:(w==2?hbnf::Px{255,130,0}:hbnf::Px{200,200,200});
              if(on){ for(int y=0;y<hbnf::GH;y++){ f.set(0,y,c); f.set(hbnf::GW-1,y,c);} }
              const int sc=(s1>99||s2>99)?1:2; hbnf::drawNum(f,2,sc==2?3:5,s1,sc,{0,170,255},false); hbnf::drawNum(f,30-hbnf::numWidth(s2,sc),sc==2?3:5,s2,sc,{255,130,0},false); }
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


'''
c=c[:a]+new+c[b:]
# state vars + stop/begin
c=c.replace("static bool hbnfGameActive(){return hbnfGSt!=0;}","static int8_t hbnfGT[2]={-1,-1};\nstatic bool hbnfGameActive(){return hbnfGSt!=0;}")
c=c.replace("hbnfGLegacy=false;hbnfGameInputDirty=false;portEXIT_CRITICAL(&hbnfGameMux);}","hbnfGLegacy=false;hbnfGameInputDirty=false;hbnfGT[0]=hbnfGT[1]=-1;portEXIT_CRITICAL(&hbnfGameMux);}",1)
# call sites
c=c.replace("    if(matrixSegment&&hbnfGameActive()&&hbnfGameRender(f.controls.matrixBrightness))return;\n","")
c=c.replace("    if(matrixSegment&&hbnfVizRender(f.controls.matrixBrightness,f.vibe)){\n","    if(matrixSegment&&hbnfVizRender(f.controls.matrixBrightness,f.vibe)){\n      if(hbnfGameWanted()&&hbnfGameCompose(f.controls.matrixBrightness))return;\n",1)
c=c.replace("    foundationAnimartrix.render(f.variant.kernel,f.variant.speed);\n    const uint32_t overlayStart","    foundationAnimartrix.render(f.variant.kernel,f.variant.speed);\n    if(matrixSegment&&hbnfGameWanted()&&hbnfGameCompose(f.controls.matrixBrightness))return;\n    const uint32_t overlayStart",1)
# status
c=c.replace('\\"w\\":%u,\\"cd\\":%d}",st,gid,need,a?1:0,b?1:0,sl,g?(unsigned)g->score():0,g?(unsigned)g->score2():0,g?(unsigned)g->winner():0,rem); }','\\"w\\":%u,\\"cd\\":%d,\\"l\\":%u,\\"x\\":%u}",st,gid,need,a?1:0,b?1:0,sl,g?(unsigned)g->score():0,g?(unsigned)g->score2():0,g?(unsigned)g->winner():0,rem,g?(unsigned)g->livesLeft():0,g?(unsigned)g->extra():0); }')
c=c.replace("char buf[160]; hbnfGameStatus","char buf[200]; hbnfGameStatus")
# target param
c=c.replace('else if(o=="in"){ const String d=GQ("d"); const String p=GQ("p"); hbnfGameApply(cid,d.length()?d[0]:0,p.length()>0,(int8_t)constrain(p.toInt(),-1,1),now); }',
 'else if(o=="in"){ const String d=GQ("d"); const String p=GQ("p"); const String t=GQ("t"); hbnfGameApply(cid,d.length()?d[0]:0,p.length()>0,(int8_t)constrain(p.toInt(),-1,1),now);\n        if(t.length()){ portENTER_CRITICAL(&hbnfGameMux); const int sl=hbnfGameSlotOf(cid); if(sl>=0&&hbnfGSt==3) hbnfGT[sl]=(int8_t)constrain(t.toInt(),-1,40); portEXIT_CRITICAL(&hbnfGameMux); } }')
c=c.replace('else if(o=="stop"){','else if(o=="stop"||o=="exit"){')
open('usermod_g58.cpp','w').write(c)
print("ok",c.count("hbnfGameCompose"),c.count("hbnfGT"))
