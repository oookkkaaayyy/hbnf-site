#pragma once
#include <stdint.h>
#include <string.h>
#include <math.h>
namespace hbnf {
constexpr uint8_t GW=32, GH=16;
struct Px { uint8_t r,g,b; };
struct Frame { Px p[GH][GW]; void clear(){ memset(p,0,sizeof(p)); } void set(int x,int y,Px c){ if(x>=0&&x<GW&&y>=0&&y<GH)p[y][x]=c; } };
enum Dir : uint8_t { UP=0, RIGHT=1, DOWN=2, LEFT=3, DROP=4 };  // DROP: Tetris hard drop only
struct Input { int8_t p1=0, p2=0; bool start=false; Dir dir=RIGHT; bool dirSet=false; Dir dir2=RIGHT; bool dir2Set=false; bool p2human=false; };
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
  static constexpr int PH=3; static constexpr float PADSPD=17.0f; static constexpr int WINPTS=11;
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

} // namespace hbnf
