local key = KEYS[1]
local limit = tonumber(ARGV[1])
local increment = tonumber(ARGV[2])
local ttl = tonumber(ARGV[3])

local current = tonumber(redis.call("GET", key) or "0")

-- Unlimited mode (limit < 0)
if limit < 0 then
  return {1, current}
end

-- Reject if exceeding limit
if current + increment > limit then
  return {0, current}
end

local newValue = redis.call("INCRBY", key, increment)

-- Ensure TTL is always set
local currentTtl = redis.call("TTL", key)
if currentTtl < 0 then
  redis.call("EXPIRE", key, ttl)
end

return {1, newValue}
