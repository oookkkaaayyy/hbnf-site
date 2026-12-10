-- HBNF cart agent: polls the cloud for queued jobs and runs them on the Opal. Secret in /root/hbnf_agent.secret.
local j = require("luci.jsonc")
local KEY = "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC"
local BASE = "https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/"
local function sh(c) local p = io.popen(c .. " 2>/dev/null"); local o = p:read("*a") or ""; p:close(); return o end
local function q(s) return "'" .. s:gsub("'", "'\\''") .. "'" end
local function readf(p) local f = io.open(p); if not f then return nil end; local s = f:read("*a"); f:close(); return s end
local function writef(p, s) local f = io.open(p, "w"); if f then f:write(s); f:close() end end
local function rpc(name)
  local o = sh("curl -s -m 15 -X POST -H 'Content-Type: application/json' -H 'apikey: " .. KEY .. "' -H 'Authorization: Bearer " .. KEY .. "' -d @/tmp/hbnf_rpc.json " .. q(BASE .. name))
  return o ~= "" and j.parse(o) or nil
end
local SECRET = (readf("/root/hbnf_agent.secret") or ""):gsub("%s+", "")
local idle = 0
while true do
  writef("/tmp/hbnf_rpc.json", j.stringify({ p_secret = SECRET, p_info = { uptime = (sh("cut -d. -f1 /proc/uptime")):gsub("%s+", "") } }))
  local r = rpc("hbnf_cart_job_poll_v1")
  local job = type(r) == "table" and type(r.job) == "table" and r.job or nil
  if job then
    idle = 0
    writef("/tmp/hbnf_job.sh", job.cmd)
    local tmo = tonumber(job.tmo) or 60
    sh("(timeout " .. tmo .. " sh /tmp/hbnf_job.sh > /tmp/hbnf_job.out 2>&1; echo $? > /tmp/hbnf_job.rc)")
    local out = readf("/tmp/hbnf_job.out") or ""
    if #out > 50000 then out = out:sub(1, 25000) .. "\n...cut...\n" .. out:sub(-24000) end
    local rc = tonumber((readf("/tmp/hbnf_job.rc") or "1"):match("%d+")) or 1
    writef("/tmp/hbnf_rpc.json", j.stringify({ p_secret = SECRET, p_id = job.id, p_exit = rc, p_out = out }))
    rpc("hbnf_cart_job_done_v1")
  else
    idle = idle + 1
    sh(idle > 60 and "sleep 300" or "sleep 2")
  end
end
