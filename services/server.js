import { active, identity, publishableKey } from "./clerk.js";
import { createAdapter } from "@socket.io/redis-adapter";
import { cache } from "./store.js";
import express from "express";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { Server } from "socket.io";
import {
  get,
  remove,
  users,
  history,
  add,
  read,
  rename,
  distributed,
} from "./store.js";
const preview = process.env.CHATTR_PREVIEW === "1";
if (preview && (!publishableKey || !process.env.CLERK_ORIGINS && !process.env.RENDER_EXTERNAL_URL)) {
  throw Error("Public previews require Clerk and an allowed origin");
}
const app = express(),
  server = createServer(app);
const io = new Server(server, {
  allowRequest: (req, cb) =>
    cb(
      null,
      !req.headers.origin ||
        new URL(req.headers.origin).host === req.headers.host,
    ),
});
if (distributed) {
  const sub = cache.duplicate();
  sub.on("error", console.error);
  await sub.connect();
  io.adapter(createAdapter(cache, sub));
}
async function online() {
  const sockets = await io.fetchSockets();
  return [...new Set(sockets.map((s) => s.data.id))];
}
function presence() {
  online()
    .then((ids) => io.emit("online", ids))
    .catch(console.error);
}

function sessionKey(req) {
  return (
    "session:" +
    (req.headers.cookie?.match(/(?:^|; *)sid=([a-f0-9-]+)/)?.[1] || "")
  );
}
app.use(express.static("dist"), express.json({ limit: "3mb" }));
app.get("/sign-up", (req, res) => res.sendFile("index.html", { root: "dist" }));
app.use("/api", (req, res, next) => {
  if (req.method !== "GET" && !req.is("application/json"))
    return res.sendStatus(415);
  res.set("Cache-Control", "no-store");
  next();
});
app.get("/api/provider", (req, res) => res.json({ publishableKey }));
if (!distributed && !publishableKey)
  app.use("/api/auth", (await import("./auth.js")).auth);
app.use("/api", async (req, res, next) => {
  req.user = publishableKey
    ? await identity(req.get("authorization")?.match(/^Bearer (.+)$/)?.[1])
    : await get(sessionKey(req));
  if (!req.user) return res.sendStatus(401);
  next();
});
app.get("/api/state", async (req, res) =>
  res.json({
    id: req.user.id,
    email: req.user.email,
    people: await users(),
    messages: await history(req.user.id),
    online: await online(),
  }),
);
app.post("/api/logout", async (req, res) => {
  const key = publishableKey ? "clerk:" + req.user.sid : sessionKey(req);
  await remove(key);
  io.in(key).disconnectSockets();
  res.clearCookie("sid").json({});
});
app.post("/api/profile", async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name || name.length > 40)
    return res.status(400).send("Use 1–40 characters.");
  await rename(req.user.id, name);
  io.emit("people", await users());
  res.json({});
});
app.post("/api/:action", async (req, res) => {
  const { to, text = "", image = "" } = req.body,
    from = req.user.id;
  if (from === to || !(await users()).some((u) => u.id === to))
    return res.sendStatus(400);
  const room = io.to(from).to(to);
  if (req.params.action === "read") {
    await read(to, from);
    room.emit("read", { from: to, to: from });
    return res.json({});
  }
  if (
    req.params.action !== "send" ||
    typeof text !== "string" ||
    typeof image !== "string" ||
    text.length > 4000 ||
    (!text.trim() && !image) ||
    (image &&
      !/^data:image\/(png|jpeg|webp|gif);base64,[a-zA-Z0-9+/]+=*$/.test(image))
  )
    return res.status(400).send("Invalid message.");
  const m = {
    id: randomUUID(),
    from,
    to,
    text: text.trim(),
    image,
    time: Date.now(),
    seen: false,
  };
  await add(m);
  room.emit("message", m);
  res.json(m);
});
io.use(async (socket, next) => {
  try {
    socket.key = sessionKey(socket.request);
    socket.user = publishableKey
      ? await identity(socket.handshake.auth?.token)
      : await get(socket.key);
    if (publishableKey && socket.user) socket.key = "clerk:" + socket.user.sid;
    next(socket.user ? undefined : Error("Sign in"));
  } catch (err) {
    next(err);
  }
});
io.on("connection", (socket) => {
  const { id } = socket.user;
  socket.join([id, socket.key]);
  socket.data.id = id;
  presence();
  users()
    .then((list) => io.emit("people", list))
    .catch(console.error);
  const timer = setInterval(async () => {
    try {
      const valid = publishableKey
        ? await active(socket.user.sid, socket.user.subject)
        : await get(socket.key);
      if (!valid) socket.disconnect();
    } catch {
      socket.disconnect();
    }
  }, 60000);
  socket.on("typing", (to) => {
    if (typeof to === "string" && /^[a-f0-9-]{36}$/.test(to))
      socket.to(to).emit("typing", id);
  });
  socket.on("disconnect", () => {
    clearInterval(timer);
    presence();
  });
});
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).send("Request failed. Please try again.");
});
server.listen(
  process.env.PORT || 3000,
  distributed || (preview && process.env.RENDER_EXTERNAL_URL) ? "0.0.0.0" : "127.0.0.1",
  () => console.log("Chattr ready"),
);
