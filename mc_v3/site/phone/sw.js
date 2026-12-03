/* Arcade service worker: notifications only. No fetch handler, so nothing is cached or intercepted.
   Pushes carry no data; the worker asks what is newest for this subscription. */
var SB='https://phcpbvuqibyarpfrftgx.supabase.co',KEY='sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC';
var GAME={snake:'Snake',pong:'Pong',breakout:'Breakout',tetris:'Tetris',flappy:'Flappy',invaders:'Invaders',frogger:'Frogger',maze:'Night Maze',racer:'Grand Prix',four:'Connect Four',dino:'Dino Run',tron:'Tron',hockey:'Air Hockey',putt:'Putting',lander:'Lunar Lander'};
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
function show(j){var body=j&&j.code?(j.kind==='new'?j.name+' challenged you':j.name+' played')+' · '+(GAME[j.game]||j.game):'Challenge update';
 return self.registration.showNotification('Arcade',{body:body,tag:'ch-'+((j&&j.code)||'x'),data:{code:(j&&j.code)||null},icon:'/apple-touch-icon.png'})}
self.addEventListener('push',function(e){e.waitUntil(self.registration.pushManager.getSubscription().then(function(s){
 return fetch(SB+'/rest/v1/rpc/arcade_push_peek',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_endpoint:s.endpoint})}).then(function(r){return r.json()})}).then(show,function(){return show(null)}))});
self.addEventListener('notificationclick',function(e){e.notification.close();var code=e.notification.data&&e.notification.data.code;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(a){if(a.length){a[0].postMessage({code:code});return a[0].focus()}return self.clients.openWindow(code?'/?c='+code:'/')}))});
