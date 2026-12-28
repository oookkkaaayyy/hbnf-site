#pragma once
#include <stdint.h>
#include <string.h>
#include <math.h>
namespace hbnf {
constexpr uint8_t GW=32, GH=16;
struct Px { uint8_t r,g,b; };
struct Frame { Px p[GH][GW]; void clear(){ memset(p,0,sizeof(p)); } void set(int x,int y,Px c){ if(x>=0&&x<GW&&y>=0&&y<GH)p[y][x]=c; } };
enum Dir : uint8_t { UP=0, RIGHT=1, DOWN=2, LEFT=3, DROP=4 };  // DROP: Tetris hard drop only
struct Input { int8_t p1=0, p2=0; bool start=false; Dir dir=RIGHT; bool dirSet=false; Dir dir2=RIGHT; bool dir2Set=false; bool p2human=false; uint8_t held=0; int16_t v1=-1,v2=-1; };  // v: packed analog value (air hockey, putting)
enum Held : uint8_t { H_UP=1, H_DOWN=2, H_LEFT=4, H_RIGHT=8, H_A=16, H_B=32 };  // press-and-hold buttons (racing games)
struct Rng { uint32_t s=0x12345678u; uint32_t next(){ s^=s<<13; s^=s>>17; s^=s<<5; return s; } };
inline int numWidth(unsigned n,int s);
inline void drawNum(Frame& f,int x,int y,unsigned n,int s,Px c,bool onlyEmpty);
inline void mixPx(Frame& f,int x,int y,Px c,float k){ if(x<0||x>=GW||y<0||y>=GH||k<=0.0f) return; if(k>1.0f)k=1.0f; Px& p=f.p[y][x]; const uint8_t r=(uint8_t)(c.r*k+0.5f),g=(uint8_t)(c.g*k+0.5f),b=(uint8_t)(c.b*k+0.5f); if(r>p.r)p.r=r; if(g>p.g)p.g=g; if(b>p.b)p.b=b; }
// Sub-pixel dot: a point at continuous position (x,y) (pixel i covers [i,i+1)) is spread over its four neighbours so motion looks continuous, not stepped.
inline void aaDot(Frame& f,float x,float y,Px c,float gain=1.0f){ const float fx=x-0.5f,fy=y-0.5f; const int x0=(int)floorf(fx),y0=(int)floorf(fy); const float ax=fx-(float)x0,ay=fy-(float)y0;
  const float w[4]={(1.0f-ax)*(1.0f-ay),ax*(1.0f-ay),(1.0f-ax)*ay,ax*ay}; for(int i=0;i<4;i++) mixPx(f,x0+(i&1),y0+(i>>1),c,w[i]*1.8f*gain); }
// Sub-pixel span [a,b) along one axis at a fixed row (horizontal=true: span over x at row pos) or column (horizontal=false: span over y at column pos).
inline void aaSpan(Frame& f,bool horizontal,int pos,float a,float b,Px c){ const int n0=(int)floorf(a),n1=(int)ceilf(b); for(int n=n0;n<n1;n++){ float lo=a>(float)n?a:(float)n, hi=b<(float)(n+1)?b:(float)(n+1); const float cov=hi-lo; if(cov<=0.02f) continue; if(horizontal) mixPx(f,n,pos,c,cov); else mixPx(f,pos,n,c,cov); } }

class Game { public:
  virtual ~Game(){}
  virtual void reset(uint32_t seed)=0;
  virtual void input(const Input& in)=0;
  virtual void step(uint32_t dtMs)=0;
  virtual void render(Frame& f) const =0;
  virtual bool over() const =0;
  virtual uint16_t score() const =0;
  virtual uint32_t points() const { return score(); }   // full score; score() clamps at 65535
  virtual uint16_t score2() const { return 0; }
  virtual uint8_t winner() const { return 0; }
  virtual int8_t paddle(uint8_t) const { return -1; }
  virtual uint8_t livesLeft() const { return 0; }
  virtual uint16_t extra() const { return 0; }
};

class Snake : public Game {
  uint8_t sx_[GW*GH], sy_[GW*GH]; uint16_t len_; Dir d_, pending_, queued_; bool turn_=false, q_=false; uint8_t fx_, fy_;
  uint32_t acc_; bool over_; uint16_t score_; Rng rng_;
  void food(){ for(int t=0;t<512;t++){ uint8_t x=rng_.next()%GW, y=rng_.next()%GH; bool hit=false; for(uint16_t i=0;i<len_;i++) if(sx_[i]==x&&sy_[i]==y){hit=true;break;} if(!hit){fx_=x;fy_=y;return;} } fx_=0;fy_=0; }
  uint32_t period() const { return score_>=35?85u:190u-3u*score_; }
 public:
  void reset(uint32_t seed) override { turn_=q_=false; rng_.s=seed?seed:1; len_=3; for(int i=0;i<3;i++){sx_[i]=10-i; sy_[i]=8;} d_=pending_=RIGHT; acc_=0; over_=false; score_=0; food(); }
  void input(const Input& in) override { if(!in.dirSet) return; const Dir from=turn_?pending_:d_; if(in.dir==from||((in.dir+2)&3)==from) return; if(!turn_){ pending_=in.dir; turn_=true; } else { queued_=in.dir; q_=true; } }
  void step(uint32_t dt) override {
    if(over_) return; acc_+=dt;
    while(acc_>=period() && !over_){ acc_-=period(); d_=pending_; if(q_){ pending_=queued_; q_=false; turn_=true; } else turn_=false;
      int nx=sx_[0], ny=sy_[0]; if(d_==UP)ny--; else if(d_==DOWN)ny++; else if(d_==LEFT)nx--; else nx++;
      if(nx<0)nx=GW-1; if(nx>=GW)nx=0; if(ny<0)ny=GH-1; if(ny>=GH)ny=0;
      bool eat=(nx==fx_&&ny==fy_);
      uint16_t check=eat?len_:len_-1;
      for(uint16_t i=0;i<check;i++) if(sx_[i]==nx&&sy_[i]==ny){ over_=true; return; }
      if(eat && len_<GW*GH) len_++;
      for(int i=len_-1;i>0;i--){ sx_[i]=sx_[i-1]; sy_[i]=sy_[i-1]; }
      sx_[0]=nx; sy_[0]=ny;
      if(eat){ score_++; food(); } }
  }
  void render(Frame& f) const override { f.clear(); f.set(fx_,fy_,{255,40,40});
    for(uint16_t i=0;i<len_;i++) f.set(sx_[i],sy_[i], i==0?Px{255,255,255}:Px{0,(uint8_t)(220-(i*3>180?180:i*3)),60}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
  uint16_t length() const { return len_; }
  uint16_t extra() const override { return len_; }
  void forceFoodAhead(){ fx_=(sx_[0]+1)%GW; fy_=sy_[0]; }
};

// Pong (Atari 1972, E-board circuit per pong-story.com and VC&G): first to 11; 8 paddle segments set the vertical speed (fixed, 7..13 centred on 10
// in the circuit, scaled here); horizontal speed steps up with consecutive hits (about 2x by 12+) and resets on a point; top and bottom bounce, no side
// walls; paddles cannot reach the top or bottom row (circuit gap); 1.5 s serve delay, served toward the player who missed at the vertical speed it left with.
// Matrix scale: ball crosses the 30 free columns in about 2.2 s at the start; paddle 3 of 16 rows (original ~6%, not representable); full paddle travel 0.8 s.
class Pong : public Game {
  static constexpr int PH=3; static constexpr float PADSPD=17.0f; static constexpr int WINPTS=7; // first to 7 (owner 2026-12-05: shorter rounds; Atari Pong played to 11)
  float y1_,y2_; float bx_,by_,vy_; int8_t dir_; uint8_t s1_,s2_,hits_; uint32_t acc_; int32_t wait_; bool over_; Rng rng_; int8_t in1_,in2_; bool h2_=false; float aiErr_;
  int32_t flash_=0; uint8_t conceded_=0; bool pointPause_=false; float tx_[5],ty_[5]; uint8_t tn_=0; uint32_t tacc_=0;
  float speedMul() const { return hits_>=12?2.0f:(hits_>=8?1.6f:(hits_>=4?1.3f:1.0f)); }
  void serve(int dir){ bx_=GW/2.0f; by_=GH/2.0f+(float)((int)(rng_.next()%7)-3)*0.5f; dir_=(int8_t)dir; vy_=((rng_.next()&1)?1.0f:-1.0f)*(1.5f+(float)(rng_.next()%40)*0.1f); hits_=0; wait_=1500; tn_=0; }
  static float seg(float rel){ static const float T[8]={-9.0f,-6.0f,-3.5f,-1.0f,1.0f,3.5f,6.0f,9.0f}; int i=(int)(rel*8.0f); if(i<0)i=0; if(i>7)i=7; return T[i]; }
  static float clampY(float y){ const float lo=1.0f, hi=(float)(GH-PH-1); return y<lo?lo:(y>hi?hi:y); }
  void point(uint8_t who){ if(who==1) s1_++; else s2_++; conceded_=who==1?2:1; flash_=900; if(s1_>=WINPTS||s2_>=WINPTS){ over_=true; wait_=0; } else { serve(who==1?-1:1); wait_=1800; pointPause_=true; } }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; y1_=y2_=(GH-PH)/2.0f; s1_=s2_=0; acc_=0; over_=false; in1_=in2_=0; vy_=0; aiErr_=0; flash_=0; conceded_=0; pointPause_=false; serve((rng_.next()&1)?1:-1); }
  void input(const Input& in) override { in1_=in.p1; in2_=in.p2; h2_=in.p2human; }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16){ acc_-=16; const float d=0.016f;
      if(flash_>0) flash_-=16;
      y1_=clampY(y1_+in1_*PADSPD*d);
      if(h2_||in2_!=0) y2_=clampY(y2_+in2_*PADSPD*d);
      else { const float tgt=((dir_>0&&bx_>GW*0.4f)?by_:(GH/2.0f))-PH/2.0f+0.5f+aiErr_; const float diff=tgt-y2_; const float sp=PADSPD*0.5f*d; y2_=clampY(y2_+(diff>0.6f?sp:(diff<-0.6f?-sp:0.0f))); }
      if(wait_>0){ wait_-=16; if(wait_<=0) pointPause_=false; continue; }
      tacc_+=16; if(tacc_>=24){ tacc_=0; for(int i=4;i>0;i--){ tx_[i]=tx_[i-1]; ty_[i]=ty_[i-1]; } tx_[0]=bx_; ty_[0]=by_; if(tn_<5) tn_++; }
      bx_+=dir_*13.5f*speedMul()*d; by_+=vy_*d;
      if(by_<0){ by_=-by_; vy_=-vy_; } if(by_>GH-0.01f){ by_=2*(GH-0.01f)-by_; vy_=-vy_; }
      if(dir_<0 && bx_<1.0f){
        if(by_>=y1_-0.5f && by_<y1_+PH+0.5f){ vy_=seg((by_-y1_)/PH); dir_=1; hits_++; bx_=1.0f; aiErr_=((int)(rng_.next()%7)-3)*0.55f; }
        else if(bx_<0){ point(2); if(over_){ acc_=0; return; } } }
      else if(dir_>0 && bx_>=GW-1.0f){
        if(by_>=y2_-0.5f && by_<y2_+PH+0.5f){ vy_=seg((by_-y2_)/PH); dir_=-1; hits_++; bx_=GW-1.0f-0.001f; aiErr_=((int)(rng_.next()%7)-3)*0.55f; }
        else if(bx_>=GW){ point(1); if(over_){ acc_=0; return; } } } } }
  void render(Frame& f) const override { f.clear();
    if(pointPause_ || over_){ const Px sc={46,46,56}; drawNum(f,(int)(1+(s1_<10?4:0)),3,s1_,2,sc,false); drawNum(f,17+(s2_<10?4:0),3,s2_,2,sc,false); }
    for(int y=1;y<GH;y+=2) f.set(GW/2,y,{26,26,30});
    aaSpan(f,false,0,y1_,y1_+PH,{0,160,255}); aaSpan(f,false,GW-1,y2_,y2_+PH,{255,120,0});
    if(flash_>0 && conceded_){ const bool on=((flash_/150)&1)!=0; if(on){ const int cx=conceded_==1?0:GW-1; for(int y=0;y<GH;y++) f.set(cx,y,{255,40,40}); } }
    for(int i=(int)tn_-1;i>=0;i--){ const float k=0.34f-0.06f*(float)i; if(k>0.0f) aaDot(f,tx_[i],ty_[i],{255,255,255},k); }
    if(!over_ && (wait_<=0 || ((wait_/150)&1))) aaDot(f,bx_,by_,{255,255,255}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return s1_; }
  uint16_t score2() const override { return s2_; }
  uint8_t winner() const override { return !over_?0:(s1_>s2_?1:2); }
  int8_t paddle(uint8_t s) const override { return (int8_t)((s?y2_:y1_)+PH/2); }
};

// Breakout (Atari 1976, manual at archive.org ArcadeGameManualBreakout): 8 rows x 14 bricks, rows paired yellow 1, green 3, orange 5, red 7 points (448 per wall),
// two walls per game, 3 balls, four ball speeds (slowest at serve; faster after the 4th and 12th brick hit and on first contact with orange/red; reset at each serve),
// paddle halves after the ball first touches the top wall (rest of that ball), four rebound directions by paddle zone.
// Matrix scale: bricks are 2 columns wide (14 x 2 = 28 of 32 columns); slowest ball path speed 11 cells/s (about 1.7 s to cross the 16 rows at the steep angles); paddle 4 columns (2 after the top hit).
template<int NP> class BreakoutT : public Game {
  static constexpr int BROWS=8, BCOLS=14, BX0=2; static constexpr float PADSPD=30.0f;
  uint8_t br_[BROWS][BCOLS]; float px_[2]; float bx_,by_,vx_,vy_; uint8_t lives_,wall_,lvl_,win_,last_; uint16_t hitsN_; bool shrunk_,held_,over_; uint16_t sc_[2]; uint32_t acc_; Rng rng_; int8_t in_[2]; uint8_t left_; uint8_t broken_;
  int pw() const { return shrunk_?3:5; }
  static float spd(uint8_t l){ static const float V[4]={8.0f,10.0f,12.0f,14.0f}; return V[l>3?3:l]; }
  void fill(){ for(int r=0;r<BROWS;r++)for(int c=0;c<BCOLS;c++)br_[r][c]=1; left_=BROWS*BCOLS; broken_=0; }
  void serve(){ lvl_=0; hitsN_=0; shrunk_=false; held_=true; vx_=0; vy_=0; for(int p=0;p<NP;p++) px_[p]=NP==1?(GW-4)/2.0f:(p==0?4.0f:GW-8.0f); place(); }
  void place(){ const int p=last_<NP?last_:0; bx_=px_[p]+pw()/2.0f; by_=GH-1.0f-0.001f; }
  void launch(){ const float m=spd(0); vx_=((rng_.next()&1)?1.0f:-1.0f)*m*0.5f; vy_=-m*0.866f; held_=false; }
  int pts(int row) const { return row<2?7:(row<4?5:(row<6?3:1)); }
  bool brickAt(float x,float y,int& r,int& c) const { const int ix=(int)x, iy=(int)y; if(iy<1||iy>BROWS||ix<BX0||ix>=BX0+BCOLS*2) return false; r=iy-1; c=(ix-BX0)/2; return br_[r][c]!=0; }
  void hit(int r,int c){ br_[r][c]=0; left_--; broken_++; const int p=r<BROWS?pts(r):1; const uint8_t who=(NP==1)?0:(last_<NP?last_:0); sc_[who]+=p; hitsN_++;
    uint8_t l=hitsN_>=12?2:(hitsN_>=4?1:0); if(p>=5) l=3; if(l>lvl_) lvl_=l;
    if(!left_){ if(wall_==0){ wall_=1; fill(); serve(); } else { over_=true; win_=NP==1?1:(sc_[0]>sc_[1]?1:(sc_[1]>sc_[0]?2:0)); } } }
  void setDir(float m,float cs,float sn,bool left){ vx_=(left?-1.0f:1.0f)*m*cs; vy_=-m*sn; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; fill(); wall_=0; lives_=3; sc_[0]=sc_[1]=0; acc_=0; over_=false; win_=0; last_=0; in_[0]=in_[1]=0; serve(); }
  void input(const Input& in) override { in_[0]=in.p1; in_[1]=in.p2; if(held_&&(in.start||in.p1||in.p2)) launch(); }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16){ acc_-=16; const float d=0.016f;
      for(int p=0;p<NP;p++){ px_[p]+=in_[p]*PADSPD*d; const float hi=(float)(GW-pw()); if(px_[p]<0)px_[p]=0; if(px_[p]>hi)px_[p]=hi; }
      if(held_){ place(); continue; }
      { const float m=spd(lvl_); const float cur=sqrtf(vx_*vx_+vy_*vy_); if(cur>0.01f){ const float k=m/cur; vx_*=k; vy_*=k; } }
      float nx=bx_+vx_*d; int r,c;
      if(nx<0){ nx=-nx; vx_=-vx_; } if(nx>=GW-0.01f){ nx=2*(GW-0.01f)-nx; vx_=-vx_; }
      if(brickAt(nx,by_,r,c)){ hit(r,c); vx_=-vx_; if(over_||held_) continue; } else bx_=nx;
      float ny=by_+vy_*d;
      if(ny<0){ ny=-ny; vy_=-vy_; shrunk_=true; }
      if(brickAt(bx_,ny,r,c)){ hit(r,c); vy_=-vy_; if(over_||held_) continue; } else by_=ny;
      if(vy_>0 && by_>=GH-1.0f){
        bool got=false; for(int p=0;p<NP;p++){ if(bx_>=px_[p]-0.5f && bx_<px_[p]+pw()+0.5f){ int z=(int)((bx_-px_[p])/pw()*4.0f); if(z<0)z=0; if(z>3)z=3; const float m=spd(lvl_);
            if(z==0) setDir(m,0.866f,0.5f,true); else if(z==1) setDir(m,0.5f,0.866f,true); else if(z==2) setDir(m,0.5f,0.866f,false); else setDir(m,0.866f,0.5f,false);
            by_=GH-1.0f-0.001f; last_=p; got=true; break; } }
        if(!got && by_>=GH){ if(lives_>1){ lives_--; serve(); } else { lives_=0; over_=true; win_=NP==1?0:(sc_[0]>sc_[1]?1:(sc_[1]>sc_[0]?2:0)); } } } } }
  void render(Frame& f) const override { f.clear();
    for(int r=0;r<BROWS;r++)for(int c=0;c<BCOLS;c++) if(br_[r][c]){ Px col= r<2?Px{255,60,60}:(r<4?Px{255,150,30}:(r<6?Px{60,200,90}:Px{240,220,40})); f.set(BX0+c*2,r+1,col); f.set(BX0+c*2+1,r+1,col); }
    for(int p=0;p<NP;p++) aaSpan(f,true,GH-1,px_[p],px_[p]+(float)pw(),p==0?Px{0,160,255}:Px{255,120,0});
    aaDot(f,bx_,by_<GH-0.5f?by_:GH-0.5f,{255,255,255});
    for(int i=0;i<lives_;i++) f.set(GW-1-i*2,0,{255,40,40}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return sc_[0]; }
  uint16_t score2() const override { return sc_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
  uint8_t lives() const { return lives_; }
  uint8_t bricksLeft() const { return left_; }
  int8_t paddle(uint8_t s) const override { return (int8_t)(px_[(s&1)<NP?(s&1):0]+pw()/2.0f); }
  uint8_t livesLeft() const override { return lives_; }
  uint16_t extra() const override { return broken_; }
};
using Breakout=BreakoutT<1>;
using Breakout2=BreakoutT<2>;

// Tetris, NES (Nintendo 1989; tetris.wiki/Tetris_(NES,_Nintendo)): NES gravity table in frames per row at 60 fps, level = lines / 10, 40/100/300/1200 x (level+1),
// Nintendo Rotation System (no kicks), no lock delay, ARE before the next piece, randomizer = one roll of 0..7 with a single reroll on repeat or dummy, 1 next piece,
// top-out when the new piece overlaps. Matrix scale: playfield is 10 x 16 (original 10 x 20). Soft drop moves one row per tap.
static const uint16_t NRS_SH[7][4]={
 {0x0F00,0x2222,0x0F00,0x2222},{0x6600,0x6600,0x6600,0x6600},{0xE400,0x4C40,0x4E00,0x4640},
 {0x6C00,0x8C40,0x6C00,0x8C40},{0xC600,0x2640,0xC600,0x2640},{0xE200,0x44C0,0x8E00,0x6440},{0xE800,0xC440,0x2E00,0x4460}};
static const uint8_t NRS_N[7]={2,1,4,2,2,4,4};
inline int nrsTop(uint8_t t,uint8_t r){ for(int y=0;y<4;y++) if((NRS_SH[t][r&3]>>(12-y*4))&0xF) return y; return 0; }
inline uint32_t nesPeriodMs(uint16_t lines){ static const uint8_t F[30]={48,43,38,33,28,23,18,13,8,6,5,5,5,4,4,4,3,3,3,2,2,2,2,2,2,2,2,2,2,1}; uint16_t lv=lines/10; if(lv>29)lv=29; return (uint32_t)F[lv]*16639u/1000u; }
inline uint8_t nesRoll(Rng& g,uint8_t& prev){ uint8_t r=g.next()%8; if(r==7||r==prev) r=g.next()%7; prev=r; return r; }
class Tetris : public Game {
  static constexpr int BW=10, BH=16, BX=11;
  uint8_t board_[BH][BW]; int8_t px_,py_; uint8_t type_,rot_,next_,prev_; uint32_t acc_; int32_t are_; bool over_,active_; uint16_t score_; uint16_t lines_; Rng rng_;
  static bool cell(uint8_t t,uint8_t r,int x,int y){ return (NRS_SH[t][r&3]>>(15-(y*4+x)))&1; }
  bool fits(int px,int py,uint8_t r) const { for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(type_,r,x,y)){ int bx=px+x,by=py+y; if(bx<0||bx>=BW||by>=BH) return false; if(by>=0&&board_[by][bx]) return false; } return true; }
  uint32_t period() const { return nesPeriodMs(lines_); }
  void spawn(){ type_=next_; next_=nesRoll(rng_,prev_); rot_=0; px_=3; py_=(int8_t)(-nrsTop(type_,0)); active_=true; if(!fits(px_,py_,rot_)) over_=true; }
  void addScore(uint32_t v){ uint32_t s=score_+v; score_=s>65535u?65535u:(uint16_t)s; }
  void lock(){ for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(type_,rot_,x,y)){ int bx=px_+x,by=py_+y; if(by>=0&&by<BH&&bx>=0&&bx<BW) board_[by][bx]=type_+1; }
    int cleared=0; for(int y=BH-1;y>=0;){ bool full=true; for(int x=0;x<BW;x++) if(!board_[y][x]){full=false;break;} if(full){ for(int k=y;k>0;k--) memcpy(board_[k],board_[k-1],BW); memset(board_[0],0,BW); cleared++; } else y--; }
    static const uint16_t pts[5]={0,40,100,300,1200}; addScore((uint32_t)pts[cleared]*(uint32_t)(lines_/10+1)); lines_+=cleared; active_=false; are_=200+(cleared?280:0); acc_=0; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; memset(board_,0,sizeof(board_)); acc_=0; over_=false; score_=0; lines_=0; prev_=7; next_=nesRoll(rng_,prev_); are_=0; spawn(); }
  void input(const Input& in) override { if(over_||!active_||!in.dirSet) return;
    if(in.dir==LEFT && fits(px_-1,py_,rot_)) px_--; else if(in.dir==RIGHT && fits(px_+1,py_,rot_)) px_++;
    else if(in.dir==UP){ uint8_t r=(uint8_t)((rot_+1)%NRS_N[type_]); if(fits(px_,py_,r)) rot_=r; }
    else if(in.dir==DOWN){ if(fits(px_,py_+1,rot_)){ py_++; addScore(1); } else lock(); }
    else if(in.dir==DROP){ while(fits(px_,py_+1,rot_)){ py_++; addScore(2); } lock(); } }
  void step(uint32_t dt) override { if(over_) return;
    if(!active_){ are_-=(int32_t)dt; if(are_<=0){ spawn(); acc_=0; } return; }
    acc_+=dt; while(acc_>=period()&&!over_&&active_){ acc_-=period(); if(fits(px_,py_+1,rot_)) py_++; else lock(); } }
  void render(Frame& f) const override { f.clear();
    static const Px col[7]={{0,230,230},{240,240,0},{170,0,240},{0,220,0},{230,0,0},{0,0,240},{240,150,0}};
    for(int y=0;y<GH;y++){ f.set(BX-1,y,{60,60,60}); f.set(BX+BW,y,{60,60,60}); }
    for(int y=0;y<BH;y++)for(int x=0;x<BW;x++) if(board_[y][x]) f.set(BX+x,y,col[board_[y][x]-1]);
    if(!over_&&active_) for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(type_,rot_,x,y)) f.set(BX+px_+x,py_+y,col[type_]);
    for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(next_,0,x,y)) f.set(25+x,1+y,col[next_]);
    for(int i=0;i<lines_/10+1&&i<14;i++) f.set(30,GH-1-i,{255,255,255}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
  uint16_t lines() const { return lines_; }
  uint16_t extra() const override { return lines_; }
  void forceFill(int rows){ for(int y=BH-rows;y<BH;y++)for(int x=0;x<BW;x++) board_[y][x]=1; }
};

