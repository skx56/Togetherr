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
const online = new Map();
function sessionKey(req) {
  return (
    "session:" +
    (req.headers.cookie?.match(/(?:^|; *)sid=([a-f0-9-]+)/)?.[1] || "")
  );
}
app.use(express.static("dist"), express.json({ limit: "3mb" }));
app.use("/api", (req, res, next) => {
  if (req.method !== "GET" && !req.is("application/json"))
    return res.sendStatus(415);
  res.set("Cache-Control", "no-store");
  next();
});
if (distributed) {
  app.post("/api/auth/:action", async (req, res) => {
    const r = await fetch(
      process.env.USER_URL + "/" + encodeURIComponent(req.params.action),
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body),
      },
    );
    if (r.headers.has("set-cookie"))
      res.set("Set-Cookie", r.headers.get("set-cookie"));
    res
      .status(r.status)
      .type(r.headers.get("content-type"))
      .send(await r.text());
  });
} else app.use("/api/auth", (await import("./auth.js")).auth);
app.use("/api", async (req, res, next) => {
  req.user = await get(sessionKey(req));
  if (!req.user) return res.sendStatus(401);
  next();
});
app.get("/api/state", async (req, res) =>
  res.json({
    ...req.user,
    people: await users(),
    messages: await history(req.user.id),
    online: [...online.keys()],
  }),
);
app.post("/api/logout", async (req, res) => {
  const key = sessionKey(req);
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
    socket.user = await get(socket.key);
    next(socket.user ? undefined : Error("Sign in"));
  } catch (err) {
    next(err);
  }
});
io.on("connection", (socket) => {
  const { id } = socket.user;
  socket.join([id, socket.key]);
  online.set(id, (online.get(id) || 0) + 1);
  const presence = () => io.emit("online", [...online.keys()]);
  presence();
  users()
    .then((list) => io.emit("people", list))
    .catch(console.error);
  const timer = setInterval(async () => {
    if (!(await get(socket.key))) socket.disconnect();
  }, 60000);
  socket.on("typing", (to) => {
    if (online.has(to)) socket.to(to).emit("typing", id);
  });
  socket.on("disconnect", () => {
    clearInterval(timer);
    if (online.get(id) === 1) online.delete(id);
    else online.set(id, online.get(id) - 1);
    presence();
  });
});
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.status || 500).send("Request failed. Please try again.");
});
server.listen(
  process.env.PORT || 3000,
  distributed ? "0.0.0.0" : "127.0.0.1",
  () => console.log("RelayChat ready"),
);
