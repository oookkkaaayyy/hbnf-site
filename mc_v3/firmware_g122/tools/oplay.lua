-- oplay.lua pkts.bin out.log : pace HBF2 packets (89 B, 43.07/s) to the Elite from the Opal and log HBNF.audio.lay at ~5 Hz
local socket = require("socket"); local http = require("socket.http")
local f = assert(io.open(arg[1], "rb")); local data = f:read("*a"); f:close()
local n = math.floor(#data / 89); local u = assert(socket.udp()); u:setpeername("192.168.77.10", 21400)
local log = assert(io.open(arg[2], "w")); local t0 = socket.gettime(); log:write(string.format("START %.3f %d\n", t0, n))
local nextPoll = t0
http.TIMEOUT = 0.15
for i = 0, n - 1 do
  local due = t0 + i * 512 / 22050
  while true do
    local now = socket.gettime()
    if now >= nextPoll then
      nextPoll = now + 0.2
      local b = http.request("http://192.168.77.10/json/state")
      if b then local s = b:find('"lay":', 1, true); if s then local e = b:find('}', s, true); log:write(string.format("%.3f %s\n", socket.gettime() - 0, b:sub(s + 6, e))) end end
    end
    local d = due - socket.gettime(); if d <= 0 then break end
    socket.sleep(math.min(d, 0.005))
  end
  u:send(data:sub(i * 89 + 1, i * 89 + 89))
end
log:write(string.format("END %.3f\n", socket.gettime())); log:close()