// Flappy Bird. Constants are the widely used clone values (PyGame Learning Environment / FlapPyBird; the original's own constants are not published), rescaled by screen
// fraction: gravity 1.76 screen-heights/s^2, flap 0.53 H/s, terminal 0.59 H/s, scroll 0.417 W/s, pipe spacing 0.5 W, gap 0.195 H (4 of 16 rows here, bird is 1 row).
class Flappy : public Game {
  float y_,vy_; float px_[3]; uint8_t gap_[3]; uint16_t score_; bool over_; bool started_; Rng rng_; uint32_t acc_;
  static constexpr float G=24.0f, FLAP=-7.6f, TERM=8.5f, SCROLL=10.5f; static constexpr int GAP=5;
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; y_=7; vy_=0; started_=false; over_=false; score_=0; acc_=0; for(int i=0;i<3;i++){ px_[i]=34.0f+i*16.0f; gap_[i]=(uint8_t)(1+rng_.next()%6); } }
  void input(const Input& in) override { if(over_) return; if(in.dirSet){ started_=true; vy_=FLAP; } }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt; while(acc_>=16){ acc_-=16; const float d=0.016f; if(!started_) continue;
      vy_+=G*d; if(vy_>TERM)vy_=TERM; y_+=vy_*d; if(y_<0){ y_=0; vy_=0; } if(y_>GH-1){ over_=true; return; }
      for(int i=0;i<3;i++){ float old=px_[i]; px_[i]-=SCROLL*d; if(old>=6 && px_[i]<6) score_++; if(px_[i]<-2){ px_[i]+=48; gap_[i]=(uint8_t)(1+rng_.next()%6); }
        int ix=(int)px_[i]; if(6>=ix && 6<=ix+1){ int by=(int)(y_+0.5f); if(by<gap_[i]||by>=gap_[i]+GAP){ over_=true; return; } } } } }
  void render(Frame& f) const override { f.clear();
    for(int i=0;i<3;i++){ for(int y=0;y<GH;y++){ if(y>=gap_[i]&&y<gap_[i]+GAP) continue; aaSpan(f,true,y,px_[i],px_[i]+2.0f,{0,200,60}); } }
    aaDot(f,6.5f,y_+0.5f,{255,220,0},1.1f); aaDot(f,5.4f,y_+0.5f-vy_*0.03f,{200,120,0},0.6f); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
};
// ---- 2 player games (versus / co-op). P1 uses dir/p1, P2 uses dir2/p2. ----
#define TSH2 NRS_SH
static const uint16_t DIG3[10]={0x7B6F,0x2C97,0x73E7,0x73CF,0x5BC9,0x79CF,0x79EF,0x7249,0x7BEF,0x7BCF};
inline void drawDigit(Frame& f,int x,int y,int d,int s,Px c){ if(d<0||d>9) return; uint16_t g=DIG3[d];
  for(int r=0;r<5;r++)for(int q=0;q<3;q++) if((g>>(14-(r*3+q)))&1) for(int a=0;a<s;a++)for(int b=0;b<s;b++) f.set(x+q*s+a,y+r*s+b,c); }


inline int numWidth(unsigned n,int s){ int d=1; while(n>=10){n/=10;d++;} return d*3*s+(d-1)*s; }
// Draw n with its left edge at x. onlyEmpty keeps gameplay pixels untouched.
inline void drawNum(Frame& f,int x,int y,unsigned n,int s,Px c,bool onlyEmpty){ if(n>9999)n=9999; int d=1; unsigned t=n; while(t>=10){t/=10;d++;}
  for(int i=d-1;i>=0;i--){ unsigned v=n; for(int k=0;k<i;k++) v/=10; v%=10; const int ox=x+(d-1-i)*(3*s+s);
    uint16_t g=DIG3[v]; for(int r=0;r<5;r++)for(int q=0;q<3;q++) if((g>>(14-(r*3+q)))&1) for(int a=0;a<s;a++)for(int b=0;b<s;b++){ int px=ox+q*s+a,py=y+r*s+b; if(px<0||px>=GW||py<0||py>=GH) continue; if(onlyEmpty&&(f.p[py][px].r|f.p[py][px].g|f.p[py][px].b)) continue; f.p[py][px]=c; } } }

class Snake2 : public Game {
  uint8_t sx_[2][96], sy_[2][96]; uint8_t len_[2]; Dir d_[2], pe_[2]; uint8_t fx_,fy_; uint32_t acc_; bool over_; uint16_t sc_[2]; uint8_t win_; Rng rng_;
  bool occ(int x,int y) const { for(int p=0;p<2;p++)for(int i=0;i<len_[p];i++) if(sx_[p][i]==x&&sy_[p][i]==y) return true; return false; }
  void food(){ for(int t=0;t<400;t++){ int x=rng_.next()%GW,y=rng_.next()%GH; if(!occ(x,y)){fx_=x;fy_=y;return;} } fx_=16;fy_=8; }
  uint32_t period() const { const unsigned t=sc_[0]+sc_[1]; return t>=35?85u:190u-3u*t; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; for(int p=0;p<2;p++){ len_[p]=3; for(int i=0;i<3;i++){ sx_[p][i]=p==0?(8-i):(23+i); sy_[p][i]=p==0?4:11; } d_[p]=pe_[p]=p==0?RIGHT:LEFT; sc_[p]=0; } acc_=0; over_=false; win_=0; food(); }
  void input(const Input& in) override { if(in.dirSet&&((in.dir+2)&3)!=d_[0]) pe_[0]=in.dir; if(in.dir2Set&&((in.dir2+2)&3)!=d_[1]) pe_[1]=in.dir2; }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=period()&&!over_){ acc_-=period(); int nx[2],ny[2]; bool eat[2],dead[2]={false,false};
      for(int p=0;p<2;p++){ d_[p]=pe_[p]; nx[p]=sx_[p][0]; ny[p]=sy_[p][0]; if(d_[p]==UP)ny[p]--; else if(d_[p]==DOWN)ny[p]++; else if(d_[p]==LEFT)nx[p]--; else nx[p]++;
        if(nx[p]<0)nx[p]=GW-1; if(nx[p]>=GW)nx[p]=0; if(ny[p]<0)ny[p]=GH-1; if(ny[p]>=GH)ny[p]=0; eat[p]=(nx[p]==fx_&&ny[p]==fy_); }
      for(int p=0;p<2;p++){ for(int q=0;q<2;q++){ int lim=len_[q]-((eat[q]||len_[q]>=95)?0:1); for(int i=0;i<lim;i++) if(sx_[q][i]==nx[p]&&sy_[q][i]==ny[p]) dead[p]=true; } }
      if(nx[0]==nx[1]&&ny[0]==ny[1]){ dead[0]=dead[1]=true; }
      if(dead[0]||dead[1]){ over_=true; if(dead[0]&&dead[1]) win_=sc_[0]>sc_[1]?1:(sc_[1]>sc_[0]?2:0); else win_=dead[0]?2:1; return; }
      for(int p=0;p<2;p++){ if(eat[p]&&len_[p]<95) len_[p]++; for(int i=len_[p]-1;i>0;i--){ sx_[p][i]=sx_[p][i-1]; sy_[p][i]=sy_[p][i-1]; } sx_[p][0]=nx[p]; sy_[p][0]=ny[p]; }
      for(int p=0;p<2;p++) if(eat[p]){ sc_[p]++; food(); break; } } }
  void render(Frame& f) const override { f.clear(); f.set(fx_,fy_,{255,40,40});
    for(int p=0;p<2;p++) for(uint16_t i=0;i<len_[p];i++){ uint8_t v=(uint8_t)(i*6>150?100:255-i*6); if(i==0) f.set(sx_[p][i],sy_[p][i],{255,255,255}); else f.set(sx_[p][i],sy_[p][i], p==0?Px{0,(uint8_t)(v*5/8),v}:Px{v,(uint8_t)(v/2),0}); } }
  bool over() const override { return over_; }
  uint16_t score() const override { return sc_[0]; }
  uint16_t score2() const override { return sc_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
  uint8_t players() const { return 2; }
};

