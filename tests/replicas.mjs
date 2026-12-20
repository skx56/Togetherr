// Run inside a chat container on a development stack via stdin.
import { io } from "socket.io-client";
import { resolve4 } from "node:dns/promises";
import { createClient } from "redis";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { once } from "node:events";
const addresses = await resolve4("chat");
assert.ok(addresses.length >= 2);
const redis = await createClient({ url: process.env.REDIS_URL }).connect();
const sockets = [],
  keys = [];
const ids = [randomUUID(), randomUUID()];
const timeout = () => AbortSignal.timeout(10000);
try {
  for (const [index, id] of ids.entries()) {
    const token = randomUUID();
    keys.push("session:" + token);
    await redis.set("session:" + token, JSON.stringify({ id }), { EX: 30 });
    const socket = io("http://" + addresses[index] + ":3000", {
      extraHeaders: { Cookie: "sid=" + token },
      transports: ["websocket"],
      autoConnect: false,
    });
    sockets.push(socket);
    const connected = once(socket, "connect", { signal: timeout() });
    socket.connect();
    await connected;
  }
  const state = await (
    await fetch("http://" + addresses[0] + ":3000/api/state", {
      headers: { Cookie: "sid=" + keys[0].slice(8) },
    })
  ).json();
  assert.ok(ids.every((id) => state.online.includes(id)));
  const event = once(sockets[1], "typing", { signal: timeout() });
  sockets[0].emit("typing", ids[1]);
  assert.deepEqual(await event, [ids[0]]);
  console.log("Presence and typing passed across distinct chat replicas");
} finally {
  sockets.forEach((s) => s.disconnect());
  if (keys.length) await redis.del(keys);
  await redis.quit();
}
