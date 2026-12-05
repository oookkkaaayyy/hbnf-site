// HBNF GameBridge: two Bluetooth controllers -> cart games.
// Board: ELEGOO ESP-WROOM-32 (USB-C). Core: esp32-bluepad32:esp32 4.1.0 (Bluepad32).
// Controllers pair to this board (Switch Pro protocol). The board joins the cart Wi-Fi at
// 192.168.77.30 and sends each player's input to the Elite game endpoint
// (192.168.77.10 /hbnf/g) as two fixed client ids (gb::CID). Mission Control seats those ids.
// Wi-Fi credentials and the update key are written to flash over USB at flash time
// (flash_gamebridge.sh); none are in this source.
#include <Arduino.h>
#include <Bluepad32.h>
#include <WiFi.h>
#include <WebServer.h>
#include <HTTPUpdateServer.h>
#include <Preferences.h>
#include "gb_logic.h"
#include "gb_net.h"
#include "gb_seats.h"

#define GB_VERSION "gb2"
static const IPAddress kIp(192, 168, 77, 30), kGw(192, 168, 77, 1), kMask(255, 255, 255, 0);

static Preferences prefs;
static String ssid = "HBNF-Cart", psk, upKey;
static WebServer web(80);
static HTTPUpdateServer updater;
static gb::Bridge bridge;
static gb::Net net(bridge, "192.168.77.10", 80);
static ControllerPtr seat[2] = {nullptr, nullptr};
static gb::Seats seats;  // player 1 / player 2 by Bluetooth address, kept in flash

static void loadSeats() {
  uint8_t b[14];
  if (prefs.getBytes("seats", b, sizeof b) == sizeof b) { memcpy(seats.addr, b, 12); seats.has[0] = b[12]; seats.has[1] = b[13]; }
}
static void saveSeats() {
  if (!seats.dirty) return;
  uint8_t b[14]; memcpy(b, seats.addr, 12); b[12] = seats.has[0]; b[13] = seats.has[1];
  prefs.putBytes("seats", b, sizeof b); seats.dirty = false;
}

// ---------- controllers ----------
static void leds() {
  for (int i = 0; i < 2; i++) if (seat[i]) seat[i]->setPlayerLEDs(i == 0 ? 0x01 : 0x03);
}
static void allowPairing() { BP32.enableNewBluetoothConnections(!(seat[0] && seat[1])); }
static void onConnected(ControllerPtr c) {
  const bool occ[2] = {seat[0] != nullptr, seat[1] != nullptr};
  const int i = seats.pick(c->getProperties().btaddr, occ);
  if (i < 0) { c->disconnect(); return; }  // only two players
  seat[i] = c; saveSeats(); leds(); allowPairing();
  Serial.printf("GB pad %d %s\n", i + 1, c->getModelName().c_str());
}
static void onDisconnected(ControllerPtr c) {
  for (int i = 0; i < 2; i++) if (seat[i] == c) { seat[i] = nullptr; Serial.printf("GB pad %d off\n", i + 1); }
  allowPairing();
}
static gb::Snap snapOf(ControllerPtr c) {
  gb::Snap s; const uint8_t d = c->dpad();
  bool* b = s.b;
  b[0] = c->a(); b[1] = c->b(); b[2] = c->x(); b[3] = c->y(); b[4] = c->l1(); b[5] = c->r1(); b[6] = c->l2(); b[7] = c->r2();
  b[8] = c->miscSelect(); b[9] = c->miscStart(); b[10] = c->thumbL(); b[11] = c->thumbR();
  b[12] = d & DPAD_UP; b[13] = d & DPAD_DOWN; b[14] = d & DPAD_LEFT; b[15] = d & DPAD_RIGHT; b[16] = c->miscSystem();
  // Same rules as arcade.js ax(): D-pad wins, otherwise the stick with a 0.3 dead zone.
  double x = c->axisX() / 512.0, y = c->axisY() / 512.0;
  s.x = b[14] ? -1 : b[15] ? 1 : (fabs(x) < .3 ? 0 : (x > 1 ? 1 : x < -1 ? -1 : x));
  s.y = b[12] ? -1 : b[13] ? 1 : (fabs(y) < .3 ? 0 : (y > 1 ? 1 : y < -1 ? -1 : y));
  return s;
}

