#include <cstdio>
#include <cstdlib>
#include HDR
int main(){ static hbnf::LayerStage S; hbnf::LayerOut L{}; uint8_t rgb[1536],sc[1536]; srand(7);
 for(int f=0;f<600;f++){ for(int i=0;i<1536;i++)rgb[i]=rand()&255; auto r=[]{return (rand()%1000)/1000.f;};
  if(f%20==0){L.kick=r();L.snare=r();L.hat=r();L.bass=r();L.lead=r();L.pitch=r();L.bassPitch=r();L.bed=r();L.inten=r();L.tex=r();L.build=r();L.mood=r();L.chordCount=f/60;}
  hbnf::LayerLook k{1.0f,1,1,1,1}; S.apply(rgb,L,k,0.033f,sc,f); fwrite(rgb,1,1536,stdout);} }
