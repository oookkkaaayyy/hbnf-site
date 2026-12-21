(function(root){
  "use strict";
  function labelForClient(details){
    var client=details&&details.client;
    if(typeof client==="string"&&client)return client;
    if(client&&typeof client==="object")return client.name||client.client_name||client.id||"Connected site";
    return "Connected site";
  }
  function scopeText(details){
    var scopes=details&&(details.scopes||details.scope);
    if(Array.isArray(scopes))return scopes.join(", ");
    return typeof scopes==="string"?scopes:"";
  }
  function init(options){
    options=options||{};
    var doc=options.document||root.document;
    var win=options.window||root;
    var client=options.client||((win.supabase&&win.APP_CONFIG)?win.supabase.createClient(win.APP_CONFIG.SUPABASE_URL,win.APP_CONFIG.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}):null);
    var id=new URLSearchParams(win.location.search||"").get("authorization_id");
    var login=doc.getElementById("loginView"),consent=doc.getElementById("consentView"),status=doc.getElementById("status");
    var form=doc.getElementById("loginForm"),email=doc.getElementById("email"),send=doc.getElementById("sendLink");
    var approve=doc.getElementById("approve"),deny=doc.getElementById("deny");
    function say(message,isError){status.textContent=message;status.setAttribute("role",isError?"alert":"status")}
    function busy(value){send.disabled=value;approve.disabled=value;deny.disabled=value}
    function go(url){if(typeof url!=="string"||!url)return false;win.location.href=url;return true}
    function fail(message){busy(false);say(message,true)}
    function showAuthorization(){
      if(!client||!client.auth||!client.auth.oauth)return fail("Sign-in is unavailable right now. Please try again later.");
      client.auth.oauth.getAuthorizationDetails(id).then(function(result){
        if(result.error)return fail("We couldn’t load this sign-in request. Please return to the other site and try again.");
        var details=result.data||{};
        if(details.redirect_url||details.redirectUrl){go(details.redirect_url||details.redirectUrl);return}
        if(!details.authorization_id)return fail("This sign-in request is invalid or has expired.");
        doc.getElementById("clientName").textContent=labelForClient(details);
        doc.getElementById("scopeNames").textContent=scopeText(details);
        login.hidden=true;consent.hidden=false;say("Review the site, then choose Continue or Cancel.",false);
      }).catch(function(){fail("We couldn’t load this sign-in request. Please try again.")});
    }
    function start(){
      if(!id)return fail("This sign-in page needs a valid request from a connected HBNF site.");
      if(!client||!client.auth||!client.auth.getSession)return fail("Sign-in is unavailable right now. Please try again later.");
      client.auth.getSession().then(function(result){
        if(result.error)return fail("We couldn’t check your sign-in. Please try again.");
        if(result.data&&result.data.session)showAuthorization();
        else{login.hidden=false;consent.hidden=true;say("Enter your email to continue.",false)}
      }).catch(function(){fail("We couldn’t check your sign-in. Please try again.")});
    }
    form.addEventListener("submit",function(event){
      event.preventDefault();
      var address=(email.value||"").trim();
      if(!address||!client||!client.auth||!client.auth.signInWithOtp)return fail("Enter a valid email address.");
      busy(true);say("Sending your secure sign-in link…",false);
      client.auth.signInWithOtp({email:address,options:{emailRedirectTo:win.location.href}}).then(function(result){
        if(result.error)return fail("The sign-in link could not be sent. Check the address and try again.");
        busy(false);say("Check your email and open the sign-in link on this device.",false);
      }).catch(function(){fail("The sign-in link could not be sent. Please try again.")});
    });
    approve.addEventListener("click",function(){
      busy(true);say("Signing you in…",false);
      client.auth.oauth.approveAuthorization(id).then(function(result){
        if(result.error)return fail("We couldn’t continue. Please try again.");
        if(!go(result.data&&(result.data.redirect_url||result.data.redirectUrl)))fail("The sign-in service returned no destination.");
      }).catch(function(){fail("We couldn’t continue. Please try again.")});
    });
    deny.addEventListener("click",function(){
      busy(true);say("Canceling…",false);
      client.auth.oauth.denyAuthorization(id).then(function(result){
        if(result.error)return fail("We couldn’t cancel this request. Please close this page.");
        if(!go(result.data&&(result.data.redirect_url||result.data.redirectUrl)))fail("The sign-in service returned no destination.");
      }).catch(function(){fail("We couldn’t cancel this request. Please close this page.")});
    });
    start();
    return {client:client,authorizationId:id};
  }
  root.HBNFOAuthConsent={init:init,labelForClient:labelForClient,scopeText:scopeText};
  if(root.document)init();
})(window);
