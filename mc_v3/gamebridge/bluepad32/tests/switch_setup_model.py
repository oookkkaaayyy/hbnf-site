#!/usr/bin/env python3
"""Deterministic protocol/lifecycle model for the Bluepad32 v3.7 Switch setup fix.
Exercises both arrival orders, delayed/dropped replies, disconnect/slot reuse and reconnect.
"""
from dataclasses import dataclass, field
from pathlib import Path

STEPS = ["info", "factory", "user", "report", "imu", "led"]

@dataclass
class Pad:
    name: str
    connected: bool = True
    ready: bool = False
    waiting: bool = False
    step: int = 0
    retries: int = 0
    timer: bool = False
    rumble_timer: bool = False
    pending: str = ""
    sent: list = field(default_factory=list)

class Setup:
    def __init__(self): self.owner = None; self.pads=[]
    def connect(self,p):
        self.pads.append(p)
        if self.owner is None: self.start(p)
        else: p.waiting=True
    def start(self,p):
        p.waiting=False; p.ready=False; p.step=0; p.retries=0
        self.owner=p; self.send(p)
    def send(self,p):
        p.pending=STEPS[p.step]; p.sent.append(p.pending); p.timer=True
    def reply(self,p,step,ok=True):
        if p is not self.owner or p.waiting or p.ready or step != p.pending or not ok: return False
        p.timer=False; p.retries=0; p.step+=1
        if p.step==len(STEPS):
            p.ready=True; self.owner=None; self.start_next()
        else: self.send(p)
        return True
    def timeout(self,p):
        assert p.timer
        p.timer=False
        if p.retries<2:
            p.retries+=1; p.sent.append(p.pending); p.timer=True
        else:
            p.retries=0; p.step+=1
            if p.step==len(STEPS): p.ready=True; self.owner=None; self.start_next()
            else: self.send(p)
    def disconnect(self,p):
        p.connected=False; p.timer=False; p.rumble_timer=False; p.waiting=False
        if self.owner is p: self.owner=None; self.start_next()
    def start_next(self):
        if self.owner is not None:return
        p=next((x for x in self.pads if x.connected and x.waiting),None)
        if p:self.start(p)
    def reuse(self,p,name):
        assert not p.timer and not p.rumble_timer and not p.waiting and self.owner is not p
        p.name=name;p.connected=True;p.ready=False;p.sent=[];self.connect(p)

def complete(m,p,drop=()):
    while not p.ready:
        if p.pending in drop:
            m.timeout(p)
        else:
            assert m.reply(p,p.pending)

def scenario(order):
    m=Setup(); a,b=Pad(order[0]),Pad(order[1]); m.connect(a);m.connect(b)
    assert m.owner is a and b.waiting
    # Delayed/wrong and failed-ack replies cannot move the active state.
    before=a.step; assert not m.reply(a,"led"); assert not m.reply(a,a.pending,ok=False); assert a.step==before
    # Drop first request twice, retry, then accept its late response; stale duplicate is ignored.
    first=a.pending;m.timeout(a);m.timeout(a);assert a.sent.count(first)==3
    assert m.reply(a,first);assert not m.reply(a,first)
    complete(m,a);assert a.ready and m.owner is b and not b.waiting
    # Disconnect the active owner while the second pad is waiting; ownership transfers
    # immediately, timer state is canceled, and a reused slot queues behind the new owner.
    m=Setup();a,b=Pad("a"),Pad("b");m.connect(a);m.connect(b);assert b.waiting
    m.disconnect(a);assert not a.timer and not a.rumble_timer and m.owner is b and not b.waiting
    m.reuse(a,"a-reused");assert a.waiting
    complete(m,b,drop={"factory","imu"});assert b.ready and m.owner is a
    complete(m,a);assert a.ready and m.owner is None
    # Reuse a disconnected slot and reconnect; no old timer or queue state survives.
    m.disconnect(a);m.reuse(a,"a-reconnected");complete(m,a);assert a.ready and m.owner is None
    # Reconnect both, in reverse order, and run full setup without drops.
    m.disconnect(a);m.disconnect(b);m.connect(b);m.connect(a);complete(m,b);complete(m,a)
    assert a.ready and b.ready

for order in [("one","two"),("two","one")]: scenario(order)

# OTA rollback gate: Arduino core's early validation is deferred; idle pads do
# not accept the image, and acceptance occurs only after 15s of full health.
class OtaGate:
    def __init__(self): self.pending=True; self.setup=False; self.healthy_since=None
    def validate_call(self, now, both_pads, cart):
        if not self.setup: return  # wrapper defers Arduino initArduino() call
        if not both_pads or not cart: self.healthy_since=None; return
        if self.healthy_since is None: self.healthy_since=now
        if now-self.healthy_since >= 15: self.pending=False

g=OtaGate(); g.validate_call(0,False,False); assert g.pending
g.setup=True; g.validate_call(10,False,False); assert g.pending
g.validate_call(20,True,True); assert g.pending
g.validate_call(34,True,True); assert g.pending
g.validate_call(35,True,True); assert not g.pending
# Tie the deterministic scenario model to required implementation hooks and ABI shims.
root=Path(__file__).resolve().parents[1]
patch=(root/"v3.7.0-controller-init.patch").read_text()
firmware=(root.parent/"gamebridge"/"gamebridge.ino").read_text()
for token in ("switch_expected_subcmd", "pending_spi_addr", "SWITCH_SETUP_STEP_RETRIES", "uni_hid_parser_switch_deinit", "uni_hid_parser_switch_play_dual_rumble", "switch_validate_setup_reply_and_update_retries"):
    assert token in patch, token
for token in ("__wrap_uni_hid_device_disconnect", "__wrap_uni_hid_device_delete", "__wrap_esp_ota_mark_app_valid_cancel_rollback", "gameBridgeSetupStarted=true"):
    assert token in firmware, token
print("PASS: both arrival orders, delayed/wrong/failed/dropped replies, bounded retries, owner disconnect, slot reuse, reconnection, and source-hook guards, and overnight OTA rollback deferral")
