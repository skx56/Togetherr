import express from "express";
import { randomInt, randomUUID } from "node:crypto";
import { distributed, get, set, consume, login } from "./store.js";
import { queue } from "./queue.js";
const channel = distributed ? await queue() : null;
export const auth = express.Router();
auth.post("/:action", async (req, res) => {
  const email = String(req.body.email).trim().toLowerCase();
  if (
    !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email) ||
    email.length > 254
  )
    return res.status(400).send("Enter a valid email address.");
  const key = "otp:" + email;
  if (req.params.action === "send") {
    if (await get("wait:" + email))
      return res
        .status(429)
        .send("Wait 30 seconds before requesting another code.");
    const code = String(randomInt(100000, 1000000));
    await set("wait:" + email, true, 30);
    await set(key, { code, tries: 5, expires: Date.now() + 300000 }, 300);
    if (channel) {
      channel.sendToQueue(
        "codes",
        Buffer.from(JSON.stringify({ email, code })),
        { persistent: true },
      );
      await channel.waitForConfirms();
    } else console.log("Local verification for " + email + ": " + code);
    return res.json({ ok: true });
  }
  if (req.params.action !== "verify") return res.sendStatus(404);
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
});
if (process.env.ROLE === "users")
  express().use(express.json(), auth).listen(3001);
