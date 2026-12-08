#include "../gamebridge/gb_menu.h"
#include <cassert>
#include <cstdio>
using namespace gb;
int main(){
 Menu m; Snap s[2]; bool c[2]={true,true};
 assert(!m.claim(0,0)); assert(m.claim(11,10)); assert(!m.claim(12,20));
 m.frame(true,c,s,20);
 s[0].x=1; m.frame(true,c,s,30); assert(m.count==1&&m.at(0).key=='r');
 m.frame(true,c,s,40); assert(m.count==1);
 s[1].b[0]=true; m.frame(true,c,s,50); assert(m.count==2&&m.at(1).key=='a');
 s[0].b[0]=true; m.frame(true,c,s,60); assert(m.count==3&&m.at(2).key=='a');
 s[0].b[16]=true; m.frame(true,c,s,70); assert(m.count==4&&m.at(3).key=='h');
 // Gameplay, held buttons across transitions and a newly assigned seat never emit.
 m.frame(false,c,s,80); s[0].x=-1; m.frame(false,c,s,90); assert(m.count==4);
 m.frame(true,c,s,100); assert(m.count==4);
 c[0]=false; m.frame(true,c,s,110); assert(m.count==4);
 // An expired lease cannot emit; a new owner gets no earlier commands.
 s[1].x=1; m.frame(true,c,s,2300); assert(m.count==4);
 assert(m.claim(12,2301)); assert(m.count==0); assert(!m.claim(11,2302));
 m.frame(true,c,s,2303); s[1].x=0; m.frame(true,c,s,2304);
 for(int i=0;i<12;i++){s[1].x=i%2?1:-1;m.frame(true,c,s,2310+i);}
 assert(m.count==Menu::N&&m.at(0).seq==9&&m.at(7).seq==16);
 assert(m.at(7).key=='r'); assert(m.at(7).at==2321);
 // A fresh lease after inactivity with the same ID must clear prior events.
 assert(m.claim(12,5000)); assert(m.count==0);
 puts("PASS: menu edges, seat ownership, gameplay isolation, lease expiry, bounded sequence");
}
