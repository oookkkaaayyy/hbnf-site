-- HBNF cart bridge: cloud desired state -> Elite (HTTP), Elite/aux status -> cloud. Runs on the Opal.
local j = require("luci.jsonc")
local KEY = "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC"
local BASE = "https://phcpbvuqibyarpfrftgx.supabase.co/rest/v1/rpc/"
local ELITE, AUX = "192.168.77.10", "192.168.77.11"
local STATE = "/root/hbnf_bridge_state.json"
local VIBES = { chill = 0, mellow = 0, groove = 1, heavy = 2, psychedelic = 3, cosmic = 4, auto = 5 }
local function sh(c) local p = io.popen(c .. " 2>/dev/null"); local o = p:read("*a") or ""; p:close(); return o end
local function q(s) return "'" .. s:gsub("'", "'\\''") .. "'" end
local function get(url) local o = sh("curl -s -m 4 " .. q(url)); return o ~= "" and j.parse(o) or nil end
local function post(url, body, cloud)
  local h = cloud and (" -H 'apikey: " .. KEY .. "' -H 'Authorization: Bearer " .. KEY .. "'") or ""
  return sh("curl -s -m 8 -X POST -H 'Content-Type: application/json'" .. h .. " -d " .. q(body) .. " " .. q(url))
end
local function readf(p) local f = io.open(p); if not f then return nil end; local s = f:read("*a"); f:close(); return s end
local function writef(p, s) local f = io.open(p, "w"); if f then f:write(s); f:close() end end
local function num(v, lo, hi) v = tonumber(v); if not v then return nil end; v = math.floor(v); if v < lo then v = lo elseif v > hi then v = hi end; return v end
local function d(t, ...) for _, k in ipairs({ ... }) do if type(t) ~= "table" then return nil end; t = t[k] end; return t end

local function patch(new, old)
  local h, top = {}, {}
  local function chg(a, b) return j.stringify(a) ~= j.stringify(b) end
  local nv, ov = d(new, "vibeMode") == "auto" and "auto" or d(new, "selectedVibe"), d(old, "vibeMode") == "auto" and "auto" or d(old, "selectedVibe")
  if nv and chg(nv, ov) and VIBES[nv] then h.vibe = VIBES[nv] end
  local m, om = num(d(new, "tuning", "motion"), 0, 100), num(d(old, "tuning", "motion"), 0, 100)
  if m and m ~= om then h.motion = m end
  local a, oa = num(d(new, "tuning", "audioResponse"), 0, 100), num(d(old, "tuning", "audioResponse"), 0, 100)
  if a and a ~= oa then h.audioResponse = a end
  local mb, omb = num(d(new, "devices", "matrix", "brightness"), 0, 255), num(d(old, "devices", "matrix", "brightness"), 0, 255)
  if mb and mb ~= omb then h.matrixBrightness = mb end
  local ab, oab = num(d(new, "devices", "aux", "brightness"), 0, 255), num(d(old, "devices", "aux", "brightness"), 0, 255)
  if ab and ab ~= oab then h.auxBrightness = ab end
  local sc = d(new, "sceneId"); if sc and chg(sc, d(old, "sceneId")) then h.scene = sc end
  if next(h) then top.HBNF = h end
  local pw = d(new, "power"); if pw and pw ~= d(old, "power") then top.on = (pw ~= "off") end
  return top
end

local lastUp
local lastRep
local applied = j.parse(readf(STATE) or "null")
while true do
  local rv = tonumber((post(BASE .. "hbnf_cart_bridge_rev_v1", "{}", true) or ""):match("%-?%d+"))
  local cur = applied and tonumber(applied.revision) or -1
  local ds = nil
  if rv == nil then
    sh("sleep 15")
  elseif (not applied) or rv > cur then
    ds = j.parse(post(BASE .. "hbnf_cart_bridge_desired_v1", "{}", true) or "")
    if type(ds) == "table" then ds.changed = true end
  else
    sh("sleep 10")
  end
  if type(ds) == "table" and ds.state and (ds.changed or not applied) then
    if not applied then applied = { revision = ds.revision, state = ds.state }; writef(STATE, j.stringify(applied))
    elseif tonumber(ds.revision) > tonumber(applied.revision) then
      local t = patch(ds.state, applied.state)
      local ok = true
      if next(t) then ok = post("http://" .. ELITE .. "/json/state", j.stringify(t), false):find('"success":true', 1, true) ~= nil end
      if ok then applied = { revision = ds.revision, state = ds.state }; writef(STATE, j.stringify(applied)) end
    end
  end
  local st, inf = get("http://" .. ELITE .. "/json/state"), get("http://" .. ELITE .. "/json/info")
  local up = d(inf, "uptime")
  if up and (not lastUp or up < lastUp) and applied and applied.state and not (st and st.HBNF and st.HBNF.persist == 1) then
    local t = patch(applied.state, {})
    if next(t) then post("http://" .. ELITE .. "/json/state", j.stringify(t), false) end
  end
  if up then lastUp = up end
  local ast, ainf = get("http://" .. AUX .. "/json/state"), get("http://" .. AUX .. "/json/info")
  local mrep, arep
  if st and st.HBNF then
    local h = st.HBNF
    mrep = { vibe = h.vibe, activeVibe = h.activeVibe, scene = h.scene, motion = h.motion, audioResponse = h.audioResponse,
      matrixBrightness = h.matrixBrightness, auxBrightness = h.auxBrightness, candidate = h.candidate, on = st.on, bri = st.bri,
      fps = d(inf, "leds", "fps"), uptime = d(inf, "uptime"), liveActive = h.liveActive, liveAcePot = h.liveAcePot, bridge = "hbnf-cart-bridge-v1" }
  end
  if ast then arep = { on = ast.on, bri = ast.bri, preset = ast.ps, uptime = d(ainf, "uptime"), rssi = d(ainf, "wifi", "rssi"), bridge = "hbnf-cart-bridge-v1" } end
  if (mrep or arep) and (not lastRep or os.time() - lastRep >= 30) then lastRep = os.time()
    local body = '{"p_matrix":' .. (mrep and j.stringify(mrep) or "null") .. ',"p_aux":' .. (arep and j.stringify(arep) or "null") .. ',"p_applied_revision":' .. tostring(applied and tonumber(applied.revision) or 0) .. '}'
    post(BASE .. "hbnf_cart_bridge_report_v1", body, true)
  end
end
