#!/usr/bin/lua
-- Offline Stats: saves the live public Stats page, its own files and its data onto the Opal. No second page exists.
-- Usage: hbnf_stats_snapshot.lua [outdir] [force]
local ok, j = pcall(require, "luci.jsonc"); if not ok then j = require("cjson") end
local dec, enc = j.parse or j.decode, j.stringify or j.encode
local OUT = arg[1] or "/www/mission-control-local/stats/snap"
local FORCE = arg[2] == "force"
local SITE = "https://hbnightflyers.com"
local SB = "https://phcpbvuqibyarpfrftgx.supabase.co"
local KEY = "sb_publishable_jc_iBS62kG9OeUNVJalpZQ_-BR9ikSC"
local TMP = "/tmp/hbnf_snap"
local AUTH = "-H 'apikey: " .. KEY .. "' -H 'Authorization: Bearer " .. KEY .. "' "
local function q(s) return "'" .. s:gsub("'", "'\\''") .. "'" end
local function sh(c) local r = os.execute(c); return r == 0 or r == true end
local function read(p) local f = io.open(p, "rb"); if not f then return nil end local s = f:read("*a"); f:close(); return s end
local function write(p, s) local f = assert(io.open(p, "wb")); f:write(s); f:close() end
local function die(m) io.stderr:write("snapshot: " .. m .. "\n"); sh("rm -rf " .. TMP); os.exit(1) end
local function get(url, name, extra)
  local p = TMP .. "/" .. name
  if not sh("curl -sf -m 25 " .. (extra or "") .. "-o " .. q(p) .. " " .. q(url)) then return nil end
  local s = read(p); if not s or #s == 0 then return nil end
  return s
end
sh("rm -rf " .. TMP .. "; mkdir -p " .. TMP .. "/profile " .. TMP .. "/fonts " .. TMP .. "/data " .. TMP .. "/arcade")

-- skip when nothing changed (full refresh at least every 6 hours)
local st = get(SB .. "/rest/v1/league_state?id=eq.1&select=updated_at", "stamp", AUTH) or die("offline")
local old = read(OUT .. "/stamp")
local now = os.time()
if not FORCE and old then
  local s, t = old:match("^(.-)\n(%d+)")
  if s == st and now - tonumber(t) < 21600 then sh("rm -rf " .. TMP); os.exit(0) end
end
os.remove(TMP .. "/stamp")

local html = get(SITE .. "/", "page", "") or die("page")
os.remove(TMP .. "/page")
if not html:find('id="t-season"', 1, true) then die("unexpected page") end

local function need(url, name, extra)
  local s = get(url, name, extra) or die("fetch " .. url)
  if s:match("^%s*<") then die("not the expected file: " .. url) end
  return s
end
for _, f in ipairs({ "hbnf-profile.js", "hbdata.js", "hbstats.js", "hbusers.js", "hbprofile.js", "tagdigits.js", "hbmore.js" }) do
  need(SITE .. "/profile/" .. f, "profile/" .. f)
end
need(SITE .. "/arcade/me.js", "arcade/me.js")
need(SITE .. "/hbnf-bone-ink-logo.png", "hbnf-bone-ink-logo.png")
get(SITE .. "/profile/hbnf-bone-ink-logo.png", "profile/hbnf-bone-ink-logo.png") -- optional
for _, f in ipairs({ "cabin-latin-400.woff2", "cabin-latin-700.woff2" }) do need(SITE .. "/fonts/" .. f, "fonts/" .. f) end

local league = need(SITE .. "/api/public-league", "data/public-league", AUTH)
local state = need(SB .. "/rest/v1/league_state?id=eq.1&select=state_json,updated_at", "data/league_state", AUTH)
need(SB .. "/rest/v1/player_avatars?select=key,thumb,updated_at", "data/player_avatars", AUTH)
local POST = AUTH .. "-H 'Content-Type: application/json' "
for _, f in ipairs({ "arcade_agg", "hbnf_glow_event_public", "hbnf_glow_tag_projection_v1" }) do
  need(SB .. "/rest/v1/rpc/" .. f, "data/" .. f, POST .. "-d '{}' ")
