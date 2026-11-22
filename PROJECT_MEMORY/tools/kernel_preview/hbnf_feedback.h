// HBNF feedback-warp field (Milkdrop-style): each frame = previous frame, warped + faded, plus new music-driven emitters.
// Pure float C++, 32x16, ~6 KB state. Usable on host (preview) and ESP32 firmware.
#pragma once
#include <math.h>
#include <stdint.h>
#include <string.h>
namespace hbnf {
struct FbIn { float bass,mid,treb;        // 0..1 pulses (fast, transient)
              float bassB,midB,trebB;      // 0..1 bodies (smoothed)
              float energy,bright,change;  // 0..1: loudness, spectral centroid, spectral flux
              float beatPhase;             // 0..1
              float dt; };
struct FbStyle { float decay=0.93f, zoom=0.025f, spin=0.03f, swirl=0.5f, warp=0.8f, hueDrift=0.010f, emit=1.0f; int mode=0; };
class FeedbackField {
 public:
  FeedbackField(){ reset(); }
  void reset(){ memset(a_,0,sizeof a_); memset(b_,0,sizeof b_); t_=0; hue_=0; }
  static float hash(int x,int y,int s){ unsigned h=(unsigned)(x*374761393+y*668265263+s*2246822519u); h=(h^(h>>13))*1274126177u; return ((h^(h>>16))&1023)/1023.0f; }
  static float vnoise(float x,float y,int s){ int xi=(int)floorf(x),yi=(int)floorf(y); float fx=x-xi,fy=y-yi; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy);
    float a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s); return (a+(b-a)*fx)+((c+(d-c)*fx)-(a+(b-a)*fx))*fy; }
  static void hsv(float h,float s,float v,float*o){ h-=floorf(h); float r=fabsf(h*6-3)-1,g=2-fabsf(h*6-2),b=2-fabsf(h*6-4); r=r<0?0:(r>1?1:r); g=g<0?0:(g>1?1:g); b=b<0?0:(b>1?1:b);
    o[0]=v*(1+s*(r-1)); o[1]=v*(1+s*(g-1)); o[2]=v*(1+s*(b-1)); }
  void step(const FbIn& in,const FbStyle& S){
    const float dt=in.dt>0.1f?0.1f:in.dt; t_+=dt; hue_+=dt*(S.hueDrift+0.04f*in.bright+0.05f*in.change);
    // motion parameters: base drift + audio kicks (the "push" a beat gives the whole field)
    const float zoom=S.zoom+0.07f*in.bass+0.02f*in.bassB;
    const float spin=(S.spin+0.10f*in.mid)*sinf(t_*0.23f+1.0f)+0.05f*in.change;
    const float swirl=S.swirl*(0.5f+in.midB+0.8f*in.change)*sinf(t_*0.17f);
    const float warp=S.warp*(0.4f+in.trebB+0.6f*in.energy);
    const float cs=cosf(spin),sn=sinf(spin);
    for(int y=0;y<16;y++)for(int x=0;x<32;x++){
      float dx=x-15.5f,dy=(y-7.5f)*1.0f; float r=sqrtf(dx*dx+dy*dy);
      float sa=swirl*0.12f*(1.0f-r/20.0f); float c2=cosf(sa),s2=sinf(sa);
      float rx=dx*cs-dy*sn, ry=dx*sn+dy*cs; float qx=rx*c2-ry*s2, qy=rx*s2+ry*c2;
      float zf=1.0f-zoom; qx*=zf; qy*=zf;
      qx+=warp*(vnoise(x*0.21f+t_*0.35f,y*0.27f,1)-0.5f)*1.5f; qy+=warp*(vnoise(x*0.23f,y*0.19f+t_*0.31f,2)-0.5f)*1.5f;
      float sx=qx+15.5f,sy=qy+7.5f; const bool oob=(sx<0||sx>31||sy<0||sy>15); if(sx<0)sx=0; if(sx>31)sx=31; if(sy<0)sy=0; if(sy>15)sy=15;
      int x0=(int)sx,y0=(int)sy,x1=x0<31?x0+1:x0,y1=y0<15?y0+1:y0; float fx=sx-x0,fy=sy-y0;
      for(int c=0;c<3;c++){ float v=(a_[y0][x0][c]*(1-fx)+a_[y0][x1][c]*fx)*(1-fy)+(a_[y1][x0][c]*(1-fx)+a_[y1][x1][c]*fx)*fy; { float k=oob?0.0f:v*S.decay-1.1f; b_[y][x][c]=k<0?0:k; } } }
    // slight hue cycling of the carried image keeps colors evolving (rotate about gray axis)
    const float ha=S.hueDrift*6.2832f*dt*2.5f, ch=cosf(ha), sh=sinf(ha);
    for(int y=0;y<16;y++)for(int x=0;x<32;x++){ float*p=b_[y][x]; float r=p[0],g=p[1],b=p[2];
      p[0]=(.299f+.701f*ch+.168f*sh)*r+(.587f-.587f*ch+.330f*sh)*g+(.114f-.114f*ch-.497f*sh)*b;
      p[1]=(.299f-.299f*ch-.328f*sh)*r+(.587f+.413f*ch+.035f*sh)*g+(.114f-.114f*ch+.292f*sh)*b;
      p[2]=(.299f-.300f*ch+1.250f*sh)*r+(.587f-.588f*ch-1.050f*sh)*g+(.114f+.886f*ch-.203f*sh)*b; }
    // ---- emitters: what the music adds each frame ----
    float col[3];
    // bass: expanding ring from centre on each kick
    if(in.bass>0.05f){ const float R=2.0f+6.0f*in.bass; for(int y=0;y<16;y++)for(int x=0;x<32;x++){ float dx=x-15.5f,dy=(y-7.5f)*1.25f; float d=fabsf(sqrtf(dx*dx+dy*dy)-R); if(d<1.1f){ float ang=atan2f(dy,dx)*0.15915f; hsv(hue_+ang*0.8f+0.1f*sinf(t_),1.0f,1.0f,col); float w=(1.0f-d/1.1f)*in.bass*S.emit*190.0f; for(int c=0;c<3;c++) add(x,y,c,col[c]*w); } } }
    // mids: two orbiting comets whose radius follows spectral brightness
    { hsv(hue_+0.5f,1.0f,1.0f,col); for(int k=0;k<3;k++){ hsv(hue_+0.5f+k*0.21f+0.3f*in.bright,1.0f,1.0f,col); float ang=t_*(0.9f+0.5f*in.midB)+k*2.0944f+in.beatPhase*6.2832f*0.5f; float rad=3.0f+10.0f*in.bright+2.0f*k; float px=15.5f+rad*cosf(ang),py=7.5f+0.55f*rad*sinf(ang);
        for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ float w=(0.35f+0.65f*in.mid+0.35f*in.midB)*S.emit*(x==0&&y==0?140.0f:50.0f); int ix=(int)(px+0.5f)+x,iy=(int)(py+0.5f)+y; for(int c=0;c<3;c++) add(ix,iy,c,col[c]*w); } } }
    // treble: sparkle seeds (hash-random positions), count follows treble
    { hsv(hue_+0.17f,0.55f,1.0f,col); int n=(int)(in.treb*6.0f+in.trebB*2.0f); for(int k=0;k<n;k++){ int sx=(int)(hash(k,(int)(t_*60),5)*32),sy=(int)(hash(k,(int)(t_*60),6)*16); for(int c=0;c<3;c++) add(sx,sy,c,col[c]*S.emit*200.0f); } }
    // energy floor: a very low glow so silence-to-music never starts from black abruptly
    memcpy(a_,b_,sizeof a_);
  }
  void out(uint8_t* rgb /*32*16*3*/) const { for(int y=0;y<16;y++)for(int x=0;x<32;x++)for(int c=0;c<3;c++){ float v=a_[y][x][c]; rgb[(y*32+x)*3+c]=(uint8_t)(v<0?0:(v>255?255:v)); } }
 private:
  void add(int x,int y,int c,float v){ if(x<0||x>31||y<0||y>15)return; float&p=b_[y][x][c]; p+=v; if(p>255)p=255; }
  float a_[16][32][3],b_[16][32][3]; float t_,hue_;
};
}
