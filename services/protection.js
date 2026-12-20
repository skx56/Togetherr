import { randomUUID } from "node:crypto";
import { cache, distributed } from "./store.js";

const siteKey = process.env.TURNSTILE_SITE_KEY || "";
const secret = process.env.TURNSTILE_SECRET_KEY || "";
const hostname = process.env.TURNSTILE_HOSTNAME;
const localOnly = !distributed || process.env.SMTP_URL === "smtp://inbox:1025";
if (
  Boolean(siteKey) !== Boolean(secret) ||
  (!process.env.VITE_CLERK_PUBLISHABLE_KEY &&
    !secret &&
    (!localOnly ||
      process.env.NODE_ENV === "production" ||
      process.env.SECURE_COOKIE === "true"))
)
  throw Error(
    "Configure both Turnstile keys before enabling external mail or production.",
  );
export function config(req, res) {
  res.json({ siteKey });
}

export async function captcha(req, res, next) {
  if (!secret) return next();
  const response = req.body.captcha;
  if (typeof response !== "string" || !response || response.length > 2048)
    return res.status(403).send("Complete the security check.");
  try {
    const result = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        body: new URLSearchParams({ secret, response, remoteip: req.ip }),
        signal: AbortSignal.timeout(5000),
      },
    );
    if (!result.ok) throw Error("Siteverify unavailable");
    const check = await result.json();
    if (!check.success || (hostname && hostname !== check.hostname))
      return res.status(403).send("Security check failed. Try again.");
  } catch {
    return res
      .status(503)
      .send("Security check unavailable. Try again shortly.");
  }
  next();
}

// Check both rolling windows and reserve the resend cooldown atomically.
const reserve = `
local now = tonumber(ARGV[1])
local wait = 0
for i=1,2 do
 redis.call('ZREMRANGEBYSCORE',KEYS[i],'-inf',now-900000)
 if redis.call('ZCARD',KEYS[i]) >= 5 then
   local oldest = redis.call('ZRANGE',KEYS[i],0,0,'WITHSCORES')
   wait = math.max(wait,tonumber(oldest[2])+900000-now)
 end
end
if KEYS[3] then wait=math.max(wait,redis.call('PTTL',KEYS[3])) end
if wait>0 then return wait end
for i=1,2 do
 redis.call('ZADD',KEYS[i],now,ARGV[2])
 redis.call('EXPIRE',KEYS[i],900)
end
if KEYS[3] then redis.call('SET',KEYS[3],'1','EX',30) end
return 0`;
const buckets = new Map();
export async function limit(req, res, next) {
  const group = req.issue ? "send" : "login";
  const keys = [
    "limit:" + group + ":ip:" + req.ip,
    "limit:" + group + ":email:" + req.email,
  ];
  const now = Date.now();
  let wait = 0;
  if (cache) {
    if (req.issue) keys.push("cooldown:" + req.email);
    wait = await cache.eval(reserve, {
      keys,
      arguments: [String(now), randomUUID()],
    });
  } else {
    const windows = keys.map((k) =>
      (buckets.get(k) || []).filter((t) => now - t < 900000),
    );
    for (const times of windows)
      if (times.length >= 5) wait = Math.max(wait, times[0] + 900000 - now);
    if (req.issue && windows[1].length)
      wait = Math.max(wait, windows[1].at(-1) + 30000 - now);
    if (!wait) keys.forEach((key, i) => buckets.set(key, [...windows[i], now]));
  }
  if (wait > 0) {
    const seconds = Math.ceil(wait / 1000);
    return res
      .set("Retry-After", String(seconds))
      .status(429)
      .send("Try again in " + seconds + " seconds.");
  }
  next();
}
