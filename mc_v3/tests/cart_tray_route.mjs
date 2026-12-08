// Focused regression for the Cart tray destination on Arcade and other hosts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../site/me.js', import.meta.url), 'utf8');
const match = source.match(/var CARTURL=(cartLan\?[^;]+);/);
assert.ok(match, 'production Cart tray URL expression exists');

function destination(hostname, protocol = 'http:') {
  const context = { location: { hostname, protocol }, cartLan: hostname === '192.168.77.1' };
  return vm.runInNewContext(match[1], context);
}

assert.equal(destination('arcade.hbnightflyers.com'), '/index.html', 'Cart Wi-Fi Arcade uses its same-origin local Cart route');
assert.equal(destination('192.168.77.1'), '/mission-control-local/index.html', 'direct LAN Cart route is preserved');
assert.equal(destination('arcade.hbnightflyers.com', 'https:'), 'https://control.hbnightflyers.com/', 'public HTTPS Arcade behavior is preserved');
assert.equal(destination('hbnightflyers.com'), 'https://control.hbnightflyers.com/', 'other HBNF pages retain the public Cart destination');
assert.equal(destination('control.hbnightflyers.com'), 'https://control.hbnightflyers.com/', 'Cart host behavior is unchanged');
console.log('PASS: Cart tray routes to local Cart on HTTP Arcade; all other destinations preserved');
