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
#include "gb_rumble.h"
#include "gb_menu.h"
#include <esp_system.h>
#include <esp_ota_ops.h>
extern "C" {
#include "uni_hid_device.h"
#include "parser/uni_hid_parser_switch.h"
void uni_hid_parser_switch_deinit(struct uni_hid_device_s* d);
void __real_uni_hid_device_disconnect(uni_hid_device_t* d);
void __real_uni_hid_device_delete(uni_hid_device_t* d);
}

// The packaged Bluepad32 core omits parser teardown on disconnect. Wrap its public
// disconnect/delete entry points so Switch timers and queued setup are canceled
// before a HID-device slot can be reused.
extern "C" void __wrap_uni_hid_device_disconnect(uni_hid_device_t* d) {
  if (d && d->report_parser.setup == uni_hid_parser_switch_setup) uni_hid_parser_switch_deinit(d);
  __real_uni_hid_device_disconnect(d);
}
extern "C" void __wrap_uni_hid_device_delete(uni_hid_device_t* d) {
  if (d && d->report_parser.setup == uni_hid_parser_switch_setup) uni_hid_parser_switch_deinit(d);
  __real_uni_hid_device_delete(d);
}

#define GB_VERSION "gb8-bp32-rbguard-r5-global-shortcuts"

// Arduino-ESP32 normally accepts an OTA image inside initArduino(), before
// GameBridge can check Wi-Fi, controllers, or the cart. The linker wrapper
// defers that early call; later health-gated acceptance reaches the real API.
static bool gameBridgeSetupStarted=false;
extern "C" esp_err_t __real_esp_ota_mark_app_valid_cancel_rollback(void);
extern "C" esp_err_t __wrap_esp_ota_mark_app_valid_cancel_rollback(void) {
  if (!gameBridgeSetupStarted) return ESP_OK;
  return __real_esp_ota_mark_app_valid_cancel_rollback();
}
static const IPAddress kIp(192, 168, 77, 30), kGw(192, 168, 77, 1), kMask(255, 255, 255, 0);