class Tetris2 : public Game {
  struct TB { uint8_t b[16][10]; int8_t px,py; uint8_t t,r,nx; bool dead; uint16_t lines; uint8_t garb; uint32_t acc; };
  TB p_[2]; bool over_; uint8_t win_; Rng rng_;
  static bool cell(uint8_t t,uint8_t r,int x,int y){ return (TSH2[t][r&3]>>(15-(y*4+x)))&1; }
  static bool fits(const TB& k,int px,int py,uint8_t r){ for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(k.t,r,x,y)){ int bx=px+x,by=py+y; if(bx<0||bx>=10||by>=16) return false; if(by>=0&&k.b[by][bx]) return false; } return true; }
  uint8_t prev2_=7;
  void spawn(TB& k){ k.t=k.nx; k.nx=nesRoll(rng_,prev2_); k.r=0; k.px=3; k.py=(int8_t)(-nrsTop(k.t,0)); if(!fits(k,k.px,k.py,k.r)) k.dead=true; }
  uint32_t period(const TB& k) const { return nesPeriodMs(k.lines); }
  void lockp(int pi){ TB& k=p_[pi]; TB& o=p_[1-pi];
    for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(k.t,k.r,x,y)){ int bx=k.px+x,by=k.py+y; if(by>=0&&by<16&&bx>=0&&bx<10) k.b[by][bx]=k.t+1; }
    int cl=0; for(int y=15;y>=0;){ bool full=true; for(int x=0;x<10;x++) if(!k.b[y][x]){full=false;break;} if(full){ for(int q=y;q>0;q--) memcpy(k.b[q],k.b[q-1],10); memset(k.b[0],0,10); cl++; } else y--; }
    k.lines+=cl; if(cl>=2) o.garb+=cl-1; else if(cl==0&&k.garb){ int n=k.garb>4?4:k.garb; k.garb=0; int hole=rng_.next()%10; for(int y=0;y<n;y++)for(int x=0;x<10;x++) if(k.b[y][x]) k.dead=true; for(int y=0;y<16-n;y++) memcpy(k.b[y],k.b[y+n],10); for(int y=16-n;y<16;y++){ for(int x=0;x<10;x++) k.b[y][x]=x==hole?0:8; } }
    if(cl>0&&k.garb){ if(cl>=2){ int a=k.garb; int c=cl-1; k.garb=a>c?a-c:0; } }
    spawn(k); }
  void key(int pi,bool set,Dir d){ if(!set) return; TB& k=p_[pi]; if(k.dead||over_) return;
    if(d==LEFT&&fits(k,k.px-1,k.py,k.r)) k.px--; else if(d==RIGHT&&fits(k,k.px+1,k.py,k.r)) k.px++;
    else if(d==UP){ uint8_t r=(uint8_t)((k.r+1)%NRS_N[k.t]); if(fits(k,k.px,k.py,r)) k.r=r; }
    else if(d==DOWN){ if(fits(k,k.px,k.py+1,k.r)) k.py++; else lockp(pi); }
    else if(d==DROP){ while(fits(k,k.px,k.py+1,k.r)) k.py++; lockp(pi); } }
  void chk(){ if(p_[0].dead||p_[1].dead){ over_=true; win_=p_[0].dead&&p_[1].dead?(p_[0].lines>p_[1].lines?1:(p_[1].lines>p_[0].lines?2:0)):(p_[0].dead?2:1); } }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; prev2_=7; over_=false; win_=0; for(int i=0;i<2;i++){ memset(p_[i].b,0,sizeof(p_[i].b)); p_[i].dead=false; p_[i].lines=0; p_[i].garb=0; p_[i].acc=0; p_[i].nx=nesRoll(rng_,prev2_); spawn(p_[i]); } }
  void input(const Input& in) override { key(0,in.dirSet,in.dir); key(1,in.dir2Set,in.dir2); chk(); }
  void step(uint32_t dt) override { if(over_) return; for(int i=0;i<2;i++){ TB& k=p_[i]; k.acc+=dt; while(k.acc>=period(k)&&!k.dead){ k.acc-=period(k); if(fits(k,k.px,k.py+1,k.r)) k.py++; else lockp(i); } } chk(); }
  void render(Frame& f) const override { f.clear();
    static const Px col[9]={{0,230,230},{240,240,0},{170,0,240},{0,220,0},{230,0,0},{0,0,240},{240,150,0},{110,110,110},{110,110,110}};
    for(int i=0;i<2;i++){ const TB& k=p_[i]; int ox=i==0?1:21; Px wall=i==0?Px{0,90,160}:Px{160,70,0};
      for(int y=0;y<16;y++){ f.set(ox-1,y,wall); f.set(ox+10,y,wall); }
      for(int y=0;y<16;y++)for(int x=0;x<10;x++) if(k.b[y][x]) f.set(ox+x,y,col[k.b[y][x]-1]);
      if(!k.dead) for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(k.t,k.r,x,y)) f.set(ox+k.px+x,k.py+y,col[k.t]);
      int ny0=i==0?1:10; for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(k.nx,0,x,y)) f.set(14+x,ny0+y,col[k.nx]);
      for(int g=0;g<k.garb&&g<8;g++) f.set(i==0?12:19,15-g,{255,0,0}); } }
  bool over() const override { return over_; }
  uint16_t score() const override { return p_[0].lines; }
  uint16_t score2() const override { return p_[1].lines; }
  uint8_t winner() const override { return over_?win_:0; }
};

