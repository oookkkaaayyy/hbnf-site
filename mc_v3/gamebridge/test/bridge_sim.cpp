// End-to-end host test: the bridge's own logic and network code (gb_logic.h, gb_net.h) against the
// fake Elite (elite_sim.cjs, real cart game code). Mission Control's part (open/join) is done here
// with plain HTTP requests, exactly as arcade.js sends them.
#include "../gamebridge/gb_net.h"
#include <chrono>
#include <thread>
#include <string>
#include <vector>
#include <functional>
static int PORT = 18080;
static uint32_t ms() { using namespace std::chrono; static auto t0 = steady_clock::now(); return (uint32_t)duration_cast<milliseconds>(steady_clock::now() - t0).count() + 1000; }
static std::string get(const std::string& path) {
  int fd = socket(AF_INET, SOCK_STREAM, 0); sockaddr_in a = {}; a.sin_family = AF_INET; a.sin_port = htons(PORT); a.sin_addr.s_addr = inet_addr("127.0.0.1");
  if (connect(fd, (sockaddr*)&a, sizeof a) < 0) { close(fd); return ""; }
  std::string rq = "GET " + path + " HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n"; send(fd, rq.data(), rq.size(), 0);
  std::string r; char b[4096]; ssize_t n; while ((n = recv(fd, b, sizeof b, 0)) > 0) r.append(b, n); close(fd);
  size_t p = r.find("\r\n\r\n"); return p == std::string::npos ? "" : r.substr(p + 4);
}
static gb::Status page(const std::string& q) { gb::Status s; gb::parseStatus(get("/hbnf/g?" + q).c_str(), s); return s; }
struct Rig {
  gb::Bridge br; gb::Net net{br, "127.0.0.1", PORT}; bool conn[2] = {true, true}; gb::Snap pad[2]; uint32_t lastF = 0;
  void run(uint32_t dur, std::function<void(uint32_t)> each = nullptr) {
    uint32_t end = ms() + dur;
    while (ms() < end) { uint32_t t = ms(); if (each) each(t);
      if (t - lastF >= 16) { lastF = t; gb::Snap s[2] = {pad[0], pad[1]};
        for (auto& k : s) { if (k.b[14]) k.x = -1; else if (k.b[15]) k.x = 1; if (k.b[12]) k.y = -1; else if (k.b[13]) k.y = 1; }  // D-pad wins, as snapOf() on the board
        br.frame(conn, s, t); }
      net.pump(t, conn[0] || conn[1], br.ours() && br.S.s >= 2);
      std::this_thread::sleep_for(std::chrono::milliseconds(1)); }
  }
  void tap(int seat, int b, uint32_t hold = 80) { pad[seat].b[b] = true; run(hold); pad[seat].b[b] = false; run(hold); }
};
static int fails = 0;
static void check(bool ok, const char* what) { printf("%s %s\n", ok ? "PASS" : "FAIL", what); if (!ok) fails++; }
int main(int argc, char** argv) {
  if (argc > 1) PORT = atoi(argv[1]);
  const std::string B1 = std::to_string(gb::CID[0]), B2 = std::to_string(gb::CID[1]);
  { // A: two-player Pong seated by Mission Control
    Rig r; page("o=open&i=" + B1 + "&g=pong&e=77"); page("o=join&i=" + B2);
    r.run(1200); check(r.br.ours() && r.br.S.s == 1 && r.br.S.b == 1, "A lobby seen by the bridge (me=0, both seated)");
    r.tap(0, 0); r.tap(1, 1); r.run(400); check(r.br.S.s == 2, "A both controllers ready -> countdown");
    r.run(3200); check(r.br.S.s == 3, "A play");
    r.pad[0].y = -1; r.pad[1].y = 1; r.run(600); r.pad[0].y = 0; r.pad[1].y = 0; r.run(400);
    r.tap(0, 16); r.run(600); check(r.br.S.s == 0, "A Home on controller 1 ends the game");
    printf("   sent %u fails %u dropped %u\n", r.net.sent, r.net.fails, r.br.out.dropped);
  }
  { // B: solo Tetris, only the second controller connected
    Rig r; r.conn[0] = false; page("o=open&i=" + B1 + "&g=tetris&e=5");
    r.run(3800); check(r.br.S.s == 3 && r.br.S.n == 1, "B solo play with controller 2 only");
    for (int i = 0; i < 3; i++) r.tap(1, 15); r.tap(1, 0); r.tap(1, 12);
    r.run(500); page("o=exit&i=" + B1); r.run(400);
  }
  { // C: Grand Prix pedals during the countdown
    Rig r; page("o=open&i=" + B1 + "&g=racer&e=9"); r.run(700);
    r.pad[0].b[7] = true; r.run(800); r.pad[0].b[7] = false; r.run(300);
    page("o=exit&i=" + B1); r.run(300);
  }
  { // D: idle with controllers connected for 8 s: spares are recycled before the cart's 3 s idle drop
    Rig r; r.run(8000); check(r.net.fails == 0 && r.net.ok, "D 8 s idle: no link failures, status flowing");
    printf("   sent %u (status polls)\n", r.net.sent);
  }
  { // E: nothing connected -> no traffic at all
    Rig r; r.conn[0] = r.conn[1] = false; r.run(3000); check(r.net.sent == 0, "E no controllers: no requests");
  }
  printf("%s\n", fails ? "BRIDGE_SIM FAIL" : "BRIDGE_SIM PASS");
  return fails ? 1 : 0;
}