static Preferences prefs;
static String ssid = "HBNF-Cart", psk, upKey;
static WebServer web(80);
static HTTPUpdateServer updater;
static gb::Bridge bridge;
static gb::Menu menu;
static gb::ShortcutInput shortcuts[2];
static uint32_t menuBoot=0;
static bool otaPending=false, otaAccepted=false;
static uint32_t otaHealthyAt=0, otaRetryAt=0;
// gb4: through the Opal (192.168.77.1:8010 forwards to the Elite 192.168.77.10:80); the Opal Wi-Fi chip drops 2.4 GHz client-to-client traffic
static gb::Net net(bridge, "192.168.77.1", 8010);
static ControllerPtr seat[2] = {nullptr, nullptr};
static gb::Seats seats;  // player 1 / player 2 by Bluetooth address, kept in flash
static gb::Rumble rumble;
static gb::Pulse due[2][6]; static uint32_t dueAt[2][6]; static int dueN[2] = {0, 0};
static uint32_t rumbles = 0;
// Queue a pattern on one controller; later pulses of the same pattern start at their offset.
static void buzz(int seatIdx, const gb::Buzz& b, uint32_t now) {
  if (seatIdx < 0 || seatIdx > 1) return;
  dueN[seatIdx] = 0;  // a new event replaces what is still pending
  for (int i = 0; i < b.n && i < 6; i++) { due[seatIdx][i] = b.p[i]; dueAt[seatIdx][i] = now + b.p[i].at; dueN[seatIdx]++; }
}
static void rumblePump(uint32_t now) {
  for (int i = 0; i < 2; i++) {
    int k = 0;
    for (int j = 0; j < dueN[i]; j++) {
      if ((int32_t)(now - dueAt[i][j]) >= 0) {
        if (seat[i] && seat[i]->isConnected()) { seat[i]->playDualRumble(0, due[i][j].dur, due[i][j].weak, due[i][j].strong); rumbles++; }
      } else { due[i][k] = due[i][j]; dueAt[i][k] = dueAt[i][j]; k++; }
    }
    dueN[i] = k;
  }
}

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
  for (int i = 0; i < 2; i++) if (seat[i] == c) { seat[i] = nullptr; dueN[i] = 0; Serial.printf("GB pad %d off\n", i + 1); }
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
  char j[768];
  int len=snprintf(j, sizeof j, "{\"v\":\"%s\",\"ota\":\"%s\",\"c\":[%d,%d],\"bat\":[%d,%d],\"ids\":[%lu,%lu],\"cart\":%d,\"rssi\":%d,\"sent\":%lu,\"fail\":%lu,\"drop\":%lu,\"rb\":%lu",
           GB_VERSION, otaPending ? (otaAccepted ? "valid" : "pending") : "stable", seat[0] ? 1 : 0, seat[1] ? 1 : 0, seat[0] ? seat[0]->battery() : 0, seat[1] ? seat[1]->battery() : 0,
           (unsigned long)gb::CID[0], (unsigned long)gb::CID[1], net.ok ? 1 : 0, WiFi.RSSI(), (unsigned long)net.sent, (unsigned long)net.fails, (unsigned long)bridge.out.dropped, (unsigned long)rumbles);
  const uint32_t now=millis();
  len+=snprintf(j+len,sizeof j-len,",\"pw\":[%lu,%lu,%lu]",(unsigned long)net.powerSent,(unsigned long)net.powerAcked,(unsigned long)net.powerFailed);
  const String arg=web.arg("nav");
  bool valid=arg.length()>0&&arg.length()<=9;
  for(unsigned i=0;i<arg.length();++i)if(arg[i]<'0'||arg[i]>'9')valid=false;
  const uint32_t id=valid?(uint32_t)arg.toInt():0;
  bool owned=menu.claim(id,now);
  len+=snprintf(j+len,sizeof j-len,",\"boot\":%lu,\"seq\":%lu,\"nav\":%d,\"events\":[",(unsigned long)menuBoot,(unsigned long)menu.seq,owned?1:0);
  bool comma=false;
  if(owned)for(int i=0;i<menu.count;++i){const gb::MenuEvent& e=menu.at(i);uint32_t age=now-e.at;if(age>gb::Menu::MAX_AGE_MS)continue;
    len+=snprintf(j+len,sizeof j-len,"%s[%lu,\"%c\",%lu]",comma?",":"",(unsigned long)e.seq,e.key,(unsigned long)age);comma=true;}
  snprintf(j+len,sizeof j-len,"]}");
  cors(); web.send(200, "application/json", j);
}
static void handleSwap() { ControllerPtr t = seat[0]; seat[0] = seat[1]; seat[1] = t; seats.swap(); saveSeats(); leds(); handleStatus(); }
// GET /buzz?p=1|2 : test pulse on one controller (physical check without a game)
static void handleBuzz() { gb::Buzz b; gb::pattern(gb::FX_TEST, b); buzz(web.arg("p") == "2" ? 1 : 0, b, millis()); handleStatus(); }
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

static void onWiFiEvent(arduino_event_id_t event, arduino_event_info_t info) {
  if (event == ARDUINO_EVENT_WIFI_STA_START) {
    Serial.println("GBWIFI started");
  } else if (event == ARDUINO_EVENT_WIFI_STA_CONNECTED) {
    Serial.println("GBWIFI associated");
  } else if (event == ARDUINO_EVENT_WIFI_STA_DISCONNECTED) {
    const uint8_t reason = info.wifi_sta_disconnected.reason;
    Serial.printf("GBWIFI disconnected reason=%u %s\n", reason,
                  WiFi.disconnectReasonName((wifi_err_reason_t)reason));
  } else if (event == ARDUINO_EVENT_WIFI_STA_GOT_IP) {
    Serial.printf("GBWIFI online ip=%s rssi=%d\n", WiFi.localIP().toString().c_str(), WiFi.RSSI());
  }
}

static void acceptOtaWhenHealthy(uint32_t now) {
  if (!otaPending || otaAccepted) return;
  const bool bothPadsConnected=seat[0]&&seat[0]->isConnected()&&seat[1]&&seat[1]->isConnected();
  // Keep the prior OTA slot rollbackable until both paired pads and the cart link work.
  if (WiFi.status() != WL_CONNECTED || !bothPadsConnected || !net.ok) { otaHealthyAt=0; return; }
  if (!otaHealthyAt) otaHealthyAt=now;
  if (now-otaHealthyAt < 15000 || (otaRetryAt && now-otaRetryAt < 5000)) return;
  otaRetryAt=now;
  const esp_err_t err=esp_ota_mark_app_valid_cancel_rollback();
  if (err==ESP_OK) { otaAccepted=true; Serial.println("GBOTA valid: Wi-Fi stable and cart link checked when pads are up"); }
  else Serial.printf("GBOTA validation pending err=%d\n",(int)err);
}

