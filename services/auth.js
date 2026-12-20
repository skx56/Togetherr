import express from "express";
import { randomInt, randomUUID } from "node:crypto";
import { distributed, set, consume, login } from "./store.js";
import { queue } from "./queue.js";
import { captcha, limit, config } from "./protection.js";
const channel = distributed ? await queue() : null;
export const auth = express.Router();
if (process.env.VITE_CLERK_PUBLISHABLE_KEY)
  auth.use((req, res) => res.sendStatus(404));
auth.get("/config", config);
auth.post(
  ["/register", "/send-otp", "/send", "/login", "/verify"],
  (req, res, next) => {
    if (!req.is("application/json") || !req.body) return res.sendStatus(415);
    req.issue = ["/register", "/send-otp", "/send"].includes(
      req.path.toLowerCase().replace(/\/$/, ""),
    );

    const email = String(req.body.email).trim().toLowerCase();
    if (
      !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) ||
      email.length > 254
    )
      return res.status(400).send("Enter a valid email address.");
    req.email = email;
    next();
  },
  captcha,
  limit,
  async (req, res) => {
    const email = req.email;
    const key = "otp:" + email;
    if (req.issue) {
      const code = String(randomInt(100000, 1000000));

      await set(key, { code, tries: 5, expires: Date.now() + 300000 }, 300);
      if (channel) {
        channel.sendToQueue(
          "codes",
          Buffer.from(JSON.stringify({ email, code })),
          { persistent: true },
        );
        await channel.waitForConfirms();
      } else if (
        process.env.LOCAL_DEMO === "1" &&
        req.socket.remoteAddress === "127.0.0.1" &&
        ["127.0.0.1", "localhost"].includes(req.hostname)
      ) {
        return res.json({ ok: true, demoCode: code });
      } else console.log("Local verification for " + email + ": " + code);
      return res.json({ ok: true });
    }

    const otp = await consume(key);
    if (!otp || otp.code !== req.body.code) {
      if (otp && --otp.tries > 0 && otp.expires > Date.now())
        await set(key, otp, Math.ceil((otp.expires - Date.now()) / 1000));
      return res.status(401).send("Invalid or expired code.");
    }
    const { id } = await login(email);
    const token = randomUUID();
    await set("session:" + token, { id, email }, 604800);
    res
      .cookie("sid", token, {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.SECURE_COOKIE === "true",
        maxAge: 604800000,
      })
      .json({ id });
  },
);
if (process.env.ROLE === "users")
  express()
    .set("trust proxy", 1)
    .use(express.json({ limit: "16kb" }), auth)
    .listen(3001);
