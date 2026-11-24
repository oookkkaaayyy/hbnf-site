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
  // browser WITH chrome: inner (visible) sizes after tab bar, address bar, bookmarks bar; -z125 = 125% browser zoom (CSS px shrink)
  'chrome-1440x789': dev(1440, 789, undefined, false), 'chrome-1920x969': dev(1920, 969, undefined, false), 'chrome-1280x720': dev(1280, 720, undefined, false),
  'chrome-1366x657': dev(1366, 657, undefined, false), 'chrome-1024x600': dev(1024, 600, undefined, false), 'chrome-1280x720-z125': dev(1024, 576, undefined, false),
  'chrome-1440x789-z125': dev(1152, 631, undefined, false),
  'ipad-safari-l': dev(1024, 704, UAI), 'ipad-safari-p': dev(768, 924, UAI), 'iphone-safari': dev(390, 664, UAP),
};
// viewports where the main dashboard MUST fit without any scrolling (tablet-sized and up)
for (const k of Object.keys(VIEWPORTS)) VIEWPORTS[k].fit = VIEWPORTS[k].w >= 700 && VIEWPORTS[k].h >= 570;
// quick = every PR and every deploy; full adds the Safari-toolbar and the remaining Pro variants
export const QUICK = ['ipad-mini-p', 'ipad-mini-l', 'ipad-4x3-l', 'ipad-4x3-p', 'ipad-pro11-p', 'ipad-pro129-l', 'iphone-390', 'iphone-360', 'desktop-1440', 'chrome-1440x789', 'chrome-1280x720', 'chrome-1366x657', 'chrome-1024x600', 'chrome-1280x720-z125', 'ipad-safari-l', 'ipad-safari-p', 'iphone-safari'];
export const FULL = Object.keys(VIEWPORTS);
export const IOS = new Set(Object.keys(VIEWPORTS).filter((k) => k.startsWith('ip')));