void setup() {
  Serial.begin(115200);
  gameBridgeSetupStarted=true;
  menuBoot=esp_random();
  prefs.begin("gb", false);
  ssid = prefs.getString("ssid", "HBNF-Cart"); psk = prefs.getString("psk", ""); upKey = prefs.getString("key", "");
  loadSeats();
  Serial.printf("\nGBREADY %s %d\n", GB_VERSION, psk.length() ? 1 : 0);
  esp_ota_img_states_t otaState;
  const esp_err_t otaStateErr=esp_ota_get_state_partition(esp_ota_get_running_partition(),&otaState);
  otaPending=otaStateErr==ESP_OK && otaState==ESP_OTA_IMG_PENDING_VERIFY;
  if (otaPending) Serial.println("GBOTA awaiting Wi-Fi and cart health");
  WiFi.mode(WIFI_STA); WiFi.setHostname("hbnf-gamebridge"); WiFi.config(kIp, kGw, kMask, kGw); WiFi.setAutoReconnect(true);
  WiFi.onEvent(onWiFiEvent);
  if (psk.length()) WiFi.begin(ssid.c_str(), psk.c_str());
  BP32.setup(&onConnected, &onDisconnected);
  BP32.enableVirtualDevice(false);
  BP32.enableNewBluetoothConnections(true);
  const char* hk[] = {"X-K"}; web.collectHeaders(hk, 1);
  web.on("/s", HTTP_GET, handleStatus);
  web.on("/swap", HTTP_GET, handleSwap);
  web.on("/buzz", HTTP_GET, handleBuzz);
  web.on("/forget", HTTP_POST, handleForget);
  if (upKey.length() >= 16) updater.setup(&web, "/update", "gb", upKey.c_str());
  web.onNotFound([]() { cors(); web.send(404, "text/plain", ""); });
  web.begin();
}

static uint32_t lastFrame = 0, lastBanner = 0;
void loop() {
  BP32.update();
  serialPoll();
  const uint32_t now = millis();
  if (!psk.length() && now - lastBanner > 2000) { lastBanner = now; Serial.printf("GBREADY %s 0\n", GB_VERSION); }
  // hasData() is true only during the BP32.update() iteration that received a
  // report. Treating it as connection state resets menu edge tracking between
  // reports. Controller values remain current between reports, so use the
  // persistent Bluetooth link state here.
  const bool conn[2] = {seat[0] && seat[0]->isConnected(), seat[1] && seat[1]->isConnected()};
  if (now - lastFrame >= 16) {
    lastFrame = now;
    gb::Snap s[2];
    for (int i = 0; i < 2; i++) if (conn[i]) s[i] = snapOf(seat[i]);
    menu.frame(net.ok&&bridge.S.s==0,conn,s,now);
    bridge.frame(conn, s, (double)now);
    const bool shortcutReady=WiFi.status()==WL_CONNECTED&&net.ok&&now-net.lastApply<=2000u;
    gb::Shortcut chosen=gb::Shortcut::None;
    for(uint8_t i=0;i<2;i++)chosen=gb::prioritize(chosen,shortcuts[i].frame(shortcutReady&&conn[i],bridge.S.s==0,s[i],now));
    if(chosen==gb::Shortcut::AllOff||chosen==gb::Shortcut::Resume)net.powerPending.push(chosen,now);
    else if(menu.active(now)&&chosen==gb::Shortcut::Arcade)menu.push('x',now);
    else if(menu.active(now)&&chosen==gb::Shortcut::Scores)menu.push('y',now);
  }
  const bool active = WiFi.status() == WL_CONNECTED && (conn[0] || conn[1]);
  if (WiFi.status() == WL_CONNECTED) net.pump(millis(), active, bridge.ours() && bridge.S.s >= 2);
  else net.reset();
  acceptOtaWhenHealthy(millis());
  {  // vibration from the cart status (same events as the phone sound and haptics)
    gb::Buzz bz[2]; const uint32_t t = millis();
    if (rumble.step(bridge.S, bridge.ours(), (double)t, bz))
      for (int k = 0; k < 2; k++) if (bz[k].n) buzz(gb::seatOfSlot(k, bridge.S.n >= 2, conn), bz[k], t);
    rumblePump(t);
  }
  web.handleClient();
  delay(1);
}
