-- Usage: lua /root/hbnf_fw.lua <blobname> <nchunks> <sha256> [flash]
-- Downloads a firmware blob staged in Supabase (hbnf_cart_blob_get_v1), verifies sha256, and with "flash" posts it to the Elite (192.168.77.10).
local mime = require("mime")
local function sh(c) local p=io.popen(c) local o=p:read("*a") p:close() return o end
local function readf(p) local f=io.open(p,"r") if not f then return nil end local s=f:read("*a") f:close() return s end
local KEY=(readf("/root/hbnf_agent.lua") or ""):match('local KEY = "([^"]+)"')
local SECRET=(readf("/root/hbnf_agent.secret") or ""):gsub("%s+","")
local name,n,sha,mode=arg[1],tonumber(arg[2]),arg[3],arg[4]
local out=io.open("/tmp/hbnf_fw.bin","wb")
for i=0,n-1 do
  local body='{"p_secret":"'..SECRET..'","p_name":"'..name..'","p_idx":'..i..'}'
  local f=io.open("/tmp/hbnf_fw_req.json","w") f:write(body) f:close()
  local r=sh("curl -s -m 60 -X POST -H 'Content-Type: application/json' -H 'apikey: "..KEY.."' -H 'Authorization: Bearer "..KEY.."' -d @/tmp/hbnf_fw_req.json https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/hbnf_cart_blob_get_v1")
  local b64=r:match('^"(.*)"%s*$')
  if not b64 or #b64==0 then print("chunk "..i.." failed: "..r:sub(1,80)) os.exit(2) end
  for k=1,#b64,4000 do local d=mime.unb64(b64:sub(k,k+3999)) if not d then print("decode failed chunk "..i) os.exit(4) end out:write(d) end
end
out:close()
local got=sh("sha256sum /tmp/hbnf_fw.bin"):match("^(%x+)")
print("sha256 "..tostring(got))
if got~=sha then print("MISMATCH") os.exit(3) end
if mode=="flash" then
  print(sh("curl -s -m 180 -H 'Expect:' -F update=@/tmp/hbnf_fw.bin http://192.168.77.10/update | head -c 120"))
  os.execute("sleep 45")
  print(sh("curl -s -m 8 http://192.168.77.10/json/info | head -c 60"))
end
