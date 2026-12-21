(function(root){
  "use strict";
  var doc=root.document,client=root.supabase.createClient(root.APP_CONFIG.SUPABASE_URL,root.APP_CONFIG.SUPABASE_ANON_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  function by(id){return doc.getElementById(id)}
  function say(text,error){by("status").textContent=text;by("status").setAttribute("role",error?"alert":"status")}
  function isReviewer(user){var roles=user&&user.app_metadata&&user.app_metadata.roles;return Array.isArray(roles)&&roles.indexOf("hbnf_account_reviewer")>=0}
  function rpcCandidates(){return client.rpc("arcade_account_claim_candidates_v1")}
  function reviewerRequest(session,method,body){
    var headers={"apikey":root.APP_CONFIG.SUPABASE_ANON_KEY,"authorization":"Bearer "+session.access_token};
    if(body)headers["content-type"]="application/json";
    return fetch(root.APP_CONFIG.SUPABASE_URL+"/functions/v1/arcade-account-claim-review",{method:method,headers:headers,body:body?JSON.stringify(body):undefined}).then(function(r){return r.json().then(function(data){if(!r.ok)throw new Error(data.error||"Review request failed");return data})});
  }
  function loadReviewer(session){
    by("reviewerPanel").hidden=false;
    var queue=by("reviewQueue");queue.textContent="Loading reviews…";
    reviewerRequest(session,"GET").then(function(result){
      queue.textContent="";
      var rows=result.claims||[];
      if(!rows.length){queue.textContent="No pending identity reviews.";return}
      rows.forEach(function(claim){
        var row=doc.createElement("div"),detail=doc.createElement("div"),title=doc.createElement("strong"),sub=doc.createElement("small"),actions=doc.createElement("div"),yes=doc.createElement("button"),no=doc.createElement("button");
        row.className="claim-row";actions.className="actions";title.textContent=(claim.arcade_players&&claim.arcade_players.name)||"Player record";sub.textContent="Existing ID "+claim.player_id+" · Account ID "+claim.auth_user_id;
        detail.appendChild(title);detail.appendChild(sub);yes.type="button";yes.textContent="Approve";no.type="button";no.textContent="Reject";no.className="secondary";actions.appendChild(yes);actions.appendChild(no);row.appendChild(detail);row.appendChild(actions);queue.appendChild(row);
        function decide(decision){yes.disabled=true;no.disabled=true;reviewerRequest(session,"POST",{claim_auth_user_id:claim.auth_user_id,decision:decision}).then(function(){row.remove();if(!queue.children.length)queue.textContent="No pending identity reviews.";}).catch(function(err){yes.disabled=false;no.disabled=false;say(err.message,true)})}
        yes.addEventListener("click",function(){decide("approve")});no.addEventListener("click",function(){decide("reject")});
      });
    }).catch(function(err){queue.textContent="Could not load reviews.";say(err.message,true)});
  }
  function loadAccount(session){
    by("signedOut").hidden=true;by("signedIn").hidden=false;
    var user=session.user;var state=by("profileState");state.textContent="Loading profile…";
    Promise.all([
      client.from("arcade_account_claims").select("player_id,status").eq("auth_user_id",user.id).maybeSingle(),
      rpcCandidates()
    ]).then(function(results){
      var cr=results[0],pr=results[1];
      if(cr.error||pr.error)throw cr.error||pr.error;
      var claim=cr.data,candidates=pr.data||[],nameById={};
      candidates.forEach(function(p){nameById[p.player_id]=p.display_name});
      if(!claim){
        state.textContent="Choose the existing player record that is yours. An organizer will verify the match.";
        by("claimForm").hidden=false;
        var select=by("playerChoice");
        candidates.forEach(function(p){var option=doc.createElement("option");option.value=p.player_id;option.textContent=p.display_name;select.appendChild(option)});
      }else if(claim.status==="approved"){
        state.textContent="Your account is linked to "+(nameById[claim.player_id]||"your player record")+".";
        return client.rpc("arcade_account_profile_v1").then(function(profileResult){
          if(profileResult.error)throw profileResult.error;
          var profile=Array.isArray(profileResult.data)?profileResult.data[0]:profileResult.data;
          if(!profile){state.textContent="Your linked player profile is unavailable.";return}
          by("tagEditor").hidden=false;
          by("officialTag").textContent=profile.tag_number?"Current official tag: #"+profile.tag_number:"No current official tag is assigned.";
          if(isReviewer(user)){
            by("tagForm").hidden=false;
            by("tagNumber").value=profile.tag_number||"";
            by("tagForm").onsubmit=function(event){
              event.preventDefault();var tag=Number(by("tagNumber").value);
              if(!Number.isInteger(tag)||tag<1||tag>999999){say("Enter a valid positive tag number.",true);return}
              by("saveTag").disabled=true;
              client.rpc("arcade_account_profile_set_tag_v1",{p_tag_number:tag,p_expected_authority_revision:profile.authority_revision,p_expected_tag_updated_at:profile.tag_updated_at||null}).then(function(saved){
                by("saveTag").disabled=false;
                if(saved.error)throw saved.error;
                if(!saved.data||saved.data.status!=="saved"){
                  say("The tag list changed or that number is already held. Refresh the profile and try again.",true);
                  return;
                }
                return client.rpc("arcade_account_profile_v1").then(function(refreshed){
                  if(refreshed.error)throw refreshed.error;
                  var next=Array.isArray(refreshed.data)?refreshed.data[0]:refreshed.data;
                  if(next){profile=next;by("officialTag").textContent=next.tag_number?"Current official tag: #"+next.tag_number:"No current official tag is assigned.";by("tagNumber").value=next.tag_number||""}
                  say("Official tag saved.",false);
                });
              }).catch(function(){by("saveTag").disabled=false;say("The official tag could not be saved. Please retry.",true)});
            };
          }
        });
      }else if(claim.status==="rejected"){
        state.textContent="The organizer could not verify this player match. Please contact an organizer before submitting another request.";
      }else{
        state.textContent="Your player match is waiting for an organizer to verify it. Your tag and player record have not changed.";
      }
      say("Signed in.",false);
    }).catch(function(){state.textContent="We couldn’t load your profile.";say("Profile unavailable. Please try again.",true)});
    if(isReviewer(user))loadReviewer(session);
  }
  by("signInForm").addEventListener("submit",function(event){
    event.preventDefault();var email=(by("email").value||"").trim();
    by("sendLink").disabled=true;say("Sending your secure sign-in link…",false);
    client.auth.signInWithOtp({email:email,options:{emailRedirectTo:root.location.href}}).then(function(result){
      by("sendLink").disabled=false;
      if(result.error){say("The sign-in link could not be sent. Check the address and try again.",true);return}
      say("Check your email and open the sign-in link on this device.",false);
    }).catch(function(){by("sendLink").disabled=false;say("The sign-in link could not be sent. Please try again.",true)});
  });
  by("claimForm").addEventListener("submit",function(event){
    event.preventDefault();var id=by("playerChoice").value;
    if(!id){say("Choose your existing player record first.",true);return}
    by("requestLink").disabled=true;
    client.auth.getUser().then(function(result){
      if(result.error||!result.data.user)throw new Error("Sign in again to submit your request.");
      return client.from("arcade_account_claims").insert({auth_user_id:result.data.user.id,player_id:id,status:"pending"});
    }).then(function(result){
      by("requestLink").disabled=false;
      if(result.error){say("Your request could not be saved. Please try again.",true);return}
      by("claimForm").hidden=true;by("profileState").textContent="Your player match is waiting for an organizer to verify it. Your tag and player record have not changed.";say("Review requested.",false);
    }).catch(function(err){by("requestLink").disabled=false;say(err.message||"Your request could not be saved.",true)});
  });
  by("signOut").addEventListener("click",function(){client.auth.signOut().then(function(){root.location.reload()})});
  client.auth.getSession().then(function(result){
    if(result.error){say("Could not check your account. Please refresh.",true);return}
    if(result.data.session)loadAccount(result.data.session);
    else{by("signedOut").hidden=false;by("signedIn").hidden=true;say("Sign in to continue.",false)}
  }).catch(function(){say("Could not check your account. Please refresh.",true)});
})(window);
