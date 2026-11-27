-- HBNF cart telemetry: samples Elite audio/state ~4 Hz, uploads batches only while the cloud flag is on (flag auto-expires).
local j = require("luci.jsonc")
local KEY = "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC"
local URL = "https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/hbnf_cart_telemetry_v1"
local ELITE = "192.168.77.10"
local function sh(c) local p = io.popen(c .. " 2>/dev/null"); local o = p:read("*a") or ""; p:close(); return o end
local function q(s) return "'" .. s:gsub("'", "'\\''") .. "'" end
local function push(rows)
  local o = sh("curl -s -m 8 -X POST -H 'Content-Type: application/json' -H 'apikey: " .. KEY .. "' -H 'Authorization: Bearer " .. KEY .. "' -d " .. q(j.stringify({ p_rows = rows })) .. " " .. q(URL))
  local r = o ~= "" and j.parse(o) or nil
  return type(r) == "table" and r.enabled == true
end
local enabled = false
while true do
  if not enabled then
    enabled = push({})
    if not enabled then sh("sleep 60") end
  else
    local rows = {}
    for i = 1, 20 do
      local o = sh("curl -s -m 2 http://" .. ELITE .. "/json/state")
      local s = o ~= "" and j.parse(o) or nil
      local h = type(s) == "table" and s.HBNF or nil
      if h then
        local a, u = h.audio or {}, h.uv or {}
        rows[#rows + 1] = { t = os.time(), i = i, fft = a.fft, flux = a.flux, musical = a.musical, fluxBpm = a.fluxBpm, vol = a.volume, ing = a.inGain, fsum = a.fsum, mask = h.slowKernelMask, fps = (h.timing or {}).fps,
          lensLum = a.lensLum, dkF = a.dkF, bpm = h.bpm, conf = h.beatConf, k = h.kernel, rim = u.rimOut, bar = u.barOut, allOff = h.allOff }
      end
      sh("usleep 200000 || sleep 1")
    end
    enabled = push(rows)
  end
end
