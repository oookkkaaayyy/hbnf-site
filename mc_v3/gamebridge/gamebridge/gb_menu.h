#pragma once
// Only the lowest connected pad drives the visible arcade menu. Gameplay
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
  int next=0, count=0, seat=-1;
  Snap prev;
  bool had=false;
  bool active(uint32_t now) const { return owner && now-seen<=LEASE_MS; }
  bool claim(uint32_t id,uint32_t now) {
    if (!id) return false;
    if (active(now) && owner!=id) return false;
    if (!active(now) || owner!=id) { count=next=0; had=false; seat=-1; }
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
    int slot=conn[0]?0:conn[1]?1:-1;
    if(!idle||!active(now)||slot<0) { had=false; seat=-1; return; }
    const Snap& c=snap[slot];
    if(!had||seat!=slot) { had=true; seat=slot; prev=c; return; }
    char d=dir(c),p=dir(prev);
    if(c.b[16]&&!prev.b[16])push('h',now);
    else if((c.b[0]&&!prev.b[0])||(c.b[1]&&!prev.b[1]))push('a',now);
    else if(d&&d!=p)push(d,now);
    prev=c;
  }
  const MenuEvent& at(int i) const { return events[(next+N-count+i)%N]; }
};
}
