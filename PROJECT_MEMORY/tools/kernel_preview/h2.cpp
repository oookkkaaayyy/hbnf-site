#include <stdint.h>
#include <stddef.h>
#include <string.h>
#include <math.h>
#include <float.h>
#include <stdio.h>
#include <stdlib.h>
#include <algorithm>
#include <cstdint>
typedef uint8_t byte;
using std::min; using std::max;
static uint32_t g_ms=0; static uint32_t millis(){return g_ms;} static uint32_t micros(){return g_ms*1000;}
#define PI 3.14159265358979f
#define TWO_PI 6.28318530717959f
struct SerialT{template<class T>void print(T){} template<class T,class U>void print(T,U){} template<class T>void println(T){} void println(){}}; static SerialT Serial;
struct CHSV{uint8_t h,s,v;CHSV(uint8_t a,uint8_t b,uint8_t c):h(a),s(b),v(c){}};
struct CRGB{uint8_t red,green,blue;CRGB(){red=green=blue=0;} CRGB(CHSV c){float H=c.h/255.0f*6.0f;int i=(int)H;float f=H-i;float v=c.v,p=v*(1-c.s/255.0f),q=v*(1-f*c.s/255.0f),t=v*(1-(1-f)*c.s/255.0f);float r,g,b;switch(i%6){case 0:r=v;g=t;b=p;break;case 1:r=q;g=v;b=p;break;case 2:r=p;g=v;b=t;break;case 3:r=p;g=q;b=v;break;case 4:r=t;g=p;b=v;break;default:r=v;g=p;b=q;}red=r;green=g;blue=b;}};
#include "ANIMartRIX_new.h"
struct Host:public ANIMartRIX{
  uint8_t buf[16][32][3];
  void setPixelColor(int x,int y,rgb p){ if(x<0||y<0||x>=32||y>=16)return; auto c=[](float v){return (uint8_t)(v<0?0:v>255?255:v);}; buf[y][x][0]=c(p.red);buf[y][x][1]=c(p.green);buf[y][x][2]=c(p.blue);}
  void setPixelColor(int i,rgb p){ setPixelColor(i%32,i/32,p);}
};
int main(int argc,char**argv){
  int kernel=atoi(argv[1]); int frames=atoi(argv[2]);
  static Host H; H.init(32,16,false); memset(H.buf,0,sizeof H.buf);
  H.setSpeedFactor(1.0f);
  for(int f=0;f<frames;f++){
    g_ms=f*33;
    switch(kernel){
      case 0:H.Complex_Kaleido_3();break;case 1:H.Big_Caleido();break;case 2:H.Parametric_Water();break;case 3:H.RGB_Blobs5();break;case 4:H.Polar_Waves();break;case 5:H.Zoom2();break;case 6:H.Complex_Kaleido_4();break;case 7:H.Complex_Kaleido_6();break;case 8:H.Water();break;case 9:H.RGB_Blobs4();break;case 10:H.Complex_Kaleido_5();break;case 11:H.Spiralus2();break;case 12:H.Hot_Blob();break;case 13:H.Caleido3();break;case 14:H.Waves();break;case 15:H.Chasing_Spirals();break;case 16:H.Rotating_Blob();break;case 17:H.Center_Field();break;case 18:H.Distance_Experiment();break;case 19:H.Lava1();break;case 20:H.Caleido2();break;case 21:H.Yves();break;case 22:H.Scaledemo1();break;case 23:H.Zoom();break;case 24:H.Complex_Kaleido();break;case 25:H.RGB_Blobs3();break;case 26:H.SM5();break;case 28:H.Aurora_Curtains();break;case 29:H.Ripple_Interference();break;case 30:H.Ember_Drift();break;case 31:H.Orbit_Petals();break;default:H.Module_Experiment10();break;}
    if(getenv("ALL"))fwrite(H.buf,1,sizeof H.buf,stdout);
  }
  if(!getenv("ALL"))fwrite(H.buf,1,sizeof H.buf,stdout);
}
