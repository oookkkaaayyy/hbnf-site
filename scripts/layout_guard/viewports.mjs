// Device matrix. "safari" variants model the visible area left after Safari's toolbar (the case that cut Mission Control off).
const UAI = 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const UAP = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const dev = (w, h, ua, touch = true) => ({ w, h, ua, touch });
export const VIEWPORTS = {
  'ipad-mini-p': dev(744, 1133, UAI), 'ipad-mini-l': dev(1133, 744, UAI),
  'ipad-mini-p-safari': dev(744, 1010, UAI), 'ipad-mini-l-safari': dev(1133, 680, UAI),
  'ipad-pro11-p': dev(834, 1194, UAI), 'ipad-pro11-l': dev(1194, 834, UAI),
  'ipad-pro129-p': dev(1024, 1366, UAI), 'ipad-pro129-l': dev(1366, 1024, UAI),
  'ipad-4x3-l': dev(1024, 768, UAI), 'ipad-4x3-p': dev(768, 1024, UAI), 'ipad-4x3-l-safari': dev(1024, 690, UAI), 'ipad-4x3-p-safari': dev(768, 940, UAI),
  'iphone-390': dev(390, 844, UAP), 'iphone-360': dev(360, 640, UAP),
  'desktop-1440': dev(1440, 900, undefined, false),
};
// quick = every PR and every deploy; full adds the Safari-toolbar and the remaining Pro variants
export const QUICK = ['ipad-mini-p', 'ipad-mini-l', 'ipad-4x3-l', 'ipad-4x3-p', 'ipad-pro11-p', 'ipad-pro129-l', 'iphone-390', 'iphone-360', 'desktop-1440'];
export const FULL = Object.keys(VIEWPORTS);
export const IOS = new Set(Object.keys(VIEWPORTS).filter((k) => k.startsWith('ip')));