class Flappy2 : public Game {
  float y_[2],vy_[2]; float pxp_[3]; uint8_t gap_[3]; uint16_t sc_[2]; bool dead_[2]; bool over_; bool st_[2]; Rng rng_; uint32_t acc_; uint8_t win_;
  static constexpr int BX0=5,BX1=9; static constexpr float G=24.0f, FLAP=-7.6f, TERM=8.5f, SCROLL=10.5f; static constexpr int GAP=5;
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; for(int p=0;p<2;p++){ y_[p]=7; vy_[p]=0; dead_[p]=false; sc_[p]=0; st_[p]=false; } over_=false; acc_=0; win_=0; for(int i=0;i<3;i++){ pxp_[i]=34.0f+i*16.0f; gap_[i]=(uint8_t)(1+rng_.next()%6); } }
  void input(const Input& in) override { if(over_) return; if(in.dirSet&&!dead_[0]){ st_[0]=true; vy_[0]=FLAP; } if(in.dir2Set&&!dead_[1]){ st_[1]=true; vy_[1]=FLAP; } }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt; while(acc_>=16){ acc_-=16; const float d=0.016f; if(!st_[0]&&!st_[1]) continue;
      for(int p=0;p<2;p++){ if(dead_[p]) continue; if(!st_[p]){ continue; } vy_[p]+=G*d; if(vy_[p]>TERM)vy_[p]=TERM; y_[p]+=vy_[p]*d; if(y_[p]<0){y_[p]=0;vy_[p]=0;} if(y_[p]>GH-1) dead_[p]=true; }
      for(int i=0;i<3;i++){ float old=pxp_[i]; pxp_[i]-=SCROLL*d;
        for(int p=0;p<2;p++){ int bx=p==0?BX0:BX1; if(!dead_[p]&&old>=bx&&pxp_[i]<bx) sc_[p]++; }
        if(pxp_[i]<-2){ pxp_[i]+=48; gap_[i]=(uint8_t)(1+rng_.next()%6); }
        int ix=(int)pxp_[i]; for(int p=0;p<2;p++){ int bx=p==0?BX0:BX1; if(!dead_[p]&&bx>=ix&&bx<=ix+1){ int by=(int)(y_[p]+0.5f); if(by<gap_[i]||by>=gap_[i]+GAP) dead_[p]=true; } } }
      if(dead_[0]||dead_[1]){ over_=true; if(dead_[0]&&dead_[1]) win_=sc_[0]>sc_[1]?1:(sc_[1]>sc_[0]?2:0); else win_=dead_[0]?2:1; } } }
  void render(Frame& f) const override { f.clear();
    for(int i=0;i<3;i++){ for(int y=0;y<GH;y++){ if(y>=gap_[i]&&y<gap_[i]+GAP) continue; aaSpan(f,true,y,pxp_[i],pxp_[i]+2.0f,{0,200,60}); } }
    aaDot(f,(float)BX0+0.5f,y_[0]+0.5f,{0,170,255},1.1f); aaDot(f,(float)BX0-0.6f,y_[0]+0.5f-vy_[0]*0.03f,{0,90,160},0.6f);
    aaDot(f,(float)BX1+0.5f,y_[1]+0.5f,{255,150,0},1.1f); aaDot(f,(float)BX1-0.6f,y_[1]+0.5f-vy_[1]*0.03f,{170,80,0},0.6f); }
  bool over() const override { return over_; }
  uint16_t score() const override { return sc_[0]; }
  uint16_t score2() const override { return sc_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
};
// Space Invaders (Taito 1978): a formation steps sideways, drops a row at each edge and speeds up as it thins; bottom invaders drop bombs; 3 lives.
// Scaled to 32x16: 8x4 formation of 2-px invaders, auto-fire cannon (the original fires one shot at a time; here up to 2 per player), waves repeat faster.
template<int NP> class InvadersT : public Game {
  static constexpr int COLS=8, ROWS=4, SPX=3, GX_MAX=GW-2; static constexpr float PADSPD=26.0f, BUL=21.0f;
  uint8_t alive_[ROWS][COLS]; int gx_,gy_,dir_; uint16_t left_; uint32_t stepAcc_,bombAcc_,anim_; uint8_t wave_,lives_; bool over_; uint8_t win_; uint32_t invul_;
  float px_[NP]; int8_t in_[NP]; uint32_t fireAcc_[NP]; uint16_t sc_[2]; Rng rng_;
  struct B{ float x,y; bool on; }; B pb_[NP*2]; B eb_[4];
  static int rowY(int gy,int r){ return gy+r*2; }
  int wid() const { return NP; }
  uint32_t stepMs() const { uint32_t m=60u+(uint32_t)left_*20u; const uint32_t k=wave_>6?6u:wave_; m=m*(100u-6u*k)/100u; return m<45u?45u:m; }
  void fillWave(){ for(int r=0;r<ROWS;r++)for(int c=0;c<COLS;c++)alive_[r][c]=1; left_=ROWS*COLS; gx_=2; gy_=wave_>3?3:1+(wave_>0?1:0); dir_=1; stepAcc_=0; for(auto& b:pb_)b.on=false; for(auto& b:eb_)b.on=false; }
  int lowestY() const { for(int r=ROWS-1;r>=0;r--)for(int c=0;c<COLS;c++) if(alive_[r][c]) return rowY(gy_,r); return -1; }
  void edges(int& lo,int& hi) const { lo=COLS;hi=-1; for(int c=0;c<COLS;c++)for(int r=0;r<ROWS;r++) if(alive_[r][c]){ if(c<lo)lo=c; if(c>hi)hi=c; } }
  void addScore(int who,uint32_t v){ uint32_t s=sc_[who]+v; sc_[who]=s>65535u?65535u:(uint16_t)s; }
  void hitShip(){ if(invul_>0) return; if(lives_>1){ lives_--; invul_=1600; for(auto& b:eb_)b.on=false; } else { lives_=0; over_=true; win_=NP==1?0:(sc_[0]>sc_[1]?1:(sc_[1]>sc_[0]?2:0)); } }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; wave_=0; lives_=3; over_=false; win_=0; invul_=0; sc_[0]=sc_[1]=0; anim_=0; bombAcc_=0; for(int p=0;p<NP;p++){ px_[p]=NP==1?(GW-3)/2.0f:(p==0?7.0f:GW-10.0f); in_[p]=0; fireAcc_[p]=200; } fillWave(); }
  void input(const Input& in) override { in_[0]=in.p1; if(NP>1) in_[1]=in.p2; }
  void step(uint32_t dt) override { if(over_) return; if(invul_>dt) invul_-=dt; else invul_=0; anim_+=dt; stepAcc_+=dt; bombAcc_+=dt; acc16_+=dt;
    while(acc16_>=16&&!over_){ acc16_-=16; const float d=0.016f;
      for(int p=0;p<NP;p++){ px_[p]+=in_[p]*PADSPD*d; const float hi=(float)(GW-3); if(px_[p]<0)px_[p]=0; if(px_[p]>hi)px_[p]=hi;
        fireAcc_[p]+=16; if(fireAcc_[p]>=420){ for(int k=0;k<2;k++){ B& b=pb_[p*2+k]; if(!b.on){ b.on=true; b.x=floorf(px_[p]+1.0f); b.y=14.0f; fireAcc_[p]=0; break; } } } }
      for(auto& b:pb_) if(b.on){ b.y-=BUL*d; if(b.y<0){ b.on=false; continue; }
        const int iy=(int)b.y, ix=(int)b.x; for(int r=0;r<ROWS;r++) if(rowY(gy_,r)==iy){ for(int c=0;c<COLS;c++){ const int gx=gx_+c*SPX; if(alive_[r][c]&&(ix==gx||ix==gx+1)){ alive_[r][c]=0; left_--; b.on=false; const uint32_t pts=r==0?30u:(r==1?20u:10u); const int who=NP==1?0:(int)(&b-pb_)/2; addScore(who,pts); break; } } if(!b.on) break; } }
      for(auto& b:eb_) if(b.on){ b.y+=(6.0f+wave_*0.8f)*d; if(b.y>=GH){ b.on=false; continue; } if(b.y>=14.5f){ for(int p=0;p<NP;p++) if(b.x>=px_[p]-0.2f&&b.x<px_[p]+3.2f){ b.on=false; hitShip(); break; } } } }
    if(over_) return;
    if(left_==0){ wave_++; addScore(0,0); const uint8_t l=lives_; fillWave(); lives_=l<5?(uint8_t)(l+(wave_%2==0?1:0)):l; return; }
    while(stepAcc_>=stepMs()){ stepAcc_-=stepMs(); int lo,hi; edges(lo,hi); const int L=gx_+lo*SPX, R=gx_+hi*SPX+1; if((dir_>0&&R>=GW-1)||(dir_<0&&L<=0)){ gy_++; dir_=-dir_; } else gx_+=dir_; if(lowestY()>=14){ lives_=0; over_=true; win_=NP==1?0:(sc_[0]>sc_[1]?1:(sc_[1]>sc_[0]?2:0)); return; } }
    const uint32_t bi=1100u-(wave_>5?5u:wave_)*110u; if(bombAcc_>=bi){ bombAcc_=0; for(auto& b:eb_) if(!b.on){ const int c=(int)(rng_.next()%COLS); int rr=-1; for(int r=ROWS-1;r>=0;r--) if(alive_[r][c]){ rr=r; break; } if(rr>=0){ b.on=true; b.x=(float)(gx_+c*SPX+(rng_.next()&1)); b.y=(float)rowY(gy_,rr)+1.0f; } break; } } }
  void render(Frame& f) const override { f.clear();
    static const Px col[ROWS]={{255,70,200},{255,140,0},{60,220,90},{40,170,255}};
    const bool a=((anim_/330u)&1u)!=0;
    for(int r=0;r<ROWS;r++)for(int c=0;c<COLS;c++) if(alive_[r][c]){ const int x=gx_+c*SPX,y=rowY(gy_,r); f.set(x,y,col[r]); f.set(x+1,y,col[r]); Px dim{(uint8_t)(col[r].r/3),(uint8_t)(col[r].g/3),(uint8_t)(col[r].b/3)}; f.set(a?x:x+1,y+1,dim); }
    const bool blink=invul_>0&&((anim_/120u)&1u)!=0;
    if(!blink) for(int p=0;p<NP;p++){ const Px pc=NP==1?Px{80,255,120}:(p==0?Px{0,170,255}:Px{255,130,0}); aaSpan(f,true,15,px_[p],px_[p]+3.0f,pc); f.set((int)(px_[p]+1.0f),14,pc); }
    for(int i=0;i<NP*2;i++) if(pb_[i].on) aaSpan(f,false,(int)pb_[i].x,pb_[i].y,pb_[i].y+1.4f,NP==1?Px{200,255,200}:(i<2?Px{120,210,255}:Px{255,190,110}));
    for(int i=0;i<4;i++) if(eb_[i].on) aaSpan(f,false,(int)eb_[i].x,eb_[i].y,eb_[i].y+1.2f,{255,60,40});
    for(int i=0;i<lives_&&i<6;i++) f.set(GW-1-i*2,0,{255,40,40}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return sc_[0]; }
  uint16_t score2() const override { return sc_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
  int8_t paddle(uint8_t s) const override { return (int8_t)(px_[(s&1)<NP?(s&1):0]+1.5f); }
  uint8_t livesLeft() const override { return lives_; }
  uint16_t extra() const override { return wave_+1; }
 private: uint32_t acc16_=0;
};
using Invaders=InvadersT<1>;
using Invaders2=InvadersT<2>;

// Frogger (Konami/Sega 1981): hop across five lanes of traffic and four lanes of river to fill the five homes; 3 lives, 30 s per life, faster each time all homes are filled.
// 32x16 layout: row 4 homes, rows 5-8 river, row 9 median, rows 10-14 road, row 15 start. Swipe to hop one cell.
class Frogger : public Game {
  struct Lane{ int row; float spd, P, len, off; bool river; Px col; };
  Lane L_[9]; float fx_; int fy_; int best_; uint8_t lives_; bool over_; uint16_t score_; bool home_[5]; uint32_t timeMs_; uint8_t lvl_; uint32_t acc_; uint32_t dead_; Rng rng_;
  static bool occ(const Lane& l,float x){ float u=fmodf(x-l.off,l.P); if(u<0)u+=l.P; return u<l.len; }
  const Lane* laneAt(int row) const { for(int i=0;i<9;i++) if(L_[i].row==row) return &L_[i]; return nullptr; }
  void setupLanes(){ const float k=1.0f+0.12f*lvl_; const float cut=(float)(lvl_>4?2:lvl_/2);
    static const float rs[5]={-3.0f,3.6f,-4.2f,2.6f,-3.4f}, rp[5]={16.0f,14.0f,18.0f,16.0f,15.0f}, rl[5]={2.0f,2.0f,2.0f,3.0f,2.0f};
    static const float vs[4]={2.6f,-3.2f,2.2f,-2.8f}, vp[4]={12.0f,12.0f,14.0f,11.0f}, vl[4]={7.0f,6.0f,9.0f,6.0f};
    static const Px cc[5]={{230,60,60},{240,200,40},{200,90,240},{60,200,230},{240,130,40}};
    for(int i=0;i<5;i++){ L_[i]={14-i,rs[i]*k,rp[i],rl[i],(float)(i*3),false,cc[i]}; }
    for(int i=0;i<4;i++){ L_[5+i]={8-i,vs[i]*k,vp[i],vl[i]-cut,(float)(i*4),true,{150,95,45}}; } }
  void respawn(){ fx_=15.0f; fy_=15; best_=15; timeMs_=30000; }
  void die(){ if(dead_) return; dead_=380; }
  void finishDie(){ if(lives_>1){ lives_--; respawn(); } else { lives_=0; over_=true; } }
  void addScore(uint32_t v){ uint32_t s=score_+v; score_=s>65535u?65535u:(uint16_t)s; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; lvl_=0; lives_=3; over_=false; score_=0; acc_=0; dead_=0; for(int i=0;i<5;i++)home_[i]=false; setupLanes(); respawn(); }
  void input(const Input& in) override { if(over_||dead_||!in.dirSet) return; float nx=fx_; int ny=fy_;
    if(in.dir==LEFT) nx-=1.0f; else if(in.dir==RIGHT) nx+=1.0f; else if(in.dir==UP) ny--; else ny++;
    if(nx<-0.4f||nx>GW-0.6f||ny>15||ny<4) return; if(ny<5||ny>8) nx=roundf(nx); fx_=nx; fy_=ny;   // on the river the frog keeps its place on the log
    if(fy_<best_){ best_=fy_; addScore(10); }
    if(fy_==4){ int slot=-1; for(int i=0;i<5;i++){ const float cx=3.0f+6.0f*i; if(fabsf(fx_-cx)<=2.0f){ slot=i; break; } }
      if(slot>=0&&!home_[slot]){ home_[slot]=true; addScore(50+10u*(timeMs_/500u)); bool all=true; for(int i=0;i<5;i++) if(!home_[i]) all=false;
        if(all){ addScore(1000); for(int i=0;i<5;i++)home_[i]=false; if(lvl_<8) lvl_++; setupLanes(); } respawn(); } else die(); } }
  void step(uint32_t dt) override { if(over_) return;
    if(dead_){ if(dt>=dead_){ dead_=0; finishDie(); } else dead_-=dt; return; }
    acc_+=dt; while(acc_>=16&&!over_&&!dead_){ acc_-=16; const float d=0.016f;
      for(int i=0;i<9;i++) L_[i].off+=L_[i].spd*d;
      if(timeMs_>16) timeMs_-=16; else { timeMs_=0; die(); break; }
      const Lane* l=laneAt(fy_);
      if(l){ if(l->river){ if(occ(*l,fx_+0.15f)||occ(*l,fx_+0.85f)){ fx_+=l->spd*d; if(fx_<-0.4f||fx_>GW-0.6f){ die(); break; } } else { die(); break; } }
        else { if(occ(*l,fx_+0.3f)||occ(*l,fx_+0.7f)){ die(); break; } } } } }
  void render(Frame& f) const override { f.clear();
    for(int x=0;x<GW;x++){ for(int y=5;y<=8;y++) f.set(x,y,{0,10,40}); for(int y=10;y<=14;y++) f.set(x,y,{14,14,14}); f.set(x,9,{0,24,0}); f.set(x,15,{0,24,0}); f.set(x,4,{0,110,20}); }
    for(int i=0;i<5;i++){ const float cx=3.0f+6.0f*i; for(int dx=-1;dx<=1;dx++) f.set((int)cx+dx,4,home_[i]?(dx?Px{0,0,0}:Px{80,255,60}):Px{255,190,0}); }   // gold = open bay, green hedge = deadly, lit frog = filled
    for(int i=0;i<9;i++){ const Lane& l=L_[i]; for(int x=0;x<GW;x++){ int n=0; for(int s=0;s<4;s++) if(occ(l,(float)x+0.125f+0.25f*s)) n++; if(n) mixPx(f,x,l.row,l.col,n/4.0f); } }
    if(!over_){ const bool blink=dead_>0&&((dead_/60u)&1u)!=0; if(!blink){ const Px fc=dead_?Px{255,60,60}:Px{80,255,60}; aaSpan(f,true,fy_,fx_,fx_+1.0f,fc); } }
    const uint32_t tw=(uint32_t)GW*timeMs_/30000u; for(uint32_t x=0;x<tw;x++) f.set(GW-1-x,0,timeMs_<8000u?Px{200,40,0}:Px{40,90,40});
    for(int i=0;i<lives_&&i<5;i++) f.set(1+i*2,2,{255,40,40}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
  uint8_t livesLeft() const override { return lives_; }
  uint16_t extra() const override { return lvl_+1; }
};

// Maze chase. Rules, speeds, mode timing, house release, targeting and scoring follow the published 1980 maze-arcade behaviour
// (see DECISIONS 12-02); maze, names, colours and art are original. 28x31 tiles at one pixel each, camera follows vertically.
class Maze : public Game {
  struct Mob { int8_t x,y; uint8_t d; float t; uint8_t st; uint32_t wait; bool scared; };   // st: 0 house 1 leaving 2 out 3 eyes
  static const char* row(int y){ static const char* const M[31]={
    "############################",
    "#............##............#",
    "#.####.#####.##.#####.####.#",
    "#o####.#####.##.#####.####o#",
    "#.####.#####.##.#####.####.#",
    "#..........................#",
    "#.####.##.########.##.####.#",
    "#.####.##.########.##.####.#",
    "#......##....##....##......#",
    "######.#####.##.#####.######",
    "######.##### ## #####.######",
    "######.##          ##.######",
    "######.## ###--### ##.######",
    "######.## #hhhhhh# ##.######",
    "      .   #hhhhhh#   .      ",
    "######.## #hhhhhh# ##.######",
    "######.## ######## ##.######",
    "######.##          ##.######",
    "######.## ######## ##.######",
    "######.##.########.##.######",
    "#............##............#",
    "#.####.#####.##.#####.####.#",
    "#.####.#####.##.#####.####.#",
    "#o..##.......  .......##..o#",
    "###.##.##.########.##.##.###",
    "###.##.##.########.##.##.###",
    "#......##....##....##......#",
    "#.##########.##.##########.#",
    "#.##########.##.##########.#",
    "#..........................#",
    "############################"
    }; return M[y]; }
  Mob me_, g_[4]; uint8_t want_; uint32_t dots_[31]; uint16_t left_, eaten_; uint32_t score_; uint8_t lives_, lvl_, chain_, phase_, gcount_[4], glob_;
  bool over_, died_, extra_, useGlobal_; uint32_t acc_, phaseMs_, frightMs_, freeze_, pause_, idleDot_, fruitMs_, popMs_; Rng rng_;
  static int dx(uint8_t d){ return d==RIGHT?1:(d==LEFT?-1:0); }
  static int dy(uint8_t d){ return d==DOWN?1:(d==UP?-1:0); }
  static bool open(int x,int y){ x=(x+28)%28; if(y<0||y>30) return false; const char c=row(y)[x]; return c!='#'&&c!='-'&&c!='h'; }
  bool dot(int x,int y) const { return (dots_[y]>>x)&1u; }
  // per-level table: bonus value, then percentages of full speed
  struct Lv { uint16_t bonus; uint8_t pm, gh, tun, e1d, e1s, e2d, e2s, fpm, fgh, fs, fl; };
  static Lv lv(int n){
    static const uint16_t bonus[13]={100,300,500,500,700,700,1000,1000,2000,2000,3000,3000,5000};
    static const uint8_t e1[21]={20,30,40,40,40,50,50,50,60,60,60,80,80,80,100,100,100,100,120,120,120};
    static const uint8_t fs[18]={6,5,4,3,2,5,2,2,1,5,2,1,1,3,1,1,0,1};
    static const uint8_t fl[18]={5,5,5,5,5,5,5,5,3,5,5,3,3,5,3,3,0,3};
    Lv v; v.bonus=bonus[n>12?12:n-1<0?0:n-1];
    v.pm=n==1?80:(n<5?90:(n<21?100:90)); v.gh=n==1?75:(n<5?85:95); v.tun=n==1?40:(n<5?45:50);
    v.e1d=e1[n>21?20:n-1]; v.e2d=v.e1d/2; v.e1s=n==1?80:(n<5?90:100); v.e2s=n==1?85:(n<5?95:105);
    v.fpm=n==1?90:(n<5?95:100); v.fgh=n==1?50:(n<5?55:60); v.fs=n<=18?fs[n-1]:0; v.fl=n<=18?fl[n-1]:0; return v; }
  bool scatter() const { return phase_<7&&!(phase_&1); }
  uint32_t phaseLen() const { static const uint32_t a[7]={7000,20000,7000,20000,5000,20000,5000}, b[7]={7000,20000,7000,20000,5000,1033000,17}, c[7]={5000,20000,5000,20000,5000,1037000,17};
    return lvl_==1?a[phase_]:(lvl_<5?b[phase_]:c[phase_]); }
  void fill(){ left_=0; eaten_=0; for(int y=0;y<31;y++){ dots_[y]=0; const char* r=row(y); for(int x=0;x<28;x++) if(r[x]=='.'||r[x]=='o'){ dots_[y]|=1u<<x; left_++; } } }
  void place(){ me_={13,23,LEFT,0.5f,2,0,false}; want_=LEFT;
    g_[0]={13,11,LEFT,0.5f,2,0,false}; g_[1]={13,14,UP,0,0,0,false}; g_[2]={11,14,UP,0,0,0,false}; g_[3]={16,14,UP,0,0,0,false};
    phase_=0; phaseMs_=0; frightMs_=0; freeze_=0; idleDot_=0; fruitMs_=0; chain_=0; }
  void newLevel(){ fill(); place(); useGlobal_=false; glob_=0; for(int i=0;i<4;i++) gcount_[i]=0; pause_=2000; }
  void add(uint32_t v){ score_+=v; if(score_>999990u) score_=999990u; if(!extra_&&score_>=10000u){ extra_=true; lives_++; } }
  void release(){ for(int i=1;i<4;i++){ if(g_[i].st!=0) continue; bool go=false;
        if(useGlobal_){ const int lim=i==1?7:(i==2?17:32); if(glob_>=lim) go=true; if(i==3&&glob_>=32){ useGlobal_=false; go=false; } }
        else { const int lim=i==1?0:(i==2?(lvl_==1?30:0):(lvl_==1?60:(lvl_==2?50:0))); if(gcount_[i]>=lim) go=true; }
        if(!go&&idleDot_>=(lvl_<5?4000u:3000u)){ go=true; idleDot_=0; }
        if(go){ g_[i].st=1; g_[i].wait=700; } return; } }
  void reverse(Mob& m){ if(m.st!=2) return; if(m.t>0){ m.x=(int8_t)((m.x+dx(m.d)+28)%28); m.y=(int8_t)(m.y+dy(m.d)); m.t=1.0f-m.t; } m.d=(m.d+2)&3; }
  void target(int i,int& tx,int& ty) const {
    if(g_[i].st==3){ tx=13; ty=11; return; }
    const bool elroy=i==0&&left_<=lv(lvl_).e1d;
    if(scatter()&&!elroy){ static const int8_t c[4][2]={{25,-3},{2,-3},{27,32},{0,32}}; tx=c[i][0]; ty=c[i][1]; return; }
    tx=me_.x; ty=me_.y; const uint8_t d=me_.d;
    if(i==1){ tx+=4*dx(d); ty+=4*dy(d); if(d==UP) tx-=4; }
    else if(i==2){ int ax=me_.x+2*dx(d), ay=me_.y+2*dy(d); if(d==UP) ax-=2; tx=2*ax-g_[0].x; ty=2*ay-g_[0].y; }
    else if(i==3){ const int ex=g_[3].x-me_.x, ey=g_[3].y-me_.y; if(ex*ex+ey*ey<64){ tx=0; ty=32; } } }
  // at a tile centre: pick the exit (never back; up, left, down, right on ties; random then clockwise when frightened)
  void choose(int i){ Mob& m=g_[i]; const uint8_t back=(m.d+2)&3; static const uint8_t ord[4]={UP,LEFT,DOWN,RIGHT};
    if(m.scared&&m.st==2){ uint8_t d=rng_.next()&3; for(int k=0;k<4;k++){ const uint8_t c=(d+k)&3; if(c!=back&&open(m.x+dx(c),m.y+dy(c))){ m.d=c; return; } } m.d=back; return; }
    int tx,ty; target(i,tx,ty); long best=0x7fffffff; uint8_t bd=back;
    for(int k=0;k<4;k++){ const uint8_t c=ord[k]; if(c==back) continue; const int nx=m.x+dx(c), ny=m.y+dy(c); if(!open(nx,ny)) continue;
      if(c==UP&&m.st==2&&(m.y==11||m.y==23)&&(m.x==12||m.x==15)) continue;
      const long ex=nx-tx, ey=ny-ty, q=ex*ex+ey*ey; if(q<best){ best=q; bd=c; } }
    m.d=bd; }
  float gspeed(int i) const { const Lv v=lv(lvl_); const Mob& m=g_[i]; float p=v.gh;
    if(m.st==3) p=160; else if(m.y==14&&(m.x<6||m.x>21)) p=v.tun; else if(m.scared) p=v.fgh; else if(i==0&&left_<=v.e2d) p=v.e2s; else if(i==0&&left_<=v.e1d) p=v.e1s;
    return p*0.0947f; }
  void moveGhost(int i,float d){ Mob& m=g_[i];
    if(m.st==0) return;
    if(m.st==1){ if(m.wait>16) m.wait-=16; else { m={13,11,LEFT,0,2,0,m.scared}; choose(i); } return; }
    if(m.t==0.0f) choose(i);
    m.t+=gspeed(i)*d; if(m.t>=1.0f){ m.x=(int8_t)((m.x+dx(m.d)+28)%28); m.y=(int8_t)(m.y+dy(m.d)); m.t-=1.0f;
      if(m.st==3&&m.y==11&&(m.x==13||m.x==14)){ m={13,14,UP,0,1,900,false}; return; } choose(i); } }
  void eatAt(){ const int x=me_.x,y=me_.y;
    if(dot(x,y)){ dots_[y]&=~(1u<<x); left_--; eaten_++; idleDot_=0;
      if(useGlobal_) glob_++; else for(int i=1;i<4;i++) if(g_[i].st==0){ gcount_[i]++; break; }
      if(row(y)[x]=='o'){ add(50); freeze_=50; chain_=0; const uint32_t ms=lv(lvl_).fs*1000u; frightMs_=ms; for(int i=0;i<4;i++){ reverse(g_[i]); if(ms&&g_[i].st!=3) g_[i].scared=true; } }
      else { add(10); freeze_=16; }
      if(eaten_==70||eaten_==170) fruitMs_=9500; }
    if(fruitMs_&&y==17&&(x==13||x==14)){ add(lv(lvl_).bonus); fruitMs_=0; popMs_=600; } }
  void movePlayer(float d){
    if(freeze_){ freeze_=freeze_>16?freeze_-16:0; return; }
    if(want_==((me_.d+2)&3)&&me_.t>0){ me_.x=(int8_t)((me_.x+dx(me_.d)+28)%28); me_.y=(int8_t)(me_.y+dy(me_.d)); me_.t=1.0f-me_.t; me_.d=want_; }
    if(me_.t==0.0f){ if(open(me_.x+dx(want_),me_.y+dy(want_))) me_.d=want_; if(!open(me_.x+dx(me_.d),me_.y+dy(me_.d))) return; }
    const Lv v=lv(lvl_); me_.t+=(frightMs_?v.fpm:v.pm)*0.0947f*d;
    if(me_.t>=1.0f){ me_.x=(int8_t)((me_.x+dx(me_.d)+28)%28); me_.y=(int8_t)(me_.y+dy(me_.d)); me_.t-=1.0f; eatAt();
      if(open(me_.x+dx(want_),me_.y+dy(want_))) me_.d=want_; else if(!open(me_.x+dx(me_.d),me_.y+dy(me_.d))) me_.t=0; } }
  static float fx(const Mob& m){ return m.x+dx(m.d)*m.t; }
  static float fy(const Mob& m){ return m.y+dy(m.d)*m.t; }
  void collide(){ for(int i=0;i<4;i++){ Mob& m=g_[i]; if(m.st!=2) continue; if(fabsf(fx(m)-fx(me_))+fabsf(fy(m)-fy(me_))>0.8f) continue;
      if(m.scared){ chain_++; add(100u<<(chain_>4?4:chain_)); m.scared=false; m.st=3; popMs_=500; }
      else { died_=true; pause_=1500; return; } } }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; score_=0; lives_=3; lvl_=1; over_=false; died_=false; extra_=false; acc_=0; popMs_=0; newLevel(); pause_=4000; }
  void input(const Input& in) override { if(in.dirSet&&in.dir<=LEFT) want_=in.dir; }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16&&!over_){ acc_-=16; const float d=0.016f;
      if(popMs_) popMs_=popMs_>16?popMs_-16:0;
      if(pause_){ pause_=pause_>16?pause_-16:0; if(!pause_){
          if(died_){ died_=false; if(--lives_==0){ over_=true; break; } place(); useGlobal_=true; glob_=0; pause_=2000; }
          else if(!left_){ lvl_++; newLevel(); } }
        continue; }
      if(frightMs_){ frightMs_=frightMs_>16?frightMs_-16:0; if(!frightMs_) for(int i=0;i<4;i++) g_[i].scared=false; }
      else if(phase_<7){ phaseMs_+=16; if(phaseMs_>=phaseLen()){ phaseMs_=0; phase_++; for(int i=0;i<4;i++) reverse(g_[i]); } }
      if(fruitMs_) fruitMs_=fruitMs_>16?fruitMs_-16:0;
      idleDot_+=16; release(); movePlayer(d); collide(); if(!died_) for(int i=0;i<4;i++) moveGhost(i,d); if(!died_) collide();
      if(!left_&&!died_) pause_=1800; } }
  void render(Frame& f) const override { f.clear();
    float cam=fy(me_)-7.5f; if(cam<0) cam=0; if(cam>15) cam=15; const int c=(int)(cam+0.5f);
    const bool flash=!left_&&((pause_/220u)&1u); const Px wall=flash?Px{200,200,200}:Px{70,16,0};
    for(int sy=0;sy<16;sy++){ const int y=sy+c; const char* r=row(y); for(int x=0;x<28;x++){ const char ch=r[x];
        if(ch=='#'){ bool edge=false; for(int ny=y-1;ny<=y+1;ny++) for(int nx=x-1;nx<=x+1;nx++) if(ny>=0&&ny<31&&nx>=0&&nx<28&&row(ny)[nx]!='#') edge=true; if(edge) f.set(x,sy,wall); } else if(ch=='-') f.set(x,sy,{90,60,90});
        else if(dot(x,y)){ if(ch=='o'){ if((acc_+eaten_+pause_/200u+(uint32_t)(me_.t*4))&2u) f.set(x,sy,{255,255,255}); else f.set(x,sy,{255,200,120}); } else f.set(x,sy,{105,95,65}); } } }
    if(fruitMs_){ f.set(13,17-c,{255,0,90}); f.set(14,17-c,{255,0,90}); }
    static const Px col[4]={{255,20,20},{170,40,255},{20,255,40},{255,100,0}};
    for(int i=0;i<4;i++){ const Mob& m=g_[i]; Px k=col[i];
      if(m.st==3) k={120,120,120}; else if(m.scared) k=(frightMs_<2000u&&((frightMs_/200u)&1u))?Px{255,255,255}:Px{0,30,255};
      if(!died_) aaDot(f,fx(m)+0.5f,fy(m)-c+0.5f,k,0.9f); }
    const bool blink=died_&&((pause_/120u)&1u); if(!blink&&!over_) aaDot(f,fx(me_)+0.5f,fy(me_)-c+0.5f,died_?Px{255,60,60}:Px{200,255,40});
    for(int i=0;i<lives_&&i<5;i++) f.set(30,15-i*2,{200,255,40});
    for(int i=0;i<lvl_&&i<7;i++) f.set(30,i,{255,0,90}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_>65535u?65535u:(uint16_t)score_; }
  uint32_t points() const override { return score_; }
  uint8_t livesLeft() const override { return lives_; }
  uint16_t extra() const override { return lvl_; }
  // test hooks
  uint16_t dotsLeft() const { return left_; }
  void cell(int& x,int& y) const { x=me_.x; y=me_.y; }
};

// Dirt-bike race (side view, four lanes). Gas, turbo with engine heat and cooling arrows, lane changes, wheelie and air tilt, ramps,
// mud, hay bales, rivals; each track is a preliminary then a championship race of two laps, third place or better advances.
class Moto : public Game {
  struct Ob { uint16_t pos; uint8_t type, lanes; };   // type 0 ramp S,1 ramp M,2 ramp L,3 cool arrow,4 mud,5 hay bale
  static constexpr int NOB=40, NR=3;
  struct Rival { float pos, v; uint8_t lane; uint32_t down; };
  Ob ob_[NOB]; Rival r_[NR]; float pos_, v_, lane_, heat_, alt_, vz_, ang_; uint8_t want_, track_, held_, prevHeld_; bool final_, over_, air_;
  uint32_t acc_, time_, crash_, stall_, banner_, score_; uint16_t lapLen_; uint8_t place_; Rng rng_;
  static uint32_t third(int t){ static const uint32_t s[5]={76000,76000,76000,72000,66000}; return s[t]; }
  void build(){ Rng k; k.s=0x51C3A7u+track_*977u; lapLen_=(uint16_t)(745+track_*20-(track_>=3?(track_-2)*60:0));
    const int step=(lapLen_-60)/NOB;
    for(int i=0;i<NOB;i++){ Ob& o=ob_[i]; o.pos=(uint16_t)(40+i*step+(k.next()%(step/3+1))); const uint32_t r=k.next()%100;
      if(i%7==5){ o.type=3; o.lanes=(uint8_t)(1u<<(k.next()%4)); }
      else if(r<18+track_*2){ o.type=0; o.lanes=15; } else if(r<30+track_*3){ o.type=1; o.lanes=15; } else if(r<36+track_*4){ o.type=2; o.lanes=15; }
      else if(r<58+track_*3){ o.type=4; o.lanes=(uint8_t)(3u<<(k.next()%3)); } else if(r<66+track_*4){ o.type=5; o.lanes=(uint8_t)(1u<<(k.next()%4)); }
      else { o.type=255; o.lanes=0; } } }
  void start(){ build(); pos_=0; v_=0; lane_=1; want_=1; heat_=0; alt_=0; vz_=0; ang_=0; air_=false; time_=0; crash_=0; stall_=0; banner_=1500;
    for(int i=0;i<NR;i++){ r_[i]={4.0f+6.0f*i,0,(uint8_t)((i*2+(int)(rng_.next()%2))%4),0}; } }
  void crash(){ crash_=2600; v_=0; air_=false; alt_=0; vz_=0; ang_=0; }
  void finish(){ const uint32_t lim=third(track_); place_=time_<=lim-8000?1:(time_<=lim-4000?2:(time_<=lim?3:4));
    if(place_>3){ over_=true; return; }
    score_+=(place_==1?3000u:(place_==2?2000u:1500u))+(lim-time_)/10u+(final_?500u:0u); if(score_>999990u) score_=999990u;
    if(final_){ final_=false; if(track_<4) track_++; } else final_=true; start(); }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; track_=0; final_=false; over_=false; score_=0; acc_=0; held_=prevHeld_=0; place_=0; start(); }
  void input(const Input& in) override { held_=in.held; if(in.dirSet){ if(in.dir==UP&&want_>0) want_--; else if(in.dir==DOWN&&want_<3) want_++; } }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16&&!over_){ acc_-=16; const float d=0.016f;
      const uint8_t press=held_&~prevHeld_; prevHeld_=held_;
      if(banner_){ banner_=banner_>16?banner_-16:0; continue; }
      time_+=16; if(time_>third(track_)+20000u){ over_=true; break; }
      for(int i=0;i<NR;i++){ Rival& r=r_[i]; if(r.down){ r.down=r.down>16?r.down-16:0; r.v=0; continue; }
        const float top=17.5f+track_*0.9f+(final_?1.0f:0.0f)+i*0.8f; r.v+=(top-r.v)*d*1.4f; r.pos+=r.v*d; if((rng_.next()%400)==0) r.lane=(uint8_t)(rng_.next()%4); }
      if(crash_){ if((press&(H_A|H_B))&&crash_>200) crash_-=160; crash_=crash_>16?crash_-16:0; continue; }
      const bool gas=held_&H_A, turbo=held_&H_B;
      if(stall_){ stall_=stall_>16?stall_-16:0; v_=0; heat_=stall_?heat_:0.0f; continue; }
      if(!air_){
        const float top=turbo?27.0f:(gas?20.0f:0.0f);
        v_+= (top>v_? (turbo?16.0f:11.0f) : -14.0f)*d; if(v_<0) v_=0; if((gas||turbo)&&v_>top) v_=top;
        if(turbo) heat_+=d*0.16f; else if(gas){ heat_+=(heat_<0.45f?d*0.03f:-d*0.05f); } else heat_-=d*0.12f;
        if(heat_<0) heat_=0; if(heat_>=1.0f){ heat_=1.0f; stall_=5000; continue; }
        if(held_&H_LEFT) ang_+=d*4.0f; else if(held_&H_RIGHT) ang_-=d*5.0f; else ang_-=d*3.0f; if(ang_<0) ang_=0; if(ang_>=2.8f){ crash(); continue; }
      } else {
        if(held_&H_LEFT) ang_+=d*3.2f; if(held_&H_RIGHT) ang_-=d*3.2f; if(ang_>3) ang_=3; if(ang_<-3) ang_=-3;
        vz_-=22.0f*d; alt_+=vz_*d; if(alt_<=0){ alt_=0; air_=false; if(ang_>1.6f||ang_<-0.9f){ crash(); continue; } v_*=ang_<0.9f&&ang_>-0.4f?1.0f:0.7f; if(ang_<0) ang_=0; } }
      const float step=d*7.0f; if(lane_<want_){ lane_+=step; if(lane_>want_) lane_=want_; } else if(lane_>want_){ lane_-=step; if(lane_<want_) lane_=want_; }
      const float before=pos_; pos_+=v_*d;
      const int ln=(int)(lane_+0.5f); const float lapA=fmodf(before,(float)lapLen_), lapB=lapA+(pos_-before);
      for(int i=0;i<NOB;i++){ const Ob& o=ob_[i]; if(o.type==255||!(o.lanes&(1u<<ln))) continue; const float p=o.pos;
        if(o.type==4){ if(!air_&&lapB>=p&&lapB<p+7) { if(v_>11.0f&&ang_<1.0f) v_-=30.0f*d; } continue; }
        if(!(lapA<p&&lapB>=p)||air_) continue;
        if(o.type==3) heat_=0; else if(o.type==5){ if(ang_<0.7f) crash(); }
        else if(v_>8.0f){ air_=true; alt_=0.05f; vz_=v_*(0.28f+0.11f*o.type)*(ang_>0.5f?1.2f:1.0f); } else v_*=0.6f; }
      for(int i=0;i<NR&&!crash_;i++){ Rival& r=r_[i]; if(r.down||air_||r.lane!=ln) continue; const float rel=r.pos-pos_;
        if(rel>0&&rel<2.0f&&v_>r.v){ crash(); } else if(rel<0&&rel>-2.0f&&r.v>v_){ r.down=2500; } }
      if(pos_>=2.0f*lapLen_) finish(); } }
  void render(Frame& f) const override { f.clear();
    static const int LY[4]={9,11,13,15};
    for(int x=0;x<32;x++){ for(int i=0;i<4;i++){ f.set(x,LY[i],{22,10,0}); } f.set(x,7,((x+(int)pos_)%4)<2?Px{0,40,8}:Px{0,22,4}); }
    const float cam=pos_-6.0f;
    for(int sx=0;sx<32;sx++){ float w=fmodf(cam+sx,(float)lapLen_); if(w<0) w+=lapLen_;
      for(int i=0;i<NOB;i++){ const Ob& o=ob_[i]; if(o.type==255) continue; const float rel=w-o.pos; if(rel<-0.5f) break; const float len=o.type<3?(float)(3+o.type*2):(o.type==4?7.0f:(o.type==3?3.0f:1.4f)); if(rel>=len) continue;
        for(int l=0;l<4;l++){ if(!(o.lanes&(1u<<l))) continue; const int y=LY[l];
          if(o.type<3){ const int h=1+(int)((o.type+1)*(1.0f-fabsf(rel-len/2)/(len/2))*0.7f); for(int k=0;k<h&&k<2;k++) f.set(sx,y-k,{130,70,15}); }
          else if(o.type==3) f.set(sx,y,{0,220,255}); else if(o.type==4) f.set(sx,y,{50,20,30}); else { f.set(sx,y,{255,210,0}); f.set(sx,y-1,{200,150,0}); } } } }
    for(int i=0;i<NR;i++){ const Rival& r=r_[i]; const int sx=(int)(r.pos-cam); if(sx<-2||sx>31) continue; const int y=LY[r.lane]; const Px c=i==0?Px{255,40,40}:(i==1?Px{180,50,255}:Px{40,200,60});
      if(r.down){ f.set(sx,y,c); f.set(sx+2,y,c); } else { f.set(sx,y,{90,90,90}); f.set(sx+2,y,{90,90,90}); f.set(sx+1,y-1,c); f.set(sx+1,y-2,c); } }
    { const float ly=LY[(int)lane_]+(lane_-(int)lane_)*2.0f; const int y=(int)(ly+0.5f)-(int)(alt_*0.8f>7?7:alt_*0.8f+0.5f);
      const bool blink=(crash_||stall_)&&(((crash_+stall_)/150u)&1u);
      if(!blink){ if(crash_){ f.set(5,y,{255,255,255}); f.set(8,y,{90,90,90}); f.set(7,y-1,{255,120,0}); }
        else { const int up=ang_>1.8f?2:(ang_>0.7f?1:(ang_<-0.7f?-1:0)); f.set(6,y,{150,150,150}); f.set(8,y-up,{150,150,150}); f.set(7,y-1-(up>0?1:0),{255,255,255}); f.set(7,y-(up>0?1:0),{255,120,0}); f.set(6,y-1,{255,120,0}); } }
      if(alt_>0.3f) f.set(7,(int)(ly+0.5f),{60,60,60}); }
    const int hw=(int)(heat_*14.0f+0.5f); for(int x=0;x<14;x++) f.set(x,0,x<hw?(x>10?Px{255,0,0}:(x>7?Px{255,120,0}:Px{0,160,60})):Px{12,12,12});
    const int pw=(int)(pos_/(2.0f*lapLen_)*15.0f); for(int x=0;x<15;x++) f.set(17+x,0,x<pw?Px{200,200,200}:Px{12,12,12});
    const uint32_t lim=third(track_), rem=time_<lim?lim-time_:0; const uint32_t tw=32u*rem/lim; for(uint32_t x=0;x<tw;x++) f.set((int)x,1,rem<10000u?Px{200,40,0}:Px{120,100,30});
    if(banner_) drawNum(f,12,2,track_+1,1,final_?Px{255,200,0}:Px{200,200,200},false); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_>65535u?65535u:(uint16_t)score_; }
  uint32_t points() const override { return score_; }
  uint16_t score2() const override { return (uint16_t)(heat_*100.0f); }
  uint8_t livesLeft() const override { return (uint8_t)(track_*2+(final_?2:1)); }   // race number 1..10
  uint16_t extra() const override { return (uint16_t)(time_/1000u); }
};

