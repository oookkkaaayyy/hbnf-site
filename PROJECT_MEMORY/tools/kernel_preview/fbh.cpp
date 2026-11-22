#include "hbnf_feedback.h"
#include <stdio.h>
#include <stdlib.h>
using namespace hbnf;
// synthetic track: bpm kicks, melodic mid, hats; "section" arg varies the style of music
int main(int argc,char**argv){ int frames=atoi(argv[1]); float bpm=argc>2?atof(argv[2]):124; int sect=argc>3?atoi(argv[3]):0;
  FeedbackField F; FbStyle S; if(sect==1){S.decay=0.90f;S.zoom=0.04f;} if(sect==2){S.decay=0.95f;S.spin=0.05f;S.warp=1.2f;}
  float dt=0.033f; static uint8_t buf[32*16*3];
  for(int f=0;f<frames;f++){ float t=f*dt; float ph=fmodf(t*bpm/60.0f,1.0f);
    FbIn in{}; in.dt=dt; in.beatPhase=ph; float kick=expf(-ph*7.0f); if(sect==2)kick*=0.4f; in.bass=kick; in.bassB=0.4f+0.3f*kick;
    in.mid=0.5f+0.5f*sinf(t*2.3f)*(ph>0.5f?1:0.4f); in.midB=0.5f+0.4f*sinf(t*0.7f); in.treb=(fmodf(t*bpm/30.0f,1.0f)<0.15f)?0.8f:0.1f; in.trebB=0.3f+0.2f*sinf(t*1.3f);
    in.energy=0.6f+0.3f*sinf(t*0.4f); in.bright=0.5f+0.4f*sinf(t*0.31f); in.change=0.3f+0.3f*sinf(t*0.9f+1);
    F.step(in,S); F.out(buf); fwrite(buf,1,sizeof buf,stdout); } }
