// Runs gb::play() over the same scenario file.
#include "../gamebridge/gb_map.h"
#include <iostream>
#include <fstream>
#include <sstream>
#include <string>
int main(int argc,char**argv){std::ifstream*dummy=nullptr;(void)dummy;
 FILE* f=fopen(argv[1],"r");char line[512];gb::St st[2];gb::Snap prev[2];bool hp[2]={0,0};int lastG=-1;
 while(fgets(line,sizeof line,f)){std::istringstream is(line);double t,dt;int sl,gs,pid;gb::Status S;gb::Snap c;
  is>>t>>dt>>sl>>gs>>S.s>>S.g>>S.n>>S.l>>pid>>c.x>>c.y;for(int i=0;i<17;i++){int b;is>>b;c.b[i]=b;}
  if(S.g!=lastG){hp[0]=hp[1]=false;st[0]=gb::St();st[1]=gb::St();lastG=S.g;}
  gb::Snap p=hp[sl]?prev[sl]:c;prev[sl]=c;hp[sl]=true;gb::Out o;
  gb::play(st[sl],gs,c,p,S,pid,t,dt,o);
  for(int i=0;i<o.n;i++){if(i)putchar(',');fputs(o.cmd[i],stdout);}putchar('\n');}
}