// Grand-prix racer (pseudo-3D). Qualifying lap sets the grid (seven rivals, bonus by lap time), then a four-lap race against the clock
// with extended time each lap; two gears, grass, puddles, rival cars and roadside signs; points for distance, passes and time left.
class Racer : public Game {
  static constexpr int NC=6, LAPS=3; static constexpr float LAP=4400.0f;
  struct Car { float z, x, v; bool passed; };
  Car c_[NC]; float pos_, v_, x_, skid_; uint8_t held_, lap_, grid_, stage_; bool high_, over_; uint32_t acc_, timeLeft_, lapMs_, crash_, banner_, score_; float meters_; Rng rng_;
  static float curveAt(float p){ static const struct { uint16_t len; int8_t c; } S[12]={{600,0},{300,3},{250,0},{350,-4},{200,0},{300,5},{500,0},{250,-2},{300,0},{400,-5},{350,2},{600,0}};
    float w=fmodf(p,LAP); for(int i=0;i<12;i++){ if(w<S[i].len) return S[i].c*0.2f; w-=S[i].len; } return 0.0f; }
  static bool puddle(float p,float& px){ const float w=fmodf(p,LAP); if(w>1500&&w<1520){ px=-0.45f; return true; } if(w>3300&&w<3320){ px=0.45f; return true; } return false; }
  static int sign(float p){ const int k=(int)(p/220.0f); const float at=p-k*220.0f; if(at>8.0f) return 0; return (k&1)?1:-1; }
  void spawn(Car& c,float ahead){ c.z=pos_+ahead; c.x=((int)(rng_.next()%3)-1)*0.55f; c.v=48.0f+(float)(rng_.next()%22); c.passed=false; }
  void startLap(uint8_t stage){ stage_=stage; pos_=0; v_=0; x_=0; skid_=0; high_=false; lap_=1; lapMs_=0; crash_=0; banner_=2000; meters_=0;
    for(int i=0;i<NC;i++) spawn(c_[i],120.0f+i*150.0f); }
  void add(uint32_t v){ score_+=v; if(score_>999990u) score_=999990u; }
  void lapDone(){
    if(stage_==0){ static const uint32_t lim[8]={58500,60000,62000,64000,66000,68000,70000,73000}; static const uint16_t bonus[8]={4000,2000,1400,1000,800,600,400,200};
      grid_=0; for(int i=0;i<8;i++) if(lapMs_<=lim[i]){ grid_=(uint8_t)(i+1); add(bonus[i]); break; }
      if(!grid_){ over_=true; return; }
      const float p=pos_; startLap(1); (void)p; timeLeft_=90000; for(int i=0;i<NC;i++) spawn(c_[i],i<grid_-1?14.0f+i*14.0f:150.0f+i*160.0f); return; }
    lapMs_=0; if(lap_>=LAPS){ add(200u*(timeLeft_/1000u)); stage_=2; over_=true; return; }
    lap_++; timeLeft_+=65000; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; score_=0; over_=false; acc_=0; held_=0; grid_=5; startLap(1); timeLeft_=90000; for(int i=0;i<NC;i++) spawn(c_[i],i<grid_-1?14.0f+i*14.0f:150.0f+i*160.0f); } // no qualifying (owner 2026-12-05): race from 5th on the grid, 3 laps
  void input(const Input& in) override { held_=in.held; if(in.dirSet){ if(in.dir==DROP) high_=!high_; else if(in.dir==UP) high_=true; else if(in.dir==DOWN) high_=false; } }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16&&!over_){ acc_-=16; const float d=0.016f;
      if(banner_){ banner_=banner_>16?banner_-16:0; continue; }
      lapMs_+=16; if(timeLeft_>16) timeLeft_-=16; else { timeLeft_=0; over_=true; break; }
      for(int i=0;i<NC;i++){ Car& c=c_[i]; c.z+=c.v*d; }
      if(crash_){ crash_=crash_>16?crash_-16:0; v_=0; if(!crash_) x_=0; continue; }
      const float top=high_?90.0f:50.0f; const bool gas=held_&H_A, brake=held_&H_B;
      if(brake) v_-=45.0f*d; else if(gas&&v_<top){ const float a=high_?(v_<35.0f?6.0f:16.0f):(v_<40.0f?24.0f:12.0f); v_+=a*d; } else v_-=(v_>top?30.0f:9.0f)*d;
      if(v_<0) v_=0;
      const bool grass=fabsf(x_)>1.05f; if(grass&&v_>28.0f) v_-=55.0f*d;
      float steer=((held_&H_RIGHT)?1.0f:0.0f)-((held_&H_LEFT)?1.0f:0.0f); if(skid_>0){ skid_-=d; steer=steer*0.2f+((acc_+lapMs_)&256?0.7f:-0.7f); }
      const float cv=curveAt(pos_); const float k=v_/90.0f;
      x_+=steer*1.9f*(v_>30.0f?1.0f:v_/30.0f)*d - cv*k*k*1.55f*d; if(x_>1.9f) x_=1.9f; if(x_<-1.9f) x_=-1.9f;
      const float before=pos_; pos_+=v_*d; meters_+=v_*d; while(meters_>=5.0f){ meters_-=5.0f; add(50); }
      float px; if(puddle(pos_,px)&&fabsf(x_-px)<0.4f&&v_>30.0f&&skid_<=0) skid_=0.7f;
      const int s=sign(pos_); if(s&&((s>0&&x_>1.45f)||(s<0&&x_<-1.45f))){ crash_=2200; continue; }
      for(int i=0;i<NC;i++){ Car& c=c_[i]; const float rel=c.z-pos_;
        if(rel<3.0f&&rel>-2.0f&&fabsf(c.x-x_)<0.42f){ if(v_-c.v>18.0f){ crash_=2200; c.z=pos_+60.0f; } else if(v_>c.v){ v_=c.v*0.8f; } }
        if(!c.passed&&c.z<before){ c.passed=true; add(50); }
        if(rel<-25.0f) spawn(c,260.0f+(float)(rng_.next()%300)); }
      if(pos_>=LAP*lap_) lapDone(); } }
  void render(Frame& f) const override { f.clear();
    const float cv=curveAt(pos_+60.0f);
    for(int y=0;y<6;y++) for(int x=0;x<32;x++) f.set(x,y,{0,(uint8_t)(4+y*3),(uint8_t)(16+y*7)});
    for(int y=6;y<16;y++){ const float t=(y-5)/10.0f; const float z=11.0f/(y-5.0f); const float mid=16.0f+cv*(1.0f-t)*(1.0f-t)*13.0f - x_*t*13.0f; const float half=1.0f+t*13.0f;
      const bool band=fmodf(pos_+z*14.0f,12.0f)<6.0f;
      for(int x=0;x<32;x++){ const float r=(x+0.5f-mid)/half; Px c;
        if(r<-1.0f||r>1.0f) c=band?Px{0,48,0}:Px{0,28,0}; else if(r<-0.82f||r>0.82f) c=band?Px{190,30,0}:Px{150,150,150}; else c=(band&&r>-0.08f&&r<0.08f&&half>3)?Px{120,120,120}:Px{18,18,18}; f.set(x,y,c); }
      float px; if(puddle(pos_+z*14.0f,px)){ const int sx=(int)(mid+px*half); f.set(sx,y,{0,80,200}); f.set(sx+1,y,{0,80,200}); }
      const int s=sign(pos_+z*14.0f); if(s){ const int sx=(int)(mid+s*half*1.55f); for(int k=0;k<1+(int)(t*3);k++){ f.set(sx,y-k,{255,200,40}); f.set(sx+1,y-k,{255,200,40}); } } }
    for(int pass=0;pass<NC;pass++){ int pick=-1; float far=-1; for(int i=0;i<NC;i++){ const float rel=c_[i].z-pos_; if(rel<0||rel>150.0f) continue; int rank=0; for(int j=0;j<NC;j++){ const float o=c_[j].z-pos_; if(o>=0&&o<=150.0f&&(o>rel||(o==rel&&j<i))) rank++; } if(rank==pass){ pick=i; far=rel; break; } }
      if(pick<0) continue; const float t=1.0f/(1.0f+far/14.0f); const int y=5+(int)(t*9.0f+0.5f); const float mid=16.0f+cv*(1.0f-t)*(1.0f-t)*13.0f - x_*t*13.0f; const int w=1+(int)(t*4.0f); const int sx=(int)(mid+c_[pick].x*(1.0f+t*13.0f)-w/2.0f);
      const Px col=pick&1?Px{255,60,200}:Px{255,140,0}; for(int i=0;i<w;i++){ f.set(sx+i,y,col); if(w>2) f.set(sx+i,y-1,(i==0||i==w-1)?Px{0,0,0}:col); } }
    if(crash_){ const int r=1+(int)((2200-crash_)/250u)%4; for(int a=-r;a<=r;a++){ f.set(16+a,13,{255,(uint8_t)(120+a*20),0}); f.set(16,13+a/2,{255,220,0}); f.set(16+a,13+a/2,{255,60,0}); f.set(16+a,13-a/2,{255,60,0}); } }
    else { for(int i=13;i<=18;i++) f.set(i,14,{230,230,230}); f.set(15,13,{255,255,255}); f.set(16,13,{255,255,255}); f.set(12,14,{60,60,60}); f.set(19,14,{60,60,60}); f.set(12,15,{90,90,90}); f.set(13,15,{90,90,90}); f.set(18,15,{90,90,90}); f.set(19,15,{90,90,90}); }
    drawNum(f,1,0,timeLeft_/1000u,1,timeLeft_<10000u?Px{255,60,0}:Px{255,220,120},false);
    const int sw=(int)(v_/90.0f*12.0f+0.5f); for(int i=0;i<12;i++) f.set(19+i,0,i<sw?(high_?Px{255,120,0}:Px{0,200,90}):Px{10,10,10});
    if(stage_==1) for(int i=0;i<lap_;i++) f.set(19+i*2,2,{255,255,255}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_>65535u?65535u:(uint16_t)score_; }
  uint32_t points() const override { return score_; }
  uint16_t score2() const override { return (uint16_t)(v_*3.6f); }
  uint8_t livesLeft() const override { return stage_==0?0:lap_; }
  uint16_t extra() const override { return (uint16_t)(timeLeft_/1000u); }
  bool highGear() const { return high_; }
  // test hooks
  float x() const { return x_; }
  float curveAhead() const { return curveAt(pos_+30.0f); }
};

