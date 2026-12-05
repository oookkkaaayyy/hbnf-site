#!/usr/bin/env python3
"""Write the cart Wi-Fi credentials and the update key to a freshly flashed GameBridge over USB.
Reads them from the environment (GB_SSID, GB_PSK, GB_KEY) so they never appear in a command line or log.
Usage: provision.py <serial port>"""
import os, sys, time, serial
LOG = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "serial_%s.log" % time.strftime("%Y%m%d_%H%M%S")), "wb")
port = sys.argv[1]; ssid, psk, key = os.environ['GB_SSID'], os.environ['GB_PSK'], os.environ['GB_KEY']
s = serial.Serial(); s.port = port; s.baudrate = 115200; s.timeout = 0.2; s.dtr = False; s.rts = False; s.open()
def wait(token, secs, ping=True):
    end = time.time() + secs; buf = b''; last = 0
    while time.time() < end:
        if ping and time.time() - last > 1: s.write(b'GBPING\n'); last = time.time()
        b = s.read(256); LOG.write(b); LOG.flush(); buf += b
        for ln in buf.split(b'\n'):
            if ln.strip().startswith(token.encode()): return ln.strip().decode(errors='replace')
    return None
r = wait('GBREADY', 20)
if not r: print('PROVISION_FAIL no banner from the board'); sys.exit(2)
s.write(('GBSET\t%s\t%s\t%s\n' % (ssid, psk, key)).encode())
if not wait('GBOK', 5, ping=False): print('PROVISION_FAIL no ack'); sys.exit(3)
r = wait('GBREADY', 15)
if not (r and r.split()[-1] == '1'): print('PROVISION_FAIL board did not keep the credentials'); sys.exit(4)
# boot smoke test: 12 s with Bluetooth and Wi-Fi running; any crash or reset loop fails here, on the Mac, not in the cart
end = time.time() + 12; tail = b''
while time.time() < end:
    b = s.read(512); LOG.write(b); LOG.flush(); tail += b
bad = [k for k in (b'Guru Meditation', b'abort()', b'Backtrace', b'rst:0x', b'Brownout') if k in tail]
if bad: print('BOOT_FAIL', b','.join(bad).decode()); sys.exit(5)
print('PROVISIONED, 12 s boot test clean')
