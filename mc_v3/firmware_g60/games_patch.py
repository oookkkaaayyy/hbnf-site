import re,sys
src=open('../firmware_g58/hbnf_games.h').read()
def cut(s,a,b):
    i=s.index(a); j=s.index(b,i); return i,j
# ---------- NEW CODE ----------
PONG=r'''// Pong (Atari 1972, E-board circuit per pong-story.com and VC&G): first to 11; 8 paddle segments set the vertical speed (fixed, 7..13 centred on 10
// in the circuit, scaled here); horizontal speed steps up with consecutive hits (about 2x by 12+) and resets on a point; top and bottom bounce, no side
// walls; paddles cannot reach the top or bottom row (circuit gap); 1.5 s serve delay, served toward the player who missed at the vertical speed it left with.
// Matrix scale: ball crosses the 30 free columns in about 2.2 s at the start; paddle 3 of 16 rows (original ~6%, not representable); full paddle travel 0.8 s.
class Pong : public Game {
  static constexpr int PH=3; static constexpr float PADSPD=17.0f;
  float y1_,y2_; float bx_,by_,vy_; int8_t dir_; uint8_t s1_,s2_,hits_; uint32_t acc_; int32_t wait_; bool over_; Rng rng_; int8_t in1_,in2_; bool h2_=false; float aiErr_;
  float speedMul() const { return hits_>=12?2.0f:(hits_>=8?1.6f:(hits_>=4?1.3f:1.0f)); }
  void serve(int dir){ bx_=GW/2.0f; by_=GH/2.0f; dir_=(int8_t)dir; if(vy_<1.0f&&vy_>-1.0f) vy_=(rng_.next()&1)?2.0f:-2.0f; hits_=0; wait_=1500; }
  static float seg(float rel){ static const float T[8]={-9.0f,-6.0f,-3.5f,-1.0f,1.0f,3.5f,6.0f,9.0f}; int i=(int)(rel*8.0f); if(i<0)i=0; if(i>7)i=7; return T[i]; }
  static float clampY(float y){ const float lo=1.0f, hi=(float)(GH-PH-1); return y<lo?lo:(y>hi?hi:y); }
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; y1_=y2_=(GH-PH)/2.0f; s1_=s2_=0; acc_=0; over_=false; in1_=in2_=0; vy_=0; aiErr_=0; serve((rng_.next()&1)?1:-1); }
  void input(const Input& in) override { in1_=in.p1; in2_=in.p2; h2_=in.p2human; }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt;
    while(acc_>=16){ acc_-=16; const float d=0.016f;
      y1_=clampY(y1_+in1_*PADSPD*d);
      if(h2_||in2_!=0) y2_=clampY(y2_+in2_*PADSPD*d);
      else { const float tgt=(dir_>0?by_:(GH/2.0f))-PH/2.0f+0.5f+aiErr_; const float diff=tgt-y2_; const float sp=PADSPD*0.75f*d; y2_=clampY(y2_+(diff>0.6f?sp:(diff<-0.6f?-sp:0.0f))); }
      if(wait_>0){ wait_-=16; continue; }
      bx_+=dir_*13.5f*speedMul()*d; by_+=vy_*d;
      if(by_<0){ by_=-by_; vy_=-vy_; } if(by_>GH-0.01f){ by_=2*(GH-0.01f)-by_; vy_=-vy_; }
      if(dir_<0 && bx_<1.0f){
        if(by_>=y1_-0.5f && by_<y1_+PH+0.5f){ vy_=seg((by_-y1_)/PH); dir_=1; hits_++; bx_=1.0f; aiErr_=((int)(rng_.next()%5)-2)*0.45f; }
        else if(bx_<0){ s2_++; if(s2_>=11)over_=true; else serve(-1); } }
      else if(dir_>0 && bx_>=GW-1.0f){
        if(by_>=y2_-0.5f && by_<y2_+PH+0.5f){ vy_=seg((by_-y2_)/PH); dir_=-1; hits_++; bx_=GW-1.0f-0.001f; aiErr_=((int)(rng_.next()%5)-2)*0.45f; }
        else if(bx_>=GW){ s1_++; if(s1_>=11)over_=true; else serve(1); } } } }
  void render(Frame& f) const override { f.clear();
    const int a=(int)(y1_+0.5f), b=(int)(y2_+0.5f);
    for(int i=0;i<PH;i++){ f.set(0,a+i,{0,160,255}); f.set(GW-1,b+i,{255,120,0}); }
    if(wait_<=0 || ((wait_/150)&1)) f.set((int)bx_,(int)by_,{255,255,255}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return s1_; }
  uint16_t score2() const override { return s2_; }
  uint8_t winner() const override { return !over_?0:(s1_>s2_?1:2); }
  int8_t paddle(uint8_t s) const override { return (int8_t)((s?y2_:y1_)+PH/2); }
};

'''
BREAK=r'''// Breakout (Atari 1976, manual at archive.org ArcadeGameManualBreakout): 8 rows x 14 bricks, rows paired yellow 1, green 3, orange 5, red 7 points (448 per wall),
// two walls per game, 3 balls, four ball speeds (slowest at serve; faster after the 4th and 12th brick hit and on first contact with orange/red; reset at each serve),
// paddle halves after the ball first touches the top wall (rest of that ball), four rebound directions by paddle zone.
// Matrix scale: bricks are 2 columns wide (14 x 2 = 28 of 32 columns); slowest ball path speed 11 cells/s (about 1.7 s to cross the 16 rows at the steep angles); paddle 4 columns (2 after the top hit).
template<int NP> class BreakoutT : public Game {
  static constexpr int BROWS=8, BCOLS=14, BX0=2; static constexpr float PADSPD=30.0f;
  uint8_t br_[BROWS][BCOLS]; float px_[2]; float bx_,by_,vx_,vy_; uint8_t lives_,wall_,lvl_,win_,last_; uint16_t hitsN_; bool shrunk_,held_,over_; uint16_t sc_[2]; uint32_t acc_; Rng rng_; int8_t in_[2]; uint8_t left_; uint8_t broken_;
  int pw() const { return shrunk_?2:4; }
  static float spd(uint8_t l){ static const float V[4]={11.0f,14.0f,18.0f,23.0f}; return V[l>3?3:l]; }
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
    for(int p=0;p<NP;p++) for(int i=0;i<pw();i++) f.set((int)(px_[p]+0.5f)+i,GH-1,p==0?Px{0,160,255}:Px{255,120,0});
    f.set((int)bx_,(int)by_,{255,255,255});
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

'''
TET=r'''// Tetris, NES (Nintendo 1989; tetris.wiki/Tetris_(NES,_Nintendo)): NES gravity table in frames per row at 60 fps, level = lines / 10, 40/100/300/1200 x (level+1),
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
    else if(in.dir==DOWN){ if(fits(px_,py_+1,rot_)){ py_++; addScore(1); } else lock(); } }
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

'''
FLAP=r'''// Flappy Bird. Constants are the widely used clone values (PyGame Learning Environment / FlapPyBird; the original's own constants are not published), rescaled by screen
// fraction: gravity 1.76 screen-heights/s^2, flap 0.53 H/s, terminal 0.59 H/s, scroll 0.417 W/s, pipe spacing 0.5 W, gap 0.195 H (4 of 16 rows here, bird is 1 row).
class Flappy : public Game {
  float y_,vy_; float px_[3]; uint8_t gap_[3]; uint16_t score_; bool over_; bool started_; Rng rng_; uint32_t acc_;
  static constexpr float G=28.0f, FLAP=-8.6f, TERM=9.4f, SCROLL=13.3f; static constexpr int GAP=4;
 public:
  void reset(uint32_t seed) override { rng_.s=seed?seed:1; y_=7; vy_=0; started_=false; over_=false; score_=0; acc_=0; for(int i=0;i<3;i++){ px_[i]=34.0f+i*16.0f; gap_[i]=(uint8_t)(1+rng_.next()%6); } }
  void input(const Input& in) override { if(over_) return; if(in.dirSet){ started_=true; vy_=FLAP; } }
  void step(uint32_t dt) override { if(over_) return; acc_+=dt; while(acc_>=16){ acc_-=16; const float d=0.016f; if(!started_) continue;
      vy_+=G*d; if(vy_>TERM)vy_=TERM; y_+=vy_*d; if(y_<0){ y_=0; vy_=0; } if(y_>GH-1){ over_=true; return; }
      for(int i=0;i<3;i++){ float old=px_[i]; px_[i]-=SCROLL*d; if(old>=6 && px_[i]<6) score_++; if(px_[i]<-2){ px_[i]+=48; gap_[i]=(uint8_t)(1+rng_.next()%6); }
        int ix=(int)px_[i]; if(6>=ix && 6<=ix+1){ int by=(int)(y_+0.5f); if(by<gap_[i]||by>=gap_[i]+GAP){ over_=true; return; } } } } }
  void render(Frame& f) const override { f.clear();
    for(int i=0;i<3;i++){ int ix=(int)px_[i]; for(int y=0;y<GH;y++){ if(y>=gap_[i]&&y<gap_[i]+GAP) continue; f.set(ix,y,{0,200,60}); f.set(ix+1,y,{0,160,50}); } }
    f.set(6,(int)(y_+0.5f),{255,220,0}); f.set(5,(int)(y_+0.5f),{200,120,0}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return score_; }
};
'''
FLAP2=r'''class Flappy2 : public Game {
  float y_[2],vy_[2]; float pxp_[3]; uint8_t gap_[3]; uint16_t sc_[2]; bool dead_[2]; bool over_; bool st_[2]; Rng rng_; uint32_t acc_; uint8_t win_;
  static constexpr int BX0=5,BX1=9; static constexpr float G=28.0f, FLAP=-8.6f, TERM=9.4f, SCROLL=13.3f; static constexpr int GAP=4;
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
    for(int i=0;i<3;i++){ int ix=(int)pxp_[i]; for(int y=0;y<GH;y++){ if(y>=gap_[i]&&y<gap_[i]+GAP) continue; f.set(ix,y,{0,200,60}); f.set(ix+1,y,{0,160,50}); } }
    f.set(BX0,(int)(y_[0]+0.5f),{0,170,255}); f.set(BX0-1,(int)(y_[0]+0.5f),{0,90,160});
    f.set(BX1,(int)(y_[1]+0.5f),{255,150,0}); f.set(BX1-1,(int)(y_[1]+0.5f),{170,80,0}); }
  bool over() const override { return over_; }
  uint16_t score() const override { return sc_[0]; }
  uint16_t score2() const override { return sc_[1]; }
  uint8_t winner() const override { return over_?win_:0; }
};
} // namespace hbnf
'''
s=src
# Pong
i,j=cut(s,'class Pong : public Game {','class Breakout : public Game {'); s=s[:i]+PONG+s[j:]
# Breakout (also delete Breakout2 later)
i,j=cut(s,'class Breakout : public Game {','class Tetris : public Game {'); s=s[:i]+BREAK+s[j:]
# Tetris (needs Tetris::SH definition removed too)
i,j=cut(s,'class Tetris : public Game {','class Flappy : public Game {'); s=s[:i]+TET+s[j:]
# Flappy
i,j=cut(s,'class Flappy : public Game {','// ---- 2 player games'); s=s[:i]+FLAP+s[j:]
# Breakout2 removal and Flappy2 replace
i,j=cut(s,'class Breakout2 : public Game {','class Flappy2 : public Game {'); s=s[:i]+s[j:]
i=s.index('class Flappy2 : public Game {'); s=s[:i]+FLAP2
# Snake constant speed (Nokia levels do not accelerate within a game)
s=s.replace('uint32_t period() const { uint32_t p=180; uint32_t dec=score_*6u; return dec>110?70:p-dec; }','uint32_t period() const { return 150; }')
s=s.replace('uint32_t period() const { uint32_t d=(sc_[0]+sc_[1])*4u; return d>60?80:140-d; }','uint32_t period() const { return 150; }')
# Tetris2: NRS tables, NES gravity, no kicks, roll
a=s.index('static const uint16_t TSH2[7][4]={'); b=s.index('static const uint16_t DIG3'); s=s[:a]+'#define TSH2 NRS_SH\n'+s[b:]
s=s.replace('uint32_t period(const TB& k) const { uint32_t d=k.lines*35u; return d>400?250:650-d; }','uint32_t period(const TB& k) const { return nesPeriodMs(k.lines); }')
s=s.replace('void spawn(TB& k){ k.t=k.nx; k.nx=rng_.next()%7; k.r=0; k.px=3; k.py=-1;','uint8_t prev2_=7;\n  void spawn(TB& k){ k.t=k.nx; k.nx=nesRoll(rng_,prev2_); k.r=0; k.px=3; k.py=(int8_t)(-nrsTop(k.t,0));')
s=s.replace('else if(d==UP){ uint8_t r=(k.r+1)&3; if(fits(k,k.px,k.py,r)) k.r=r; else if(fits(k,k.px-1,k.py,r)){k.px--;k.r=r;} else if(fits(k,k.px+1,k.py,r)){k.px++;k.r=r;} }','else if(d==UP){ uint8_t r=(uint8_t)((k.r+1)%NRS_N[k.t]); if(fits(k,k.px,k.py,r)) k.r=r; }')
s=s.replace('p_[i].nx=rng_.next()%7; spawn(p_[i]);','p_[i].nx=nesRoll(rng_,prev2_); spawn(p_[i]);')
open('../firmware_g60/hbnf_games.h','w').write(s); print('ok',len(s))