// ---- Connect Four: 7x6 board, discs are 2x2 dots (lower pair shaded so stacked discs stay distinct), one blank column between.
// P1 blue moves first. Move with LEFT/RIGHT or the absolute target (paddle), DROP releases once the cursor has arrived.
class Four : public Game {
  static constexpr int C=7, R=6, X0=6, Y0=4;
  uint8_t b_[R][C]; int8_t cur_[2]; uint8_t turn_,win_,n_; bool over_,drop_,h2_; int8_t ax_; int32_t think_,fall_,end_; int8_t fc_,fr_; uint8_t line_[4][2]; Rng rng_; uint32_t blink_;
  int rowFor(int c) const { for(int r=R-1;r>=0;r--) if(!b_[r][c]) return r; return -1; }
  bool four(int r,int c,uint8_t who,uint8_t out[4][2]) const { static const int8_t D[4][2]={{0,1},{1,0},{1,1},{1,-1}};
    for(int d=0;d<4;d++){ int k=0; while(true){ const int y=r-(k+1)*D[d][0],x=c-(k+1)*D[d][1]; if(y<0||y>=R||x<0||x>=C||b_[y][x]!=who) break; k++; }
      const int sy=r-k*D[d][0],sx=c-k*D[d][1]; int len=0; while(true){ const int y=sy+len*D[d][0],x=sx+len*D[d][1]; if(y<0||y>=R||x<0||x>=C) break; if(!(y==r&&x==c)&&b_[y][x]!=who) break; len++; }
      if(len>=4){ if(out) for(int i=0;i<4;i++){ out[i][0]=(uint8_t)(sy+i*D[d][0]); out[i][1]=(uint8_t)(sx+i*D[d][1]); } return true; } }
    return false; }
  int choose(){ // win, block, never hand over the cell above, otherwise favour the centre with some chance
    for(uint8_t who=2;who>=1;who--) for(int c=0;c<C;c++){ const int r=rowFor(c); if(r>=0&&four(r,c,who,nullptr)) return c; }
    static const uint8_t W[C]={2,4,7,10,7,4,2}; int tot=0,w[C];
    for(int c=0;c<C;c++){ const int r=rowFor(c); w[c]=r<0?0:W[c]; if(r>0&&four(r-1,c,1,nullptr)) w[c]=0; tot+=w[c]; }
    if(!tot){ for(int c=0;c<C;c++) if(rowFor(c)>=0) return c; return 0; }
    int k=(int)(rng_.next()%(uint32_t)tot); for(int c=0;c<C;c++){ k-=w[c]; if(k<0) return c; } return 3; }
  void play(int c){ const int r=rowFor(c); if(r<0||over_) return; fc_=(int8_t)c; fr_=(int8_t)r; fall_=1; }
  void land(){ const uint8_t who=turn_+1; b_[fr_][fc_]=who; n_++; fall_=0;
    if(four(fr_,fc_,who,line_)){ win_=who; end_=1; } else if(n_>=R*C){ win_=0; end_=1; } else { turn_^=1; think_=650; } }
  static Px col(uint8_t who){ return who==1?Px{0,150,255}:Px{255,120,0}; }
  static void disc(Frame& f,int x,int y,Px c){ const Px d={(uint8_t)(c.r*2/5),(uint8_t)(c.g*2/5),(uint8_t)(c.b*2/5)}; f.set(x,y,c); f.set(x+1,y,c); f.set(x,y+1,d); f.set(x+1,y+1,d); }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; memset(b_,0,sizeof(b_)); cur_[0]=cur_[1]=3; turn_=0; win_=0; n_=0; over_=false; drop_=false; h2_=false; ax_=0; think_=0; fall_=0; end_=0; blink_=0; fc_=fr_=0; }
  void input(const Input& in) override { h2_=in.p2human; if(over_||end_) return;
    for(int s=0;s<(h2_?2:1);s++){ const bool set=s?in.dir2Set:in.dirSet; const Dir d=s?in.dir2:in.dir; const int8_t ax=s?in.p2:in.p1;
      int m=ax; if(set&&d==LEFT) m=-1; if(set&&d==RIGHT) m=1;
      if(m){ int v=cur_[s]+m; cur_[s]=(int8_t)(v<0?0:(v>=C?C-1:v)); }
      if(s==turn_){ ax_=ax; if(set&&(d==DROP||d==DOWN)&&!fall_) drop_=true; } } }
  void step(uint32_t dt) override { if(over_) return; blink_+=dt;
    if(end_){ end_+=(int32_t)dt; if(end_>2200) over_=true; return; }
    if(fall_){ fall_+=(int32_t)dt; if(fall_>=60+45*fr_) land(); return; }
    if(turn_==1&&!h2_){ think_-=(int32_t)dt; if(think_<=0){ cur_[1]=(int8_t)choose(); play(cur_[1]); } return; }
    if(drop_&&!ax_){ drop_=false; play(cur_[turn_]); } }
  void render(Frame& f) const override { f.clear();
    for(int r=0;r<R;r++)for(int c=0;c<C;c++){ const int x=X0+c*3,y=Y0+r*2; if(b_[r][c]) disc(f,x,y,col(b_[r][c])); else { f.set(x,y,{22,22,40}); f.set(x+1,y,{22,22,40}); } }
    if(end_&&win_&&((end_/220)&1)) for(int i=0;i<4;i++) disc(f,X0+line_[i][1]*3,Y0+line_[i][0]*2,{255,255,255});
    if(fall_){ int r=(fall_*(fr_+1))/(60+45*fr_); if(r>fr_) r=fr_; disc(f,X0+fc_*3,Y0+r*2,col(turn_+1)); }
    else if(!end_&&!over_) disc(f,X0+cur_[turn_]*3,1,col(turn_+1));
    for(int y=Y0;y<GH;y++){ f.set(X0-2,y,{0,0,70}); f.set(X0+C*3,y,{0,0,70}); } }
  bool over() const override { return over_; }
  uint16_t score() const override { return win_==1?1:0; }
  uint16_t score2() const override { return win_==2?1:0; }
  uint8_t winner() const override { return over_?win_:0; }
  int8_t paddle(uint8_t s) const override { return cur_[s&1]; }
  uint16_t extra() const override { return n_; }
  uint8_t turn() const { return turn_; }
  uint8_t livesLeft() const override { return (uint8_t)(turn_+1); }
};

