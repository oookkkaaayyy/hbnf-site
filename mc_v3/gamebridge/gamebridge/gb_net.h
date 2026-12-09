// GameBridge cart link: a few pre-opened TCP connections to the Elite web server.
// The cart's web server closes after every reply (Connection: close) and drops idle connections
// after 3 s; Bluetooth forces Wi-Fi modem sleep, so a new connection can wait up to one beacon for
// its handshake. Inputs therefore go out on connections opened in advance, and spares are replaced
// before the idle timeout. Plain BSD sockets: the same code runs on the ESP32 (lwIP) and on the host test.
#pragma once
#include "gb_logic.h"
#include "gb_shortcuts.h"
#include <sys/socket.h>
#include <sys/select.h>
#include <netinet/in.h>
#include <netinet/tcp.h>
#include <arpa/inet.h>
#include <fcntl.h>
#include <unistd.h>
#include <errno.h>

namespace gb {

struct Conn { int fd = -1; uint8_t st = 0; uint32_t t0 = 0, tag = 0; uint8_t who = 0; bool power = false; char buf[1024]; int len = 0; };  // 1024: the Elite's reply is about 450 bytes and a 400-byte buffer truncated every one of them, so parseStatus always failed and cart stayed 0  // st: 0 none 1 connecting 2 open spare 3 waiting reply

struct Net {
  Bridge& br; const char* host; int port;
  Conn c[4];
  uint32_t tag = 0, appliedTag = 0, lastApply = 0, lastPoll = 0, sent = 0, fails = 0;
  bool ok = false;
  PendingPower powerPending; uint32_t powerSent=0,powerAcked=0,powerFailed=0;
  Net(Bridge& b, const char* h, int p) : br(b), host(h), port(p) {}

