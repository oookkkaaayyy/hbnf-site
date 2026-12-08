// Web build of the cart games. Game rules come from hbnf_games.h and the session
// state machine, countdown, HUD and game-over screens come from the cart usermod
// (gen/session.inc, extracted by build.py). Nothing about play is defined here.
#include <stdint.h>
#include <string.h>
typedef __SIZE_TYPE__ size_t;
namespace std { struct nothrow_t{}; static const nothrow_t nothrow{}; }
// Fixed arena with per-size reuse: the session only allocates game objects and one frame.
alignas(8) static unsigned char arena[65536]; static size_t arenaUsed=0;
struct Blk{ size_t n; Blk* next; }; static Blk* freeList=nullptr;
static void* take(size_t n){ n=(n+7)&~(size_t)7; for(Blk** p=&freeList;*p;p=&(*p)->next) if((*p)->n==n){ Blk* b=*p; *p=b->next; return b+1; }
  if(arenaUsed+n+sizeof(Blk)>sizeof(arena)) return nullptr; Blk* b=(Blk*)(arena+arenaUsed); arenaUsed+=n+sizeof(Blk); b->n=n; return b+1; }
static void give(void* p){ if(!p) return; Blk* b=((Blk*)p)-1; b->next=freeList; freeList=b; }
void* operator new(size_t n,const std::nothrow_t&) noexcept { return take(n); }
void operator delete(void* p) noexcept { give(p); }
void operator delete(void* p,size_t) noexcept { give(p); }
extern "C" {
void* memset(void* d,int c,size_t n){ unsigned char* p=(unsigned char*)d; while(n--) *p++=(unsigned char)c; return d; }
void* memcpy(void* d,const void* s,size_t n){ unsigned char* p=(unsigned char*)d; const unsigned char* q=(const unsigned char*)s; while(n--) *p++=*q++; return d; }
void* memmove(void* d,const void* s,size_t n){ unsigned char* p=(unsigned char*)d; const unsigned char* q=(const unsigned char*)s; if(p<q){ while(n--) *p++=*q++; } else { p+=n; q+=n; while(n--) *--p=*--q; } return d; }
int strcmp(const char* a,const char* b){ while(*a&&*a==*b){a++;b++;} return (unsigned char)*a-(unsigned char)*b; }
void __cxa_pure_virtual(){ __builtin_trap(); }
}
#include "hbnf_games.h"
#include "hbnf_brightness_output.h"
#define portMUX_TYPE int
#define portMUX_INITIALIZER_UNLOCKED 0
#define portENTER_CRITICAL(x) ((void)(x))
#define portEXIT_CRITICAL(x) ((void)(x))
static uint32_t nowMs=1; static uint32_t millis(){ return nowMs; }
template<class T> static T constrain(T v,int a,int b){ return v<a?(T)a:(v>b?(T)b:v); }
struct Rgb8{ uint8_t r,g,b; Rgb8(uint8_t R=0,uint8_t G=0,uint8_t B=0):r(R),g(G),b(B){} };
static uint32_t packed(const Rgb8& c){ return ((uint32_t)c.r<<16)|((uint32_t)c.g<<8)|c.b; }
static uint8_t fb[32*16*4];
// Black background: the cart shows its dimmed music animation here instead.
static struct { uint16_t virtualWidth(){return 32;} uint16_t virtualHeight(){return 16;}
  uint32_t getPixelColorXY(int,int){return 0;}
  void setPixelColorXY(int x,int y,uint32_t c){ uint8_t* p=fb+(y*32+x)*4; p[0]=c>>16; p[1]=c>>8; p[2]=c; p[3]=255; } } SEGMENT;
// Minimal query-string value, as the cart's HTTP handler sees it.
struct String{ char s[16]; String(){s[0]=0;} int length() const{int n=0;while(s[n])n++;return n;} char operator[](int i) const{return s[i];}
  long toInt() const{ int i=0,sg=1; long v=0; if(s[0]=='-'){sg=-1;i=1;} while(s[i]>='0'&&s[i]<='9') v=v*10+(s[i++]-'0'); return sg*v; }
  const char* c_str() const{return s;} bool operator==(const char* o) const{return strcmp(s,o)==0;} };
static uint32_t strtoul(const char* s,char**,int){ uint32_t v=0; while(*s>='0'&&*s<='9') v=v*10u+(uint32_t)(*s++-'0'); return v; }
static char statusBuf[240];
static int snprintf(char* out,size_t n,const char* f,...){ __builtin_va_list ap; __builtin_va_start(ap,f); size_t k=0;
  for(;*f&&k+1<n;f++){ if(*f!='%'){ out[k++]=*f; continue; } ++f; const bool sg=*f=='d'; const long v=sg?(long)__builtin_va_arg(ap,int):(long)__builtin_va_arg(ap,unsigned);
    char t[12]; int l=0; bool neg=sg&&v<0; unsigned long u=neg?-v:(unsigned long)v; do{ t[l++]='0'+u%10; u/=10; }while(u); if(neg&&k+1<n) out[k++]='-'; while(l&&k+1<n) out[k++]=t[--l]; }
  out[k]=0; __builtin_va_end(ap); return (int)k; }
static String qo,qg,qd,qp,qt,qs,qe,qh,qv;
#include "session.inc"
static String* const Q[9]={&qo,&qg,&qd,&qp,&qt,&qs,&qe,&qh,&qv};
extern "C" {
__attribute__((export_name("arg"))) char* arg(int i){ return Q[i]->s; }
__attribute__((export_name("clear"))) void clearArgs(){ for(int i=0;i<9;i++) memset(Q[i]->s,0,sizeof(Q[i]->s)); }
__attribute__((export_name("cmd"))) const char* cmd(uint32_t cid,uint32_t now){ nowMs=now; handle(cid,now); hbnfGameStatus(cid,statusBuf,sizeof(statusBuf)); return statusBuf; }
// Phone HUD reads actual game state, not the ambiguous 3-pixel wind arrow.
__attribute__((export_name("putt_wind"))) int puttWind(){ return hbnfGSt==3&&hbnfGameId==20&&hbnfPutt&&hbnfGame==hbnfPutt?hbnfPutt->wind():127; }
__attribute__((export_name("frame"))) uint8_t* frame(uint32_t now){ nowMs=now; if(!hbnfGameWanted()||!hbnfGameCompose(255)) for(int i=0;i<32*16;i++){ fb[i*4]=fb[i*4+1]=fb[i*4+2]=0; fb[i*4+3]=255; } return fb; }
}
