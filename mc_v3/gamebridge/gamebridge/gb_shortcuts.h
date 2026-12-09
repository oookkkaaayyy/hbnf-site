#pragma once
#include <stdint.h>
#include <math.h>
#include <stdio.h>
#include <string.h>
namespace gb {
enum class Shortcut : uint8_t { None, Arcade, Scores, Resume, AllOff };
// Minus is reserved for global power; X/Y are only shortcuts outside games.
// Require a neutral report after reconnect/context change. Never replay a hold.
struct ShortcutInput {
  static constexpr uint32_t HOLD_MS=900, MAX_GAP_MS=250;
  bool armed=false, held=false, fired=false, seen=false, wasIdle=false;
  uint32_t started=0, last=0;
  template<class S> Shortcut frame(bool ready,bool idle,const S& s,uint32_t now) {
    const bool gap=seen&&now-last>MAX_GAP_MS;
    seen=true;last=now;
    if(!ready||gap){armed=held=fired=false;wasIdle=idle;return Shortcut::None;}
    if(idle!=wasIdle){armed=held=fired=false;wasIdle=idle;}
    const bool m=s.b[8],x=idle&&s.b[2],y=idle&&s.b[3];
    bool other=fabs(s.x)>.5||fabs(s.y)>.5;
    for(int i=0;i<17;i++)if(i!=8&&(!idle||(i!=2&&i!=3))&&s.b[i])other=true;
    if(!armed){if(!m&&!x&&!y&&!other)armed=true;return Shortcut::None;}
    if(other||int(m)+int(x)+int(y)>1||(held&&(x||y))){armed=held=fired=false;return Shortcut::None;}
    if(held){
      const bool longPress=now-started>=HOLD_MS;
      if(!m){held=false;if(fired)return Shortcut::None;return longPress?Shortcut::AllOff:Shortcut::Resume;}
      if(longPress&&!fired){fired=true;return Shortcut::AllOff;}
      return Shortcut::None;
    }
    if(m){held=true;fired=false;started=now;return Shortcut::None;}
    if(x||y){armed=false;return x?Shortcut::Arcade:Shortcut::Scores;}
    return Shortcut::None;
  }
};
inline Shortcut prioritize(Shortcut a,Shortcut b){return uint8_t(a)>=uint8_t(b)?a:b;}
// Use the same explicit, idempotent All off/Resume contract as Mission Control.
// Resume restores saved brightness and UV modes; it does not set maximum output.
inline int powerHttp(char* dst,size_t size,const char* host,bool off){
  const char* body=off?"{\"HBNF\":{\"allOff\":true}}":"{\"HBNF\":{\"allOff\":false}}";
  return snprintf(dst,size,"POST /json/state HTTP/1.1\r\nHost: %s\r\nContent-Type: application/json\r\nContent-Length: %u\r\nConnection: close\r\n\r\n%s",host,(unsigned)strlen(body),body);
}
// Only a complete successful response is an API acknowledgement, not physical proof.
inline bool powerAck(const char* reply){
  if(strncmp(reply,"HTTP/1.1 200 ",13)&&strncmp(reply,"HTTP/1.0 200 ",13))return false;
  const char* p=strstr(reply,"\r\n\r\n");if(!p)return false;p+=4;
  while(*p==' '||*p=='\t'||*p=='\r'||*p=='\n')++p;
  if(*p++!='{')return false;
  while(*p==' '||*p=='\t'||*p=='\r'||*p=='\n')++p;
  if(strncmp(p,"\"success\"",9))return false;
  p+=9;
  while(*p==' '||*p=='\t'||*p=='\r'||*p=='\n')++p;
  if(*p++!=':')return false;
  while(*p==' '||*p=='\t'||*p=='\r'||*p=='\n')++p;
  if(strncmp(p,"true",4))return false;
  p+=4;
  while(*p==' '||*p=='\t'||*p=='\r'||*p=='\n')++p;
  return *p=='}';
}
struct PendingPower {
  Shortcut next=Shortcut::None;uint32_t issued=0;
  void clear(){next=Shortcut::None;}
  void push(Shortcut action,uint32_t now){
    if(action==Shortcut::AllOff||action==Shortcut::Resume){next=action;issued=now;}
  }
  Shortcut take(uint32_t now,bool busy,bool ready){
    if(!ready||now-issued>2000u){clear();return Shortcut::None;}
    if(busy)return Shortcut::None;
    Shortcut action=next;clear();return action;
  }
};
}
