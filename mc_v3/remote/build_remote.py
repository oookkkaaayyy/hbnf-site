# Builds site/cart.remote.js from site/cart.js: replaces the local HTTP transport with the relay transport.
s=open('site/cart.js').read()
a=s.index('var fails=0,lastId=0;')
b=s.index('var tp={},tt=0;')
new='''var rev=0,fails=0;
C.poll=function(){if(C.polling)return;C.polling=true;
 xhr("GET","/api/watch?rev="+rev,undefined,32000).then(function(r){fails=0;if(typeof r.rev==="number")rev=r.rev;if(r.online&&r.state){C.identity=true;accept(r.state);setLink("ok")}else{C.identity=false;setLink("offline")}})
 .catch(function(e){if(++fails>=2){C.identity=false;setLink("offline")}})
 .then(function(){C.polling=false;if(!document.hidden)setTimeout(C.poll,fails?1500:0)})};
C.start=function(){if(C.timer)return;C.timer=1;C.poll();document.addEventListener("visibilitychange",function(){if(!document.hidden)C.poll()});window.addEventListener("pageshow",C.poll);window.addEventListener("online",C.poll)};
C.post=function(patch){if(!C.ready)return Promise.reject(new Error("Not connected"));
 return xhr("POST","/api/cmd",JSON.stringify({patch:patch}),9000).then(function(r){if(r&&r.state&&r.state.HBNF){if(typeof r.rev==="number")rev=r.rev;accept(r.state)}return r.state})};
'''
s=s[:a]+new+s[b:]
s=s.replace('x.timeout=timeout||2500;','x.timeout=timeout||2500;x.withCredentials=true;')
open('site/cart.remote.js','w').write(s)
