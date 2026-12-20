import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { once } from "node:events";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";

test("all auth paths validate Turnstile and share rate limits across aliases", async (t) => {
  process.chdir(mkdtempSync(tmpdir() + "/relay-auth-"));
  Object.assign(process.env, {
    MONGO_URL: "",
    NODE_ENV: "test",
    TURNSTILE_SITE_KEY: "public",
    TURNSTILE_SECRET_KEY: "secret",
    TURNSTILE_HOSTNAME: "example.org",
  });
  const { auth } = await import("../services/auth.js");
  const server = express().use(express.json(), auth).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await once(server, "listening");
  const request = global.fetch;
  const post = (route, captcha, email = "a@example.org") =>
    request("http://127.0.0.1:" + server.address().port + "/" + route, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, captcha }),
    });
  t.mock.method(global, "fetch", async (url, { body }) => {
    assert.equal(
      url,
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    );
    assert.equal(body.get("secret"), "secret");
    const token = body.get("response");
    if (token === "offline") throw Error("offline");
    return Response.json({
      success: token !== "invalid",
      hostname: token === "other" ? "other.org" : "example.org",
    });
  });
  for (const route of ["register", "login", "send-otp", "send", "verify"]) {
    for (const token of [undefined, "invalid", "other"])
      assert.equal((await post(route, token)).status, 403);
  }
  assert.equal((await post("send", "offline")).status, 503);
  assert.equal((await post("register", "valid")).status, 200);
  assert.equal((await post("send-otp", "valid", "A@example.org")).status, 429);
  for (let i = 0; i < 5; i++)
    assert.equal(
      (await post("login", "valid", i + "@example.org")).status,
      401,
    );
  const limited = await post("verify", "valid");
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers.get("retry-after")) > 890);
});
