#pragma once
// Either connected pad can drive the visible arcade menu. Gameplay
// stays with Bridge. A short browser lease prevents two pages handling the
// same button, and sequence/age prevent repeated or stale actions.
#include "gb_map.h"
namespace gb {
struct MenuEvent { uint32_t seq=0, at=0; char key=0; };
struct Menu {
  static const int N=8;
  static const uint32_t LEASE_MS=2200, MAX_AGE_MS=1000;
  uint32_t owner=0, seen=0, seq=0;
  MenuEvent events[N];
  int next=0, count=0;
  Snap prev[2];
  bool had[2]={false,false};
  bool active(uint32_t now) const { return owner && now-seen<=LEASE_MS; }
  bool claim(uint32_t id,uint32_t now) {
    if (!id) return false;
    if (active(now) && owner!=id) return false;
    if (!active(now) || owner!=id) { count=next=0; had[0]=had[1]=false; }
    owner=id; seen=now; return true;
  }
  static char dir(const Snap& s) {
    double x=fabs(s.x),y=fabs(s.y);
    if(x>=y&&x>.5)return s.x>0?'r':'l';
    if(y>.5)return s.y>0?'d':'u';
    return 0;
  }
  void push(char key,uint32_t now) {
    ++seq; events[next].seq=seq; events[next].at=now; events[next].key=key;
    next=(next+1)%N; if(count<N)++count;
  }
  void frame(bool idle,const bool conn[2],const Snap snap[2],uint32_t now) {
    if(!idle||!active(now)) { had[0]=had[1]=false; return; }
    for(int slot=0;slot<2;++slot) {
      if(!conn[slot]) { had[slot]=false; continue; }
      const Snap& c=snap[slot];
      if(!had[slot]) { had[slot]=true; prev[slot]=c; continue; }
      char d=dir(c),p=dir(prev[slot]);
      if(c.b[16]&&!prev[slot].b[16])push('h',now);
      else if((c.b[0]&&!prev[slot].b[0])||(c.b[1]&&!prev[slot].b[1]))push('a',now);
      else if(d&&d!=p)push(d,now);
      prev[slot]=c;
    }
  }
  const MenuEvent& at(int i) const { return events[(next+N-count+i)%N]; }
};
}