end

-- league names: every player string in the data, resolved by the same database function the pages use
local names, seen = {}, {}
local keys = { partner1=1, partner2=1, name=1, player=1, partners=1, players=1, aceWinner=1, aceWinners=1, tiebreakerWinnerName=1, hbnf_name=1 }
local function add(v)
  for x in (v .. "&"):gmatch("([^&/+,;|]*)[&/+,;|]") do
    x = x:gsub("%s+", " "):gsub("^ ", ""):gsub(" $", "")
    if x ~= "" and #x <= 40 and not seen[x] then seen[x] = true; names[#names + 1] = x end
  end
end
local function walk(o, k, d)
  if d > 12 then return end
  if type(o) == "string" then if keys[k] then add(o) end return end
  if type(o) ~= "table" then return end
  for i, v in pairs(o) do
    if i == "playerAliases" and type(v) == "table" then for a, b in pairs(v) do add(a); if type(b) == "string" then add(b) end end
    elseif i ~= "__backups" then walk(v, type(i) == "number" and k or i, d + 1) end
  end
end
walk(dec(league), "", 0); walk(dec(state), "", 0)
local map = {}
for i = 1, #names, 80 do
  local part = {}; for n = i, math.min(i + 79, #names) do part[#part + 1] = names[n] end
  write(TMP .. "/data/names.req", enc({ p_names = part }))
  local r = dec(need(SB .. "/rest/v1/rpc/hbnf_league_names", "data/names.res", POST .. "--data-binary @" .. TMP .. "/data/names.req "))
  for n, v in ipairs(part) do if type(r[n]) == "string" then map[v] = r[n] end end
end
os.remove(TMP .. "/data/names.req"); os.remove(TMP .. "/data/names.res")
write(TMP .. "/data/names.json", enc(map))

-- the page itself, with only its addresses pointed at the saved copies
local function sub(s, a, b) return (s:gsub(a:gsub("%p", "%%%0"), (b:gsub("%%", "%%%%")))) end
html = html:gsub("<script[^>]-cloudflareinsights[^>]->%s*</script>", "")
html = html:gsub('<script[^>]-src="/hbnf%-main%-cart%-shell[^>]->%s*</script>', "")
html = html:gsub('<script[^>]-src="/glowmap[^>]->%s*</script>', "")
html = html:gsub('<script[^>]-src="/arcade/me%.js"[^>]->%s*</script>', '<script src="arcade/me.js" defer></script>')
html = html:gsub('<script[^>]-src="https://control%.hbnightflyers%.com/board%.js[^"]*"', '<script src="../../board.js"')
for _, a in ipairs({ '"/profile/', '"/fonts/', "'/fonts/", "(/fonts/", '"/hbnf-bone-ink-logo' }) do html = sub(html, a, a:sub(1, 1) .. a:sub(3)) end
local n
html, n = html:gsub("<head>", '<head><script src="../snap.js"></script>', 1)
if n == 0 then html = '<script src="../snap.js"></script>' .. html end
write(TMP .. "/index.html", html)
write(TMP .. "/stamp", st .. "\n" .. now .. "\n")

if not sh("mkdir -p " .. q(OUT) .. " && rm -rf " .. q(OUT .. ".new") .. " && cp -r " .. TMP .. " " .. q(OUT .. ".new") ..
  " && rm -rf " .. q(OUT .. ".old") .. " && mv " .. q(OUT) .. " " .. q(OUT .. ".old") .. " && mv " .. q(OUT .. ".new") .. " " .. q(OUT) ..
  " && rm -rf " .. q(OUT .. ".old")) then die("save") end
sh("rm -rf " .. TMP)
print("snapshot saved")
