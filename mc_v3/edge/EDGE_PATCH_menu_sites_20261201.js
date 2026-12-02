// Applied to hbnf-edge index.js (version b7ed170d-0903-4fd2-8a3c-5092ecf737c9, 2026-12-01),
// in the final HTML wrapper right after `x=__hbMoreLinks(x);`.
// Loads the shared Sites/profile script on origin pages and hides the retired origin Menu.
// Rollback: hbnf-edge version f63b0a20-e94a-4437-b677-f6187398c383.
if(!x.includes('/arcade/me.js'))x=x.replace('</body>','<script src="/arcade/me.js" defer></script></body>');
x=x.replace('</head>','<style>#mbtn,#msheet{display:none!important}</style></head>');