// ---------- status page for Mission Control ----------
static void cors() { web.sendHeader("Access-Control-Allow-Origin", "*"); web.sendHeader("Cache-Control", "no-store"); }
static void handleStatus() {
  char j[200];
  snprintf(j, sizeof j, "{\"v\":\"%s\",\"c\":[%d,%d],\"bat\":[%d,%d],\"ids\":[%lu,%lu],\"cart\":%d,\"rssi\":%d,\"sent\":%lu,\"fail\":%lu,\"drop\":%lu}",
           GB_VERSION, seat[0] ? 1 : 0, seat[1] ? 1 : 0, seat[0] ? seat[0]->battery() : 0, seat[1] ? seat[1]->battery() : 0,
           (unsigned long)gb::CID[0], (unsigned long)gb::CID[1], net.ok ? 1 : 0, WiFi.RSSI(), (unsigned long)net.sent, (unsigned long)net.fails, (unsigned long)bridge.out.dropped);
  cors(); web.send(200, "application/json", j);
}
static void handleSwap() { ControllerPtr t = seat[0]; seat[0] = seat[1]; seat[1] = t; seats.swap(); saveSeats(); leds(); handleStatus(); }
static bool keyOk() { return upKey.length() >= 16 && web.header("X-K") == upKey; }
static void handleForget() { if (!keyOk()) { web.send(403, "text/plain", "no"); return; } BP32.forgetBluetoothKeys(); seats.clear(); saveSeats(); web.send(200, "text/plain", "forgot"); }

// ---------- USB provisioning: "GBSET\t<ssid>\t<psk>\t<key>" ----------
static String line;
static void serialPoll() {
  while (Serial.available()) {
    char ch = (char)Serial.read();
    if (ch == '\r') continue;
    if (ch != '\n') { if (line.length() < 200) line += ch; continue; }
    if (line == "GBPING") Serial.printf("GBREADY %s %d\n", GB_VERSION, psk.length() ? 1 : 0);
    else if (line.startsWith("GBSET\t")) {
      int a = line.indexOf('\t', 6), b = a < 0 ? -1 : line.indexOf('\t', a + 1);
      if (a > 6 && b > a + 8) {
        prefs.putString("ssid", line.substring(6, a)); prefs.putString("psk", line.substring(a + 1, b)); prefs.putString("key", line.substring(b + 1));
        Serial.println("GBOK"); Serial.flush(); delay(200); ESP.restart();
      } else Serial.println("GBERR");
    } else if (line == "GBFORGET") { BP32.forgetBluetoothKeys(); seats.clear(); saveSeats(); Serial.println("GBOK"); }
    line = "";
  }
}

static uint32_t wifiAt = 0;
static void wifiKeep() {
  if (!psk.length() || WiFi.status() == WL_CONNECTED) return;
  if (wifiAt && millis() - wifiAt < 8000) return;
  wifiAt = millis(); WiFi.disconnect(); WiFi.begin(ssid.c_str(), psk.c_str());
}

void setup() {
  Serial.begin(115200);
  prefs.begin("gb", false);
  ssid = prefs.getString("ssid", "HBNF-Cart"); psk = prefs.getString("psk", ""); upKey = prefs.getString("key", "");
  loadSeats();
  Serial.printf("\nGBREADY %s %d\n", GB_VERSION, psk.length() ? 1 : 0);
  WiFi.mode(WIFI_STA); WiFi.setHostname("hbnf-gamebridge"); WiFi.config(kIp, kGw, kMask, kGw); WiFi.setAutoReconnect(true);
  wifiKeep();
  BP32.setup(&onConnected, &onDisconnected);
  BP32.enableVirtualDevice(false);
  BP32.enableNewBluetoothConnections(true);
  const char* hk[] = {"X-K"}; web.collectHeaders(hk, 1);
  web.on("/s", HTTP_GET, handleStatus);
  web.on("/swap", HTTP_GET, handleSwap);
  web.on("/forget", HTTP_POST, handleForget);
  if (upKey.length() >= 16) updater.setup(&web, "/update", "gb", upKey.c_str());
  web.onNotFound([]() { cors(); web.send(404, "text/plain", ""); });
  web.begin();
}

static uint32_t lastFrame = 0, lastBanner = 0;
void loop() {
  BP32.update();
  serialPoll();
  wifiKeep();
  const uint32_t now = millis();
  if (!psk.length() && now - lastBanner > 2000) { lastBanner = now; Serial.printf("GBREADY %s 0\n", GB_VERSION); }
  const bool conn[2] = {seat[0] && seat[0]->isConnected() && seat[0]->hasData(), seat[1] && seat[1]->isConnected() && seat[1]->hasData()};
  if (now - lastFrame >= 16) {
    lastFrame = now;
    gb::Snap s[2];
    for (int i = 0; i < 2; i++) if (conn[i]) s[i] = snapOf(seat[i]);
    bridge.frame(conn, s, (double)now);
  }
  const bool active = WiFi.status() == WL_CONNECTED && (conn[0] || conn[1]);
  if (WiFi.status() == WL_CONNECTED) net.pump(millis(), active, bridge.ours() && bridge.S.s >= 2);
  else net.reset();
  web.handleClient();
  delay(1);
}