  void close_(Conn& k) { if (k.fd >= 0) ::close(k.fd); k = Conn(); }
  void reset() { for (auto& k : c) close_(k); br.out.n = 0; powerPending.clear(); ok = false; }
  void open_(Conn& k, uint32_t now) {
    int fd = ::socket(AF_INET, SOCK_STREAM, IPPROTO_TCP); if (fd < 0) { fails++; return; }
    int fl = ::fcntl(fd, F_GETFL, 0); ::fcntl(fd, F_SETFL, fl | O_NONBLOCK);
    int one = 1; ::setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one);
    sockaddr_in a = {}; a.sin_family = AF_INET; a.sin_port = htons(port); a.sin_addr.s_addr = inet_addr(host);
    if (::connect(fd, (sockaddr*)&a, sizeof a) < 0 && errno != EINPROGRESS) { ::close(fd); fails++; return; }
    k.fd = fd; k.st = 1; k.t0 = now;
  }
  static bool writable(int fd) { fd_set w; FD_ZERO(&w); FD_SET(fd, &w); timeval tv = {0, 0}; return ::select(fd + 1, nullptr, &w, nullptr, &tv) > 0; }
  void apply(Conn& k, uint32_t now) {
    k.buf[k.len] = 0; const char* body = strstr(k.buf, "\r\n\r\n"); Status s;
    if (!body || !parseStatus(body, s)) return;
    ok = true; lastApply = now;
    if (k.who == 1) s.me = (s.me == 1) ? 0 : -1;  // seen by the second id: seated there means the controllers game
    if (k.tag >= appliedTag) { appliedTag = k.tag; br.status(s); }
  }
  bool send_(Conn& k, const Req& r, uint32_t now) {
    char line[220];
    int n = snprintf(line, sizeof line, "GET /hbnf/g?o=%s&i=%lu%s%s HTTP/1.1\r\nHost: %s\r\nConnection: close\r\n\r\n",
                     r.o, (unsigned long)CID[r.who], r.x[0] ? "&" : "", r.x, host);
    if (::send(k.fd, line, n, 0) != n) { close_(k); fails++; return false; }
    k.st = 3; k.t0 = now; k.tag = ++tag; k.who = r.who; k.len = 0; sent++; return true;
  }
  bool sendPower_(Conn& k,Shortcut action,uint32_t now) {
    char line[256];int n=powerHttp(line,sizeof line,host,action==Shortcut::AllOff);
    if(n<=0||n>=(int)sizeof line||::send(k.fd,line,n,0)!=n){close_(k);powerFailed++;return false;}
    k.st=3;k.t0=now;k.len=0;k.power=true;powerSent++;return true;
  }
  void finishPower_(Conn& k,bool ack){if(ack)powerAcked++;else powerFailed++;close_(k);}
  // active: a controller is connected and Wi-Fi is up. playing: our game is counting down or in play.
  void pump(uint32_t now, bool active, bool playing) {
    const int want = !active ? 0 : playing ? 3 : 1; int spares = 0;
    for (auto& k : c) {
      if (k.st == 1) {
        if (writable(k.fd)) { int err = 0; socklen_t l = sizeof err; ::getsockopt(k.fd, SOL_SOCKET, SO_ERROR, &err, &l); if (err) { close_(k); fails++; ok = false; } else { k.st = 2; k.t0 = now; } }
        else if (now - k.t0 > 1500) { close_(k); fails++; ok = false; }
      } else if (k.st == 2) {
        if (now - k.t0 > 2500) close_(k);
      } else if (k.st == 3) {
        int r = (int)::recv(k.fd, k.buf + k.len, sizeof k.buf - 1 - k.len, 0);
        if(k.power){
          if(r>0){k.len+=r;k.buf[k.len]=0;if(powerAck(k.buf))finishPower_(k,true);
            else if(k.len>=(int)sizeof k.buf-1||now-k.t0>1500)finishPower_(k,false);}
          else if(r==0||(errno!=EWOULDBLOCK&&errno!=EAGAIN)||now-k.t0>1500)finishPower_(k,false);
          continue;
        }
        // Root cause of "cart:0": the Elite's web server does not close the socket right after sending
        // its reply (it holds idle connections open for ~3 s, per the header comment above), so waiting
        // for EOF or a full buffer before parsing meant every single reply was discarded by our own
        // 1500 ms timeout below. Parse as soon as the header terminator is present; the reply is small
        // and normally arrives in one recv(), so this applies it immediately instead of discarding it.
        if (r > 0) { k.len += r; k.buf[k.len] = 0; if (strstr(k.buf, "\r\n\r\n") || k.len >= (int)sizeof k.buf - 1) { apply(k, now); close_(k); } }
        else if (r == 0) { apply(k, now); close_(k); }
        else if (errno != EWOULDBLOCK && errno != EAGAIN) { close_(k); fails++; }
        else if (now - k.t0 > 1500) { close_(k); fails++; }
      }
      if (k.st == 1 || k.st == 2) spares++;
    }
    bool powerBusy=false;Conn* powerSpare=nullptr;
    for(auto& k:c){if(k.st==3&&k.power)powerBusy=true;if(k.st==2&&!powerSpare)powerSpare=&k;}
    const Shortcut action=powerPending.take(now,powerBusy||!powerSpare,active&&ok&&now-lastApply<=2000u);
    if(action!=Shortcut::None&&powerSpare){sendPower_(*powerSpare,action,now);spares--;}
    for (auto& k : c) { if (k.st != 2 || !br.out.n) continue; Req r; br.out.pop(r); send_(k, r, now); spares--; }
    const uint32_t every = br.ours() ? 300 : 900;
    if (active && !br.out.n && now - lastApply > every && now - lastPoll > every)
      for (auto& k : c) if (k.st == 2) { Req r; strcpy(r.o, "st"); lastPoll = now; send_(k, r, now); spares--; break; }
    for (auto& k : c) if (k.st == 0 && (spares < want || (br.out.n && spares <= 0))) { open_(k, now); if (k.st == 1) spares++; }
  }
};

}  // namespace gb
