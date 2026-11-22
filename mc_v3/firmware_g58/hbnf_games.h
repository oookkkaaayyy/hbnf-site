#pragma once
#include <stdint.h>
#include <string.h>
#include <math.h>
namespace hbnf {
constexpr uint8_t GW=32, GH=16;
struct Px { uint8_t r,g,b; };
struct Frame { Px p[GH][GW]; void clear(){ memset(p,0,sizeof(p)); } void set(int x,int y,Px c){ if(x>=0&&x<GW&&y>=0&&y<GH)p[y][x]=c; } };
enum Dir : uint8_t { UP=0, RIGHT=1, DOWN=2, LEFT=3 };
struct Input { int8_t p1=0, p2=0; bool start=false; Dir dir=RIGHT; bool dirSet=false; Dir dir2=RIGHT; bool dir2Set=false; bool p2human=false; };
struct Rng { uint32_t s=0x12345678u; uint32_t next(){ s^=s<<13; s^=s>>17; s^=s<<5; return s; } };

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
  uint8_t sx_[GW*GH], sy_[GW*GH]; uint16_t len_; Dir d_, pending_; uint8_t fx_, fy_;
  uint32_t acc_; bool over_; uint16_t score_; Rng rng_;
  void food(){ for(int t=0;t<512;t++){ uint8_t x=rng_.next()%GW, y=rng_.next()%GH; bool hit=false; for(uint16_t i=0;i<len_;i++) if(sx_[i]==x&&sy_[i]==y){hit=true;break;} if(!hit){fx_=x;fy_=y;return;} } fx_=0;fy_=0; }
  uint32_t period() const { uint32_t p=180; uint32_t dec=score_*6u; return dec>110?70:p-dec; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; len_=3; for(int i=0;i<3;i++){sx_[i]=10-i; sy_[i]=8;} d_=pending_=RIGHT; acc_=0; over_=false; score_=0; food(); }
  void input(const Input& in) override { if(in.dirSet && ((in.dir+2)&3)!=d_) pending_=in.dir; }
  void step(uint32_t dt) override {
    if(over_) return; acc_+=dt;
    while(acc_>=period() && !over_){ acc_-=period(); d_=pending_;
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

class Pong : public Game {
  int8_t y1_,y2_; int16_t bx_,by_,vx_,vy_; uint8_t s1_,s2_; uint32_t acc_; bool over_; Rng rng_; int8_t in1_,in2_; bool h2_=false;
  static constexpr int PH=4; static constexpr int FP=16;
  void serve(int dir){ bx_=(GW/2)*FP; by_=(GH/2)*FP; vx_=dir*10; vy_=(int)(rng_.next()%7)-3; if(!vy_)vy_=2; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; y1_=y2_=(GH-PH)/2; s1_=s2_=0; acc_=0; over_=false; in1_=in2_=0; serve((rng_.next()&1)?1:-1); }
  void input(const Input& in) override { in1_=in.p1; in2_=in.p2; h2_=in.p2human; }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16){ acc_-=16;
      y1_+=in1_>0?1:(in1_<0?-1:0); y2_+=in2_>0?1:(in2_<0?-1:0);
      if(y1_<0)y1_=0; if(y1_>GH-PH)y1_=GH-PH; if(y2_<0)y2_=0; if(y2_>GH-PH)y2_=GH-PH;
      // AI for unattended P2
      if(!h2_&&in2_==0){ int c=y2_+PH/2, t=by_/FP; if(t>c+1&&((rng_.next()&3)!=0))y2_++; else if(t<c-1&&((rng_.next()&3)!=0))y2_--; if(y2_<0)y2_=0; if(y2_>GH-PH)y2_=GH-PH; }
      bx_+=vx_; by_+=vy_;
      if(by_<0){ by_=-by_; vy_=-vy_; } if(by_>=(GH-1)*FP){ by_=2*(GH-1)*FP-by_; vy_=-vy_; }
      int ix=bx_/FP, iy=by_/FP;
      if(vx_<0 && ix<=1 && iy>=y1_ && iy<y1_+PH){ vx_=-vx_+(vx_<-18?0:-1)*-1; if(vx_<0)vx_=-vx_; vy_+= (iy-(y1_+PH/2))/1; bx_=2*FP; }
      if(vx_>0 && ix>=GW-2 && iy>=y2_ && iy<y2_+PH){ vx_=-(vx_>18?vx_:vx_+1); vy_+=(iy-(y2_+PH/2)); bx_=(GW-3)*FP; }
      if(vy_>12)vy_=12; if(vy_<-12)vy_=-12;
      if(ix<0){ s2_++; if(s2_>=7)over_=true; else serve(1); }
      if(ix>=GW){ s1_++; if(s1_>=7)over_=true; else serve(-1); } } }
  void render(Frame& f) const override { f.clear();
    for(int i=0;i<PH;i++){ f.set(0,y1_+i,{0,160,255}); f.set(GW-1,y2_+i,{255,120,0}); }
    f.set(bx_/FP,by_/FP,{255,255,255});
    for(int i=0;i<s1_&&i<7;i++) f.set(11-i*0+0, 0, {0,0,0});
    for(int i=0;i<s1_;i++) f.set(1+i,0,{0,160,255});
    for(int i=0;i<s2_;i++) f.set(GW-2-i,0,{255,120,0}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return s1_; }
  uint16_t score2() const override { return s2_; }
  uint8_t winner() const override { return !over_?0:(s1_>s2_?1:2); }
  int8_t paddle(uint8_t s) const override { return s?y2_+PH/2:y1_+PH/2; }
};

class Breakout : public Game {
  static constexpr int FP=16, PW=6, BROWS=4, BCOLS=16; // 16 brick cols (2 px wide), 4 rows
  uint8_t bricks_[BROWS][BCOLS]; int8_t px_; int16_t bx_,by_,vx_,vy_; uint8_t lives_; uint16_t score_; uint32_t acc_; bool over_; Rng rng_; int8_t in_; bool held_;
  uint8_t left_;
  void serve(){ bx_=(px_+PW/2)*FP; by_=(GH-3)*FP; vx_=(rng_.next()&1)?7:-7; vy_=-9; held_=true; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; for(int r=0;r<BROWS;r++)for(int c=0;c<BCOLS;c++)bricks_[r][c]=1; left_=BROWS*BCOLS; px_=(GW-PW)/2; lives_=3; score_=0; acc_=0; over_=false; in_=0; serve(); }
  void input(const Input& in) override { in_=in.p1; if(in.start) held_=false; if(in.p1!=0) held_=false; }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16){ acc_-=16;
      px_+=in_>0?1:(in_<0?-1:0); if(px_<0)px_=0; if(px_>GW-PW)px_=GW-PW;
      if(held_){ bx_=(px_+PW/2)*FP; by_=(GH-3)*FP; continue; }
      bx_+=vx_; by_+=vy_;
      if(bx_<0){ bx_=-bx_; vx_=-vx_; } if(bx_>=(GW-1)*FP){ bx_=2*(GW-1)*FP-bx_; vx_=-vx_; }
      if(by_<0){ by_=-by_; vy_=-vy_; }
      int ix=bx_/FP, iy=by_/FP;
      if(iy>=1 && iy<=BROWS && bricks_[iy-1][ix/2]){ bricks_[iy-1][ix/2]=0; left_--; score_++; vy_=-vy_; by_+=vy_; if(!left_){ over_=true; return; } }
      if(vy_>0 && iy>=GH-2 && ix>=px_-1 && ix<px_+PW+1){ vy_=-(vy_<14?vy_+0:vy_); if(vy_>0)vy_=-vy_; vx_+=(ix-(px_+PW/2)); if(vx_>12)vx_=12; if(vx_<-12)vx_=-12; if(vx_==0)vx_=3; by_=(GH-3)*FP; }
      if(iy>=GH){ if(lives_>1){ lives_--; serve(); } else { lives_=0; over_=true; } } } }
  void render(Frame& f) const override { f.clear();
    for(int r=0;r<BROWS;r++)for(int c=0;c<BCOLS;c++) if(bricks_[r][c]){ Px col= r==0?Px{255,60,60}:(r==1?Px{255,150,30}:(r==2?Px{240,220,40}:Px{60,200,90})); f.set(c*2,r+1,col); f.set(c*2+1,r+1,col); }
    for(int i=0;i<PW;i++) f.set(px_+i,GH-1,{0,160,255});
    f.set(bx_/FP,by_/FP,{255,255,255});
    for(int i=0;i<lives_;i++) f.set(GW-1-i*2,0,{255,40,40}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
  uint8_t lives() const { return lives_; }
  uint8_t bricksLeft() const { return left_; }
  int8_t paddle(uint8_t s) const override { return s?-1:px_+PW/2; }
  uint8_t livesLeft() const override { return lives_; }
  uint16_t extra() const override { return BROWS*BCOLS-left_; }
};

class Tetris : public Game {
  static constexpr int BW=10, BH=16, BX=11;
  uint8_t board_[BH][BW]; int8_t px_,py_; uint8_t type_,rot_,next_; uint32_t acc_; bool over_; uint16_t score_; uint16_t lines_; Rng rng_;
  static const uint16_t SH[7][4];
  static bool cell(uint8_t t,uint8_t r,int x,int y){ return (SH[t][r&3]>>(15-(y*4+x)))&1; }
  bool fits(int px,int py,uint8_t r) const { for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(type_,r,x,y)){ int bx=px+x,by=py+y; if(bx<0||bx>=BW||by>=BH) return false; if(by>=0&&board_[by][bx]) return false; } return true; }
  uint32_t period() const { uint32_t p=700; uint32_t d=lines_*45u; return d>560?140:p-d; }
  void spawn(){ type_=next_; next_=rng_.next()%7; rot_=0; px_=3; py_=-1; if(!fits(px_,py_,rot_)) over_=true; }
  void lock(){ for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(type_,rot_,x,y)){ int bx=px_+x,by=py_+y; if(by>=0&&by<BH&&bx>=0&&bx<BW) board_[by][bx]=type_+1; }
    int cleared=0; for(int y=BH-1;y>=0;){ bool full=true; for(int x=0;x<BW;x++) if(!board_[y][x]){full=false;break;} if(full){ for(int k=y;k>0;k--) memcpy(board_[k],board_[k-1],BW); memset(board_[0],0,BW); cleared++; } else y--; }
    static const uint8_t pts[5]={0,1,3,5,8}; score_+=pts[cleared]; lines_+=cleared; spawn(); }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; memset(board_,0,sizeof(board_)); acc_=0; over_=false; score_=0; lines_=0; next_=rng_.next()%7; spawn(); }
  void input(const Input& in) override { if(over_||!in.dirSet) return;
    if(in.dir==LEFT && fits(px_-1,py_,rot_)) px_--; else if(in.dir==RIGHT && fits(px_+1,py_,rot_)) px_++;
    else if(in.dir==UP){ uint8_t r=(rot_+1)&3; if(fits(px_,py_,r)) rot_=r; else if(fits(px_-1,py_,r)){ px_--; rot_=r; } else if(fits(px_+1,py_,r)){ px_++; rot_=r; } }
    else if(in.dir==DOWN){ if(fits(px_,py_+1,rot_)) py_++; else lock(); } }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt; while(acc_>=period()&&!over_){ acc_-=period(); if(fits(px_,py_+1,rot_)) py_++; else lock(); } }
  void render(Frame& f) const override { f.clear();
    static const Px col[7]={{0,230,230},{240,240,0},{170,0,240},{0,220,0},{230,0,0},{0,0,240},{240,150,0}};
    for(int y=0;y<GH;y++){ f.set(BX-1,y,{60,60,60}); f.set(BX+BW,y,{60,60,60}); }
    for(int y=0;y<BH;y++)for(int x=0;x<BW;x++) if(board_[y][x]) f.set(BX+x,y,col[board_[y][x]-1]);
    if(!over_) for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(type_,rot_,x,y)) f.set(BX+px_+x,py_+y,col[type_]);
    for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(next_,0,x,y)) f.set(25+x,1+y,col[next_]);
    for(int i=0;i<score_/2&&i<14;i++) f.set(2,GH-1-i,{255,255,255}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
  uint16_t lines() const { return lines_; }
  uint16_t extra() const override { return lines_; }
  void forceFill(int rows){ for(int y=BH-rows;y<BH;y++)for(int x=0;x<BW;x++) board_[y][x]=1; }
};
const uint16_t Tetris::SH[7][4]={
 {0x0F00,0x2222,0x00F0,0x4444},{0x6600,0x6600,0x6600,0x6600},{0x4E00,0x4640,0x0E40,0x4C40},
 {0x6C00,0x4620,0x06C0,0x8C40},{0xC600,0x2640,0x0C60,0x4C80},{0x8E00,0x6440,0x0E20,0x44C0},{0x2E00,0x4460,0x0E80,0xC440}};

