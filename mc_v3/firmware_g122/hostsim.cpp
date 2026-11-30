// usage: hostsim in.wav out.csv   (22050 Hz mono 16-bit)
#include <cstdio>
#include <vector>
#include "spec.h"
#include "hbnf_layers.h"
int main(int c,char**v){ FILE*f=fopen(v[1],"rb"); fseek(f,0,SEEK_END); long n=ftell(f); fseek(f,44,SEEK_SET); std::vector<int16_t> x((n-44)/2); fread(x.data(),2,x.size(),f); fclose(f);
 static hbnf::Layers L; L.reset(); FILE*o=fopen(v[2],"w");
 fprintf(o,"t,kick,snare,hat,bass,bassPitch,lead,leadOn,pitch,bed,chord,tex,energy,chordCount,leadCount,part,partCount,boundary,known,newSong,novelty\n");
 uint8_t s[64]; for(size_t i=0;i+512<=x.size();i+=512){ laySpec(&x[i],s); const hbnf::LayerOut& r=L.update(s,512.0f/22050.0f);
  fprintf(o,"%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%.3f,%u,%u,%u,%u,%d,%d,%d,%.3f\n",(i+512)/22050.0,r.kick,r.snare,r.hat,r.bass,r.bassPitch,r.lead,r.leadOn,r.pitch,r.bed,r.chord,r.tex,r.energy,r.chordCount,r.leadCount,r.part,r.partCount,r.boundary,r.knownPart,r.newSong,r.novelty);}
 fclose(o); }