// ---- Dino Run (the offline browser runner): tap to jump, DOWN ducks (and drops out of a jump). Cacti, then low birds from 15 points.
class Dino : public Game {
  struct Ob { float x; uint8_t w,h; bool bird; };
  Ob o_[3]; float y_,vy_,speed_,dist_; int32_t duck_; uint32_t acc_,t_; bool over_,started_; uint16_t score_; Rng rng_;
  void place(Ob& o,float x){ o.x=x; o.bird=score_>=15&&(rng_.next()%4)==0; if(o.bird){ o.w=3; o.h=2; } else { o.w=(uint8_t)(1+rng_.next()%2); o.h=(uint8_t)(2+rng_.next()%2); } }
  float farthest() const { float m=0; for(int i=0;i<3;i++) if(o_[i].x>m) m=o_[i].x; return m; }
  bool ducking() const { return duck_>0&&y_<=0.01f; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; y_=vy_=0; speed_=11.0f; dist_=0; duck_=0; acc_=0; t_=0; over_=false; started_=false; score_=0; float x=40; for(int i=0;i<3;i++){ place(o_[i],x); x+=17+(float)(rng_.next()%9); } }
  void input(const Input& in) override { if(over_||!in.dirSet) return; started_=true;
    if(in.dir==DOWN){ duck_=650; if(y_>0.01f&&vy_>-22.0f) vy_=-22.0f; }
    else if(y_<=0.01f){ vy_=23.0f; duck_=0; y_=0.02f; } }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16){ acc_-=16; if(!started_) continue; const float d=0.016f; t_+=16;
      if(duck_>0) duck_-=16;
      if(y_>0.0f){ y_+=vy_*d; vy_-=60.0f*d; if(y_<=0){ y_=0; vy_=0; } }
      speed_+=0.22f*d; if(speed_>20.0f) speed_=20.0f; dist_+=speed_*d;
      for(int i=0;i<3;i++){ Ob& o=o_[i]; o.x-=speed_*d; if(o.x+o.w<0){ const float f=farthest(); place(o,(f>31?f:31)+speed_*0.9f+(float)(rng_.next()%12)); score_++; } }
      // body: columns 4..5; standing rows above ground 0..3, ducking 0..1
      const int feet=(int)(y_+0.5f), top=feet+(ducking()?1:3);
      for(int i=0;i<3;i++){ const Ob& o=o_[i]; const int ox=(int)floorf(o.x); if(ox>5||ox+o.w-1<4) continue; const int lo=o.bird?2:0, hi=o.bird?3:o.h-1; if(feet<=hi&&top>=lo){ over_=true; return; } } } }
  void render(Frame& f) const override { f.clear();
    const int G=14; for(int x=0;x<GW;x++) f.set(x,15,((x+(int)dist_)%7)==0?Px{40,28,14}:Px{110,76,34});
    for(int i=0;i<3;i++){ const Ob& o=o_[i]; const int ox=(int)floorf(o.x);
      if(o.bird){ const bool up=((t_/180u)&1u)!=0; for(int k=0;k<3;k++) f.set(ox+k,G-2,{255,70,70}); f.set(ox+1,up?G-3:G-1,{255,150,150}); }
      else for(int k=0;k<o.w;k++) for(int j=0;j<o.h-(k?1:0);j++) f.set(ox+k,G-j,{0,200,60}); }
    const int feet=(int)(y_+0.5f); const Px c={235,235,235};
    if(ducking()){ for(int x=3;x<=6;x++) f.set(x,G,c); for(int x=5;x<=7;x++) f.set(x,G-1,c); f.set(7,G-1,{40,40,40}); }
    else { const bool leg=((t_/110u)&1u)!=0; const int b=G-feet; if(y_>0.01f){ f.set(4,b,c); f.set(5,b,c); } else f.set(leg?4:5,b,c);
      f.set(3,b-2,c); f.set(4,b-1,c); f.set(5,b-1,c); f.set(4,b-2,c); f.set(5,b-2,c); f.set(5,b-3,c); f.set(6,b-3,c); } }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
  uint16_t extra() const override { return score_; }
};

// ---- Tron light cycles: walls and every trail are fatal; first to 3 rounds. P2 is the computer unless a second player joined.
class Tron : public Game {
  uint8_t g_[GH][GW]; int8_t x_[2],y_[2]; Dir d_[2],pe_[2]; uint16_t sc_[2]; uint8_t win_,crash_; bool over_,h2_; uint32_t acc_; int32_t pause_,ready_; Rng rng_; uint16_t seen_[GH*GW]; uint16_t stamp_;
  static void ahead(Dir d,int& x,int& y){ if(d==UP)y--; else if(d==DOWN)y++; else if(d==LEFT)x--; else x++; }
  bool free_(int x,int y) const { return x>=0&&x<GW&&y>=0&&y<GH&&!g_[y][x]; }
  int room(int x,int y){ if(!free_(x,y)) return 0; static uint16_t q[GH*GW]; if(!++stamp_){ memset(seen_,0,sizeof(seen_)); stamp_=1; } int h=0,t=0; q[t++]=(uint16_t)(y*GW+x); seen_[y*GW+x]=stamp_;
    while(h<t){ const int cx=q[h]%GW,cy=q[h]/GW; h++; for(int k=0;k<4;k++){ int nx=cx,ny=cy; ahead((Dir)k,nx,ny); if(free_(nx,ny)&&seen_[ny*GW+nx]!=stamp_){ seen_[ny*GW+nx]=stamp_; q[t++]=(uint16_t)(ny*GW+nx); } } } return t; }
  void think(){ int best=-1; Dir pick=d_[1];
    for(int k=0;k<4;k++){ const Dir d=(Dir)k; if(((d+2)&3)==d_[1]) continue; int nx=x_[1],ny=y_[1]; ahead(d,nx,ny); if(!free_(nx,ny)) continue;
      int v=room(nx,ny)*8+(d==d_[1]?5:0)+(int)(rng_.next()%7); if((rng_.next()%14)==0) v+=40; if(v>best){ best=v; pick=d; } }
    pe_[1]=pick; }
  void round(){ memset(g_,0,sizeof(g_)); for(int p=0;p<2;p++){ x_[p]=p?25:6; y_[p]=(int8_t)(p?10:5); d_[p]=pe_[p]=p?LEFT:RIGHT; g_[y_[p]][x_[p]]=(uint8_t)(p+1); } crash_=0; pause_=0; ready_=700; acc_=0; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; sc_[0]=sc_[1]=0; win_=0; over_=false; h2_=false; stamp_=0; memset(seen_,0,sizeof(seen_)); round(); }
  void input(const Input& in) override { h2_=in.p2human; if(in.dirSet&&in.dir<=LEFT&&((in.dir+2)&3)!=d_[0]) pe_[0]=in.dir; if(h2_&&in.dir2Set&&in.dir2<=LEFT&&((in.dir2+2)&3)!=d_[1]) pe_[1]=in.dir2; }
  void step(uint32_t dt) override { if(over_) return;
    if(pause_>0){ pause_-=(int32_t)dt; if(pause_<=0){ if(sc_[0]>=3||sc_[1]>=3){ over_=true; win_=sc_[0]>sc_[1]?1:2; } else round(); } return; }
    if(ready_>0){ ready_-=(int32_t)dt; return; }
    acc_+=dt; while(acc_>=110&&!pause_){ acc_-=110; if(!h2_) think(); int nx[2],ny[2]; bool dead[2];
      for(int p=0;p<2;p++){ d_[p]=pe_[p]; nx[p]=x_[p]; ny[p]=y_[p]; ahead(d_[p],nx[p],ny[p]); dead[p]=!free_(nx[p],ny[p]); }
      if(nx[0]==nx[1]&&ny[0]==ny[1]) dead[0]=dead[1]=true;
      for(int p=0;p<2;p++) if(!dead[p]){ x_[p]=(int8_t)nx[p]; y_[p]=(int8_t)ny[p]; g_[y_[p]][x_[p]]=(uint8_t)(p+1); }
      if(dead[0]||dead[1]){ crash_=(uint8_t)((dead[0]?1:0)|(dead[1]?2:0)); if(crash_==1) sc_[1]++; else if(crash_==2) sc_[0]++; pause_=1600; } } }
  void render(Frame& f) const override { f.clear();
    for(int y=0;y<GH;y++)for(int x=0;x<GW;x++) if(g_[y][x]) f.set(x,y,g_[y][x]==1?Px{0,110,230}:Px{220,90,0});
    for(int p=0;p<2;p++){ const bool hit=(crash_>>p)&1; f.set(x_[p],y_[p],hit?(((pause_/150)&1)?Px{255,0,0}:Px{255,255,255}):(p?Px{255,220,150}:Px{170,230,255})); }
    if(pause_>0){ drawNum(f,9,5,sc_[0],1,{120,200,255},false); drawNum(f,20,5,sc_[1],1,{255,190,110},false); } }
  bool over() const override { return over_; }
  uint16_t score() const override { return sc_[0]; }
  uint16_t score2() const override { return sc_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
};
// ---- Air Hockey: sideways table, goals in the end walls, first to 7. Each player's finger moves a 2x2 mallet around their own half
// (Input.v = x*16+y, the wanted mallet corner). A faster mallet hits harder. P2 is the computer unless a second player joined.
class Hockey : public Game {
  static constexpr float GT=5.0f, GB=11.0f, VMAX=34.0f;
  float mx_[2],my_[2],tx_[2],ty_[2],mvx_[2],mvy_[2]; float px_,py_,vx_,vy_; uint16_t sc_[2]; bool over_,h2_; uint8_t win_,last_; uint32_t acc_; int32_t wait_,stuck_,pin_; Rng rng_; float aim_;
  void face(int to){ px_=to<0?11.0f:21.0f; py_=8.0f; vx_=vy_=0; wait_=900; stuck_=0; pin_=0; }
  static float clampf(float v,float lo,float hi){ return v<lo?lo:(v>hi?hi:v); }
  void want(int p,int v){ if(v<0) return; const float x=(float)(v/16),y=(float)(v%16); tx_[p]=p?clampf(x,16,30):clampf(x,0,14); ty_[p]=clampf(y,0,14); }
  void cpu(){ const bool mine=px_>15.5f; float x=27.0f,y=py_-1.0f+aim_; if(mine&&vx_<9.0f){ x=px_-0.6f; if(fabsf(py_-(my_[1]+1))>1.6f) x=px_+1.2f; } else y=clampf(y,4.0f,10.0f); tx_[1]=clampf(x,16,30); ty_[1]=clampf(y,0,14); }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; for(int p=0;p<2;p++){ mx_[p]=tx_[p]=p?27.0f:3.0f; my_[p]=ty_[p]=7.0f; mvx_[p]=mvy_[p]=0; sc_[p]=0; } over_=false; h2_=false; win_=0; last_=0; acc_=0; aim_=0; face(-1); }
  void input(const Input& in) override { h2_=in.p2human; want(0,in.v1); if(h2_) want(1,in.v2); }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=8&&!over_){ acc_-=8; const float d=0.008f; if(!h2_) cpu();
      for(int p=0;p<2;p++){ const float sp=(p==1&&!h2_)?11.0f:VMAX; float dx=tx_[p]-mx_[p],dy=ty_[p]-my_[p]; const float len=sqrtf(dx*dx+dy*dy),m=sp*d; if(len>m){ dx*=m/len; dy*=m/len; } mx_[p]+=dx; my_[p]+=dy; mvx_[p]=mvx_[p]*0.7f+0.3f*dx/d; mvy_[p]=mvy_[p]*0.7f+0.3f*dy/d; }
      if(wait_>0) wait_-=8;
      else { px_+=vx_*d; py_+=vy_*d; const float f=1.0f-0.35f*d; vx_*=f; vy_*=f;
        if(py_<0.5f){ py_=0.5f; vy_=fabsf(vy_); } if(py_>15.5f){ py_=15.5f; vy_=-fabsf(vy_); }
        const bool mouth=py_>GT&&py_<GB;
        if(px_<0.5f){ if(mouth){ sc_[1]++; last_=2; if(sc_[1]>=7){ over_=true; win_=2; } else face(-1); continue; } px_=0.5f; vx_=fabsf(vx_); }
        if(px_>31.5f){ if(mouth){ sc_[0]++; last_=1; if(sc_[0]>=7){ over_=true; win_=1; } else face(1); continue; } px_=31.5f; vx_=-fabsf(vx_); }
        // a puck that dies out of reach is put back in play
        if(vx_*vx_+vy_*vy_<2.0f) stuck_+=8; else stuck_=0; if(stuck_>4000) face(px_<16?-1:1); }
      for(int p=0;p<2;p++){ const float cx=mx_[p]+1.0f,cy=my_[p]+1.0f; float dx=px_-cx,dy=py_-cy; float len=sqrtf(dx*dx+dy*dy); const float R=1.7f; if(len>=R) continue;
        if(len<0.01f){ dx=p?-1.0f:1.0f; dy=0; len=1.0f; } const float nx=dx/len,ny=dy/len; px_=cx+nx*R; py_=cy+ny*R; wait_=0;
        const float rel=(vx_-mvx_[p])*nx+(vy_-mvy_[p])*ny; if(rel<0){ vx_-=1.9f*rel*nx; vy_-=1.9f*rel*ny; }
        const float s=sqrtf(vx_*vx_+vy_*vy_); if(s<7.0f){ vx_+=nx*(7.0f-s); vy_+=ny*(7.0f-s); } if(s>30.0f){ vx_*=30.0f/s; vy_*=30.0f/s; }
        if(p==1) aim_=((int)(rng_.next()%7)-3)*0.35f; }
      px_=clampf(px_,0.4f,31.6f); py_=clampf(py_,0.4f,15.6f);
      // a mallet cannot pin the puck against the boards: squeeze it out toward open ice
      bool held=false; if(py_<1.3f||py_>14.7f||px_<1.3f||px_>30.7f) for(int p=0;p<2;p++){ const float dx=px_-mx_[p]-1.0f,dy=py_-my_[p]-1.0f; if(dx*dx+dy*dy<4.4f) held=true; }
      pin_=held?pin_+8:0; if(pin_>200){ pin_=0; const float sx=px_<16?1.0f:-1.0f,sy=py_<8?1.0f:-1.0f; px_+=sx*3.2f; py_+=sy*2.4f; vx_=sx*12.0f; vy_=sy*7.0f; } } }
  void render(Frame& f) const override { f.clear();
    for(int y=0;y<GH;y+=2) f.set(15,y,{24,24,34});
    for(int y=0;y<GH;y++){ const bool m=y>=(int)GT&&y<(int)GB; f.set(0,y,m?Px{0,0,0}:Px{0,34,70}); f.set(GW-1,y,m?Px{0,0,0}:Px{70,32,0}); }
    for(int p=0;p<2;p++){ const int x=(int)(mx_[p]+0.5f),y=(int)(my_[p]+0.5f); const Px c=p?Px{255,125,0}:Px{0,150,255}; for(int i=0;i<4;i++) f.set(x+(i&1),y+(i>>1),c); }
    if(!over_&&(wait_<=0||((wait_/150)&1))) aaDot(f,px_,py_,{255,255,255},1.1f);
    if(wait_>0&&last_){ drawNum(f,10,1,sc_[0],1,{80,150,230},true); drawNum(f,19,1,sc_[1],1,{230,140,70},true); } }
  bool over() const override { return over_; }
  uint16_t score() const override { return sc_[0]; }
  uint16_t score2() const override { return sc_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
};