class Flappy : public Game {
  float y_,vy_; float px_[3]; uint8_t gap_[3]; uint16_t score_; bool over_; bool started_; Rng rng_; uint32_t acc_;
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; y_=7; vy_=0; started_=false; over_=false; score_=0; acc_=0; for(int i=0;i<3;i++){ px_[i]=34+i*13; gap_[i]=3+rng_.next()%7; } }
  void input(const Input& in) override { if(over_) return; if(in.dirSet){ started_=true; vy_=-0.62f; } }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt; while(acc_>=33){ acc_-=33; if(!started_){ y_=7+sinf(0.0f); continue; }
      vy_+=0.075f; if(vy_>0.9f)vy_=0.9f; y_+=vy_; if(y_<0){ y_=0; vy_=0; } if(y_>GH-1){ over_=true; return; }
      for(int i=0;i<3;i++){ float old=px_[i]; px_[i]-=0.42f; if(old>=6 && px_[i]<6) score_++; if(px_[i]<-2){ px_[i]+=39; gap_[i]=2+rng_.next()%8; }
        int ix=(int)px_[i]; if(6>=ix && 6<=ix+1){ int by=(int)(y_+0.5f); if(by<gap_[i]||by>=gap_[i]+5){ over_=true; return; } } } } }
  void render(Frame& f) const override { f.clear();
    for(int i=0;i<3;i++){ int ix=(int)px_[i]; for(int y=0;y<GH;y++){ if(y>=gap_[i]&&y<gap_[i]+5) continue; f.set(ix,y,{0,200,60}); f.set(ix+1,y,{0,160,50}); } }
    f.set(6,(int)(y_+0.5f),{255,220,0}); f.set(5,(int)(y_+0.5f),{200,120,0}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
};
// ---- 2 player games (versus / co-op). P1 uses dir/p1, P2 uses dir2/p2. ----
static const uint16_t TSH2[7][4]={
 {0x0F00,0x2222,0x00F0,0x4444},{0x6600,0x6600,0x6600,0x6600},{0x4E00,0x4640,0x0E40,0x4C40},
 {0x6C00,0x4620,0x06C0,0x8C40},{0xC600,0x2640,0x0C60,0x4C80},{0x8E00,0x6440,0x0E20,0x44C0},{0x2E00,0x4460,0x0E80,0xC440}};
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
  uint32_t period() const { uint32_t d=(sc_[0]+sc_[1])*4u; return d>60?80:140-d; }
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
  void spawn(TB& k){ k.t=k.nx; k.nx=rng_.next()%7; k.r=0; k.px=3; k.py=-1; if(!fits(k,k.px,k.py,k.r)) k.dead=true; }
  uint32_t period(const TB& k) const { uint32_t d=k.lines*35u; return d>400?250:650-d; }
  void lockp(int pi){ TB& k=p_[pi]; TB& o=p_[1-pi];
    for(int y=0;y<4;y++)for(int x=0;x<4;x++) if(cell(k.t,k.r,x,y)){ int bx=k.px+x,by=k.py+y; if(by>=0&&by<16&&bx>=0&&bx<10) k.b[by][bx]=k.t+1; }
    int cl=0; for(int y=15;y>=0;){ bool full=true; for(int x=0;x<10;x++) if(!k.b[y][x]){full=false;break;} if(full){ for(int q=y;q>0;q--) memcpy(k.b[q],k.b[q-1],10); memset(k.b[0],0,10); cl++; } else y--; }
    k.lines+=cl; if(cl>=2) o.garb+=cl-1; else if(cl==0&&k.garb){ int n=k.garb>4?4:k.garb; k.garb=0; int hole=rng_.next()%10; for(int y=0;y<n;y++)for(int x=0;x<10;x++) if(k.b[y][x]) k.dead=true; for(int y=0;y<16-n;y++) memcpy(k.b[y],k.b[y+n],10); for(int y=16-n;y<16;y++){ for(int x=0;x<10;x++) k.b[y][x]=x==hole?0:8; } }
    if(cl>0&&k.garb){ if(cl>=2){ int a=k.garb; int c=cl-1; k.garb=a>c?a-c:0; } }
    spawn(k); }
  void key(int pi,bool set,Dir d){ if(!set) return; TB& k=p_[pi]; if(k.dead||over_) return;
    if(d==LEFT&&fits(k,k.px-1,k.py,k.r)) k.px--; else if(d==RIGHT&&fits(k,k.px+1,k.py,k.r)) k.px++;
    else if(d==UP){ uint8_t r=(k.r+1)&3; if(fits(k,k.px,k.py,r)) k.r=r; else if(fits(k,k.px-1,k.py,r)){k.px--;k.r=r;} else if(fits(k,k.px+1,k.py,r)){k.px++;k.r=r;} }
    else if(d==DOWN){ if(fits(k,k.px,k.py+1,k.r)) k.py++; else lockp(pi); } }
  void chk(){ if(p_[0].dead||p_[1].dead){ over_=true; win_=p_[0].dead&&p_[1].dead?(p_[0].lines>p_[1].lines?1:(p_[1].lines>p_[0].lines?2:0)):(p_[0].dead?2:1); } }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; over_=false; win_=0; for(int i=0;i<2;i++){ memset(p_[i].b,0,sizeof(p_[i].b)); p_[i].dead=false; p_[i].lines=0; p_[i].garb=0; p_[i].acc=0; p_[i].nx=rng_.next()%7; spawn(p_[i]); } }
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

