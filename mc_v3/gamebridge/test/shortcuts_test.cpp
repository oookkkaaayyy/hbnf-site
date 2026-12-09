#include "gb_shortcuts.h"
#include <stdio.h>
struct Snap {double x=0,y=0;bool b[17]={};};
using gb::Shortcut;using gb::ShortcutInput;
int checks=0,failures=0;
void ck(bool ok,const char* name){++checks;failures+=!ok;printf("%s %s\n",ok?"PASS":"FAIL",name);}
int main(){
  ShortcutInput in;Snap s;uint32_t t=10;
  auto f=[&](uint32_t dt=16,bool ready=true,bool idle=true){t+=dt;return in.frame(ready,idle,s,t);};
  ck(f()==Shortcut::None,"neutral arms");s.b[8]=true;ck(f()==Shortcut::None,"press waits");s.b[8]=false;ck(f()==Shortcut::Resume,"short release resumes");
  s.b[8]=true;f();bool early=false;for(int i=0;i<8;i++)early|=f(100)!=Shortcut::None;ck(!early,"no premature power change");
  ck(f(100)==Shortcut::AllOff,"900 ms all off");ck(f(100)==Shortcut::None,"hold fires once");s.b[8]=false;ck(f()==Shortcut::None,"release does not resume");
  s.b[2]=true;ck(f()==Shortcut::Arcade,"idle X Arcade");ck(f()==Shortcut::None,"X no repeat");s.b[2]=false;f();s.b[3]=true;ck(f()==Shortcut::Scores,"idle Y scores");s.b[3]=false;f();
  s.b[8]=true;f();s.b[2]=true;ck(f()==Shortcut::None,"chord cancels");s.b[8]=false;s.b[2]=false;ck(f()==Shortcut::None,"chord release silent");
  s.b[8]=true;f();ck(f(300)==Shortcut::None,"loop stall cancels");s.b[8]=false;ck(f()==Shortcut::None,"stalled release silent");
  s.b[8]=true;f();ck(f(16,false)==Shortcut::None,"link loss cancels");ck(f()==Shortcut::None,"held on reconnect silent");s.b[8]=false;ck(f()==Shortcut::None,"reconnect release silent");
  s.b[2]=true;s.b[0]=true;ck(f()==Shortcut::None,"game button chord suppressed");s.b[2]=false;s.b[0]=false;f();
  s.b[3]=true;s.x=.8;ck(f()==Shortcut::None,"stick plus shortcut suppressed");s.b[3]=false;s.x=0;f();
  f(16,true,false);s.b[2]=true;ck(f(16,true,false)==Shortcut::None,"X not intercepted during game");s.b[2]=false;f(16,true,false);s.b[8]=true;f(16,true,false);s.b[8]=false;ck(f(16,true,false)==Shortcut::Resume,"power available in game");
  s.b[8]=true;f(16,true,false);ck(f(16,true,true)==Shortcut::None,"mode transition cancels hold");s.b[8]=false;ck(f()==Shortcut::None,"mode transition release silent");
  ShortcutInput other;Snap b;b.b[8]=true;ck(other.frame(true,true,b,5)==Shortcut::None,"new pad held silent");b.b[8]=false;other.frame(true,true,b,20);b.b[8]=true;other.frame(true,true,b,36);b.b[8]=false;ck(other.frame(true,true,b,52)==Shortcut::Resume,"second pad independent");
  ShortcutInput wrap;Snap w;wrap.frame(true,true,w,0xffffffb0u);w.b[8]=true;wrap.frame(true,true,w,0xffffffc0u);w.b[8]=false;ck(wrap.frame(true,true,w,20)==Shortcut::Resume,"millis rollover");
  ck(gb::prioritize(Shortcut::Resume,Shortcut::AllOff)==Shortcut::AllOff&&gb::prioritize(Shortcut::AllOff,Shortcut::Resume)==Shortcut::AllOff,"simultaneous off wins");
  gb::PendingPower p;p.push(Shortcut::Resume,100);ck(p.take(101,true,true)==Shortcut::None,"one in flight");p.push(Shortcut::AllOff,102);ck(p.take(103,false,true)==Shortcut::AllOff,"new off supersedes pending on");ck(p.take(104,false,true)==Shortcut::None,"no replay");p.push(Shortcut::Resume,100);ck(p.take(2101,false,true)==Shortcut::None,"stale command expires");p.push(Shortcut::Resume,3000);ck(p.take(3001,false,false)==Shortcut::None&&p.take(3002,false,true)==Shortcut::None,"lost link clears queued command");
  char buf[256];int n=gb::powerHttp(buf,sizeof buf,"192.168.77.1",true);ck(n>0&&(size_t)n<sizeof buf&&strstr(buf,"POST /json/state HTTP/1.1")&&strstr(buf,"{\"HBNF\":{\"allOff\":true}}"),"existing global off wire contract");
  n=gb::powerHttp(buf,sizeof buf,"192.168.77.1",false);const char* body=strstr(buf,"\r\n\r\n");ck(n>0&&body&&strstr(body,"{\"HBNF\":{\"allOff\":false}}")&&strstr(buf,"Content-Length: 25\r\n")&&strlen(body+4)==25,"existing global resume wire contract and content length");
  ck(gb::powerAck("HTTP/1.1 200 OK\r\n\r\n{\"success\":true}"),"valid acknowledgement");ck(!gb::powerAck("HTTP/1.1 403 Forbidden\r\n\r\n{\"success\":true}"),"HTTP error not accepted");ck(!gb::powerAck("HTTP/1.1 200 OK\r\n\r\n{\"success\":tru"),"partial body not accepted");ck(!gb::powerAck("HTTP/1.1 200 OK\r\n\r\n{\"success\":false}"),"negative response not accepted");ck(gb::powerAck("HTTP/1.0 200 OK\r\n\r\n{ \"success\" : true }"),"whitespace accepted");
  printf("%d/%d passed\n",checks-failures,checks);return failures?1:0;
}