// ---- Disc golf putting, seen from behind the player: swipe up to putt. Swipe speed sets power, swipe slant sets aim, wind drifts the disc.
// DROP with Input.v = aim(0..40, 20 straight)*64 + power(0..63). 10 putts each; two players alternate.
class Putt : public Game {
  uint8_t turn_,n_[2]; uint16_t made_[2]; bool two_,over_,h2_; int8_t wind_,result_; uint8_t dist_; float aim_,pow_; int32_t fly_,show_; Rng rng_; uint8_t win_; int16_t last_=-1; int8_t pa_=0; uint8_t pp_=0;
  float need() const { return 0.34f+0.13f*(float)dist_; }     // power that reaches the chains from this range
  int halfW() const { return dist_==0?4:(dist_==1?3:2); }
  int topY() const { return dist_==0?4:(dist_==1?4:5); }
  void setup(){ const int k=n_[turn_]; dist_=(uint8_t)(k<3?0:(k<6?1:(2+(k>=8?1:0)))); const int w=k<2?0:(k<5?2:(k<8?3:4)); wind_=(int8_t)(w?(int)(1+rng_.next()%(uint32_t)w)*((rng_.next()&1)?1:-1):0); fly_=0; show_=0; result_=0; last_=-1; pa_=0; pp_=0; }
  float landX() const { return 16.0f+aim_*0.55f+(float)wind_*(0.55f+0.3f*(float)dist_); }
  void judge(){ const float dx=landX()-16.0f,dp=pow_-need(); const float tol=0.115f-0.012f*(float)dist_;
    if(dp<-tol) result_=-1; else if(dp>tol*1.25f) result_=-2; else if(fabsf(dx)>(float)halfW()-0.4f) result_=-3; else { result_=1; made_[turn_]++; } n_[turn_]++; show_=1300; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; turn_=0; n_[0]=n_[1]=0; made_[0]=made_[1]=0; two_=false; over_=false; h2_=false; win_=0; aim_=0; pow_=0; setup(); }
  void input(const Input& in) override { h2_=in.p2human; if(h2_) two_=true; if(over_||fly_||show_) return;
    const bool set=turn_?in.dir2Set:in.dirSet; const Dir d=turn_?in.dir2:in.dir; const int v=turn_?in.v2:in.v1;
    if(v>=0){ last_=(int16_t)v; pa_=(int8_t)(v/64-20); pp_=(uint8_t)(v%64); }   // while the finger moves: preview only
    if(!set||d!=DROP||last_<0) return;
    aim_=(float)(last_/64-20); pow_=(float)(last_%64)/63.0f; fly_=1; last_=-1; pp_=0; }
  void step(uint32_t dt) override { if(over_) return;
    if(fly_){ fly_+=(int32_t)dt; if(fly_>=800){ fly_=0; judge(); } return; }
    if(show_){ show_-=(int32_t)dt; if(show_<=0){ show_=0; if(two_) turn_^=1; if(n_[turn_]>=10){ over_=true; win_=!two_?0:(made_[0]>made_[1]?1:(made_[1]>made_[0]?2:0)); } else setup(); } } }
  void basket(Frame& f) const { const int w=halfW(),y=topY(),h=dist_==0?6:(dist_==1?5:4); const bool hit=result_==1;
    for(int x=-w;x<=w;x++){ f.set(16+x,y,{255,205,0}); if(x>-w&&x<w){ f.set(16+x,y+h-1,{150,150,160}); f.set(16+x,y+h,{150,150,160}); } }
    for(int j=1;j<h-1;j++) for(int x=-w+1;x<w;x++) if(((x+j)&1)==0) f.set(16+x,y+j,hit&&((show_/120)&1)?Px{0,255,90}:Px{95,105,125});
    for(int j=y+h+1;j<13;j++) f.set(16,j,{90,90,100}); for(int x=4;x<28;x++) f.set(x,13,{0,38,14}); }
  void render(Frame& f) const override { f.clear(); basket(f);
    const Px disc=turn_?Px{255,125,0}:Px{0,160,255};
    // wind: an arrow placed just above the basket (not pinned to the very top edge, where it read as a stray disconnected line), longer when stronger
    if(wind_){ const int ay=topY()>2?topY()-2:0; const int s=wind_>0?1:-1,L=wind_*s*2+1; const int x0=16-s*(L/2); const Px c={150,220,255}; for(int i=0;i<L;i++) f.set(x0+s*i,ay,c); const int tip=x0+s*(L-1); f.set(tip,ay,c); f.set(tip-s,ay-1,c); f.set(tip-s,ay+1,c); f.set(tip-2*s,ay-2,c); f.set(tip-2*s,ay+2,c); }
    for(int i=0;i<10;i++){ const int y=2+i; if(i<n_[turn_]) f.set(0,y,{70,70,70}); if(i<made_[turn_]) f.set(31,11-i,{0,220,80}); }
    if(fly_){ const float t=(float)fly_/800.0f,reach=pow_/need(); const float x=16.0f+(landX()-16.0f)*t*t+aim_*0.1f*t*(1.0f-t); const float endY=(float)topY()+2.0f; float y=14.5f+(endY-14.5f)*t*(reach>1.4f?1.4f:reach)-4.5f*t*(1.0f-t)*reach; if(reach<0.88f) y+=t*t*(0.9f-reach)*12.0f;
      aaSpan(f,true,(int)(y<0?0:(y>15?15:y)),x-1.5f+t*0.7f,x+1.5f-t*0.7f,disc); }
    else if(show_){ if(result_==1) aaSpan(f,true,topY()+(dist_==0?4:(dist_==1?3:2)),15.0f,17.0f,disc);
      else { const float x=landX(); const int y=result_==-1?14:(result_==-2?2:topY()+2); aaSpan(f,true,y,x-1.0f,x+1.0f,disc); if((show_/150)&1) for(int i=-1;i<=1;i+=2){ f.set(1+0,15,{255,30,30}); f.set(30,15,{255,30,30}); } } }
    else if(!over_){ aaSpan(f,true,15,14.5f,17.5f,disc);
      if(pp_){ const int bar=1+pp_*11/63; for(int i=0;i<bar;i++){ f.set(2,15-i,disc); f.set(3,15-i,disc); } aaDot(f,16.5f+(float)pa_*0.55f*0.5f,13.5f,{255,255,255},0.8f); aaDot(f,16.5f+(float)pa_*0.55f,12.0f,{255,255,255},0.5f); } } }
  bool over() const override { return over_; }
  uint16_t score() const override { return made_[0]; }
  uint16_t score2() const override { return made_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
  uint16_t extra() const override { return (uint16_t)(n_[turn_]); }
  uint8_t livesLeft() const override { return (uint8_t)(turn_+1); }
  int need64() const { return (int)(need()*63.0f+0.5f); } int wind() const { return wind_; } bool ready() const { return !fly_&&!show_&&!over_; }
};

// ---- Lunar Lander: hold to thrust, slide to push sideways. Land gently on the lit pad. The ship is green when slow enough, red when not.
class Lander : public Game {
  uint8_t h_[GW]; float x_,y_,vx_,vy_,fuel_; uint8_t pad_,pw_,lives_,lvl_,held_; uint16_t score_; bool over_,started_; int32_t show_; int8_t result_; uint32_t acc_,t_; Rng rng_;
  void terrain(){ pw_=(uint8_t)(lvl_<2?7:(lvl_<4?5:4)); pad_=(uint8_t)(2+rng_.next()%(uint32_t)(GW-4-pw_)); int h=2; for(int x=0;x<GW;x++){ h+=(int)(rng_.next()%3)-1; if(h<1)h=1; if(h>(lvl_<2?3:5))h=lvl_<2?3:5; h_[x]=(uint8_t)h; } for(int x=pad_;x<pad_+pw_;x++) h_[x]=2; }
  void ship(){ x_=pad_<14?26.0f:4.0f; y_=1.0f; vx_=(x_<16?1.0f:-1.0f)*(1.0f+0.3f*(float)(lvl_<5?lvl_:5)); vy_=0; fuel_=100.0f; started_=false; held_=0; show_=0; result_=0; }
 public:
  bool safe() const { return vy_<=3.2f&&fabsf(vx_)<=2.0f; }
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; lives_=3; lvl_=0; score_=0; over_=false; acc_=0; t_=0; terrain(); ship(); }
  void input(const Input& in) override { held_=in.held; if(!show_&&held_) started_=true; }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16&&!over_){ acc_-=16; const float d=0.016f; t_+=16;
      if(show_){ show_-=16; if(show_<=0){ if(result_<0){ if(!lives_){ over_=true; break; } } else { lvl_++; terrain(); } ship(); } continue; }
      if(!started_) continue;
      const bool up=(held_&H_A)&&fuel_>0, l=(held_&H_LEFT)&&fuel_>0, r=(held_&H_RIGHT)&&fuel_>0;
      vy_+=3.6f*d; if(up){ vy_-=8.5f*d; fuel_-=9.0f*d; } if(l){ vx_-=3.5f*d; fuel_-=3.0f*d; } if(r){ vx_+=3.5f*d; fuel_-=3.0f*d; } if(fuel_<0) fuel_=0;
      x_+=vx_*d; y_+=vy_*d; if(x_<1){ x_=1; vx_=0; } if(x_>30.9f){ x_=30.9f; vx_=0; } if(y_<0){ y_=0; vy_=0; }
      const int cx=(int)x_; bool touch=false; for(int k=-1;k<=1;k++){ const int c=cx+k; if(c>=0&&c<GW&&y_+3.0f>=(float)(GH-h_[c])) touch=true; }
      if(touch){ const bool on=cx-1>=pad_&&cx+1<pad_+pw_; if(on&&safe()){ result_=1; score_=(uint16_t)(score_+100+(int)fuel_); y_=(float)(GH-h_[cx]-3); } else { result_=-1; lives_--; } show_=1500; } } }
  void render(Frame& f) const override { f.clear();
    for(int x=0;x<GW;x++){ const bool pd=x>=pad_&&x<pad_+pw_; for(int k=0;k<h_[x];k++){ const bool top=k==h_[x]-1; f.set(x,GH-1-k,pd&&top?(((t_/400u)&1u)?Px{255,230,60}:Px{190,160,20}):(top?Px{120,110,100}:Px{50,44,40})); } }
    const int fw=(int)(fuel_*0.14f+0.99f); for(int i=0;i<fw;i++) f.set(i,0,fuel_>25?Px{60,120,200}:Px{200,40,40});
    for(int i=0;i<lives_;i++) f.set(31-i*2,0,{230,230,230});
    const int cx=(int)x_,cy=(int)y_;
    if(show_&&result_<0){ const int r=1+(1500-show_)/180; if(r<6) for(int k=0;k<8;k++){ static const int8_t D[8][2]={{1,0},{-1,0},{0,1},{0,-1},{1,1},{-1,-1},{1,-1},{-1,1}}; f.set(cx+D[k][0]*r,cy+1+D[k][1]*r,{255,(uint8_t)(180-r*24),0}); } return; }
    const Px c=safe()?Px{60,255,120}:Px{255,80,60};
    f.set(cx,cy,c); f.set(cx-1,cy+1,c); f.set(cx,cy+1,c); f.set(cx+1,cy+1,c); f.set(cx-1,cy+2,{170,170,180}); f.set(cx+1,cy+2,{170,170,180});
    if(!show_&&started_&&fuel_>0){ if(held_&H_A) f.set(cx,cy+2+(int)((t_/60u)&1u),{255,170,0}); if(held_&H_LEFT) f.set(cx+2,cy+1,{255,170,0}); if(held_&H_RIGHT) f.set(cx-2,cy+1,{255,170,0}); } }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
  uint8_t livesLeft() const override { return lives_; }
  uint16_t extra() const override { return lvl_; }
  float shipX() const { return x_; } float vx() const { return vx_; } float vy() const { return vy_; } float shipY() const { return y_; } int padMid() const { return pad_+pw_/2; } int floorAt() const { return GH-h_[(int)x_]; } bool flying() const { return !show_&&!over_; }
};
} // namespace hbnf