class Breakout2 : public Game {
  static constexpr int FP=16, PW=5, BROWS=4, BCOLS=16;
  uint8_t br_[BROWS][BCOLS]; int8_t px_[2]; int16_t bx_,by_,vx_,vy_; uint8_t lives_; uint16_t sc_[2]; uint32_t acc_; bool over_; Rng rng_; int8_t in_[2]; bool held_; uint8_t left_; uint8_t last_; uint8_t win_;
  void serve(){ bx_=(GW/2)*FP; by_=(GH-3)*FP; vx_=(rng_.next()&1)?7:-7; vy_=-9; held_=true; }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; for(int r=0;r<BROWS;r++)for(int c=0;c<BCOLS;c++)br_[r][c]=1; left_=BROWS*BCOLS; px_[0]=4; px_[1]=GW-PW-4; lives_=3; sc_[0]=sc_[1]=0; acc_=0; over_=false; in_[0]=in_[1]=0; last_=0; win_=0; serve(); }
  void input(const Input& in) override { in_[0]=in.p1; in_[1]=in.p2; if(in.p1||in.p2||in.start) held_=false; }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16){ acc_-=16;
      for(int p=0;p<2;p++){ px_[p]+=in_[p]>0?1:(in_[p]<0?-1:0); if(px_[p]<0)px_[p]=0; if(px_[p]>GW-PW)px_[p]=GW-PW; }
      if(held_) continue;
      bx_+=vx_; by_+=vy_;
      if(bx_<0){ bx_=-bx_; vx_=-vx_; } if(bx_>=(GW-1)*FP){ bx_=2*(GW-1)*FP-bx_; vx_=-vx_; }
      if(by_<0){ by_=-by_; vy_=-vy_; }
      int ix=bx_/FP, iy=by_/FP;
      if(iy>=1&&iy<=BROWS&&br_[iy-1][ix/2]){ br_[iy-1][ix/2]=0; left_--; if(last_) sc_[last_-1]++; vy_=-vy_; by_+=vy_; if(!left_){ over_=true; win_=sc_[0]>sc_[1]?1:(sc_[1]>sc_[0]?2:0); return; } }
      if(vy_>0&&iy>=GH-2){ for(int p=0;p<2;p++) if(ix>=px_[p]-1&&ix<px_[p]+PW+1){ vy_=-(vy_<0?-vy_:vy_); vx_+=(ix-(px_[p]+PW/2)); if(vx_>12)vx_=12; if(vx_<-12)vx_=-12; if(vx_==0)vx_=3; by_=(GH-3)*FP; last_=p+1; break; } }
      if(iy>=GH){ if(lives_>1){ lives_--; serve(); } else { lives_=0; over_=true; win_=sc_[0]>sc_[1]?1:(sc_[1]>sc_[0]?2:0); } } } }
  void render(Frame& f) const override { f.clear();
    for(int r=0;r<BROWS;r++)for(int c=0;c<BCOLS;c++) if(br_[r][c]){ Px col= r==0?Px{255,60,60}:(r==1?Px{255,150,30}:(r==2?Px{240,220,40}:Px{60,200,90})); f.set(c*2,r+1,col); f.set(c*2+1,r+1,col); }
    for(int i=0;i<PW;i++){ f.set(px_[0]+i,GH-1,{0,160,255}); f.set(px_[1]+i,GH-1,{255,120,0}); }
    f.set(bx_/FP,by_/FP,{255,255,255});
    for(int i=0;i<lives_;i++) f.set(GW-1-i*2,0,{255,40,40}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return sc_[0]; }
  uint16_t score2() const override { return sc_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
  int8_t paddle(uint8_t s) const override { return px_[s&1]+PW/2; }
  uint8_t livesLeft() const override { return lives_; }
};

class Flappy2 : public Game {
  float y_[2],vy_[2]; float pxp_[3]; uint8_t gap_[3]; uint16_t sc_[2]; bool dead_[2]; bool over_; bool st_[2]; Rng rng_; uint32_t acc_; uint8_t win_;
  static constexpr int BX0=5,BX1=9;
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; for(int p=0;p<2;p++){ y_[p]=7; vy_[p]=0; dead_[p]=false; sc_[p]=0; st_[p]=false; } over_=false; acc_=0; win_=0; for(int i=0;i<3;i++){ pxp_[i]=34+i*13; gap_[i]=2+rng_.next()%8; } }
  void input(const Input& in) override { if(over_) return; if(in.dirSet&&!dead_[0]){ st_[0]=true; vy_[0]=-0.62f; } if(in.dir2Set&&!dead_[1]){ st_[1]=true; vy_[1]=-0.62f; } }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt; while(acc_>=33){ acc_-=33; if(!st_[0]&&!st_[1]) continue;
      for(int p=0;p<2;p++){ if(dead_[p]) continue; if(!st_[p]){ continue; } vy_[p]+=0.075f; if(vy_[p]>0.9f)vy_[p]=0.9f; y_[p]+=vy_[p]; if(y_[p]<0){y_[p]=0;vy_[p]=0;} if(y_[p]>GH-1) dead_[p]=true; }
      for(int i=0;i<3;i++){ float old=pxp_[i]; pxp_[i]-=0.42f;
        for(int p=0;p<2;p++){ int bx=p==0?BX0:BX1; if(!dead_[p]&&old>=bx&&pxp_[i]<bx) sc_[p]++; }
        if(pxp_[i]<-2){ pxp_[i]+=39; gap_[i]=2+rng_.next()%8; }
        int ix=(int)pxp_[i]; for(int p=0;p<2;p++){ int bx=p==0?BX0:BX1; if(!dead_[p]&&bx>=ix&&bx<=ix+1){ int by=(int)(y_[p]+0.5f); if(by<gap_[i]||by>=gap_[i]+5) dead_[p]=true; } } }
      if(dead_[0]||dead_[1]){ over_=true; if(dead_[0]&&dead_[1]) win_=sc_[0]>sc_[1]?1:(sc_[1]>sc_[0]?2:0); else win_=dead_[0]?2:1; } } }
  void render(Frame& f) const override { f.clear();
    for(int i=0;i<3;i++){ int ix=(int)pxp_[i]; for(int y=0;y<GH;y++){ if(y>=gap_[i]&&y<gap_[i]+5) continue; f.set(ix,y,{0,200,60}); f.set(ix+1,y,{0,160,50}); } }
    f.set(BX0,(int)(y_[0]+0.5f),{0,170,255}); f.set(BX0-1,(int)(y_[0]+0.5f),{0,90,160});
    f.set(BX1,(int)(y_[1]+0.5f),{255,150,0}); f.set(BX1-1,(int)(y_[1]+0.5f),{170,80,0}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return sc_[0]; }
  uint16_t score2() const override { return sc_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
};
} // namespace hbnf

