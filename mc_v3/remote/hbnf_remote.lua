-- HBNF remote agent: outbound long-poll to the relay Worker; applies queued patches to the Elite; reports state.
-- Uses the workers.dev address because control.hbnightflyers.com resolves to the Opal itself on the cart Wi-Fi.
local j = require("luci.jsonc")
local URL, KEY, ELITE = "https://hbnf-cart-remote.azworker.workers.dev/api/agent", "__KEY__", "192.168.77.10"
local function sh(c) local p = io.popen(c .. " 2>/dev/null"); local o = p:read("*a") or ""; p:close(); return o end
local function q(s) return "'" .. s:gsub("'", "'\\''") .. "'" end
local done, fails = {}, 0
while true do
  local raw = sh("curl -s -m 3 http://" .. ELITE .. "/json/state")
  local ok = raw:find('"HBNF"', 1, true) ~= nil
  local ids = {}
  for _, id in ipairs(done) do ids[#ids + 1] = tostring(id) end
  done = {}
  local body = ok and ('{"state":' .. raw .. ',"done":[' .. table.concat(ids, ",") .. ']}') or ('{"elite":false,"done":[' .. table.concat(ids, ",") .. ']}')
  local f = io.open("/tmp/hbnf_remote_body.json", "w"); f:write(body); f:close()
  local r = sh("curl -s -m 35 -X POST -H 'X-K: " .. KEY .. "' -H 'Content-Type: application/json' --data-binary @/tmp/hbnf_remote_body.json " .. q(URL))
  local d = r ~= "" and j.parse(r) or nil
  if type(d) ~= "table" then fails = fails + 1; sh("sleep " .. (fails > 5 and 10 or 3))
  else
    fails = 0
    for _, c in ipairs(d.cmds or {}) do
      if type(c.patch) == "table" then
        sh("curl -s -m 4 -X POST -H 'Content-Type: text/plain' -d " .. q(j.stringify({ v = true, HBNF = c.patch })) .. " http://" .. ELITE .. "/json/state")
      end
      done[#done + 1] = c.id
    end
  end
end
