// GameBridge seats by Bluetooth address: the controller paired first is player 1 forever, the second player 2,
// whichever wakes first. Addresses persist in board flash. A third controller takes the seat of an absent one
// (replacement); Mission Control's swap swaps the stored addresses; forget clears them.
#pragma once
#include <stdint.h>
#include <string.h>

namespace gb {
struct Seats {
  uint8_t addr[2][6] = {{0}};
  bool has[2] = {false, false};
  bool dirty = false;  // stored addresses changed; caller persists
  // occupied: a controller currently sits in each seat. Returns the seat for address a, or -1 (no free seat).
  int pick(const uint8_t a[6], const bool occupied[2]) {
    for (int i = 0; i < 2; i++)
      if (has[i] && memcmp(addr[i], a, 6) == 0) return occupied[i] ? -1 : i;
    for (int pass = 0; pass < 2; pass++)  // pass 0: an empty seat; pass 1: replace an absent controller
      for (int i = 0; i < 2; i++)
        if (!occupied[i] && (pass == 1 || !has[i])) { memcpy(addr[i], a, 6); has[i] = true; dirty = true; return i; }
    return -1;
  }
  void swap() {
    uint8_t t[6]; memcpy(t, addr[0], 6); memcpy(addr[0], addr[1], 6); memcpy(addr[1], t, 6);
    bool h = has[0]; has[0] = has[1]; has[1] = h; dirty = true;
  }
  void clear() { memset(addr, 0, sizeof addr); has[0] = has[1] = false; dirty = true; }
};
}  // namespace gb
