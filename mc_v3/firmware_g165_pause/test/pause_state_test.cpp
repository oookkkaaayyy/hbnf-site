#include "../source/hbnf_game_pause.h"
#include <cstdio>
static int failures = 0;
static void check(bool ok, const char* name) {
  std::printf("%s %s\n", ok ? "PASS" : "FAIL", name);
  failures += !ok;
}
int main() {
  hbnf::PauseState p;
  check(!p.paused(), "starts unpaused");
  check(p.set(true) && p.paused(), "pause request takes effect");
  check(!p.set(true) && p.paused(), "repeat pause is idempotent");
  check(p.set(false) && !p.paused(), "resume request takes effect");
  check(p.toggle() && p.paused(), "controller Start toggles to paused");
  check(p.toggle() && !p.paused(), "controller Start toggles to resumed");
  p.set(true); p.reset();
  check(!p.paused(), "game reset clears pause");
  return failures ? 1 : 0;
}
