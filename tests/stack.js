import { io } from "socket.io-client";
import { once } from "node:events";
import test from "node:test";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

test(
  "Compose delivers an OTP via RabbitMQ and Mailpit, creates a Mongo user and accepts a Redis session",
  { skip: !process.env.TEST_STACK },
  async () => {
    const email = "check" + Date.now() + "@example.org";
    const api = (process.env.TEST_ORIGIN || "http://127.0.0.1:3100") + "/api/";
    const inbox = "http://127.0.0.1:8025/api/v1/";
    const post = (action, body) =>
      fetch(api + "auth/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    const sent = await post("send", { email });
    assert.equal(sent.status, 200);
    assert.deepEqual(await sent.json(), { ok: true, delivery: "mailpit" });
    let code;
    for (let i = 0; i < 20 && !code; i++) {
      await delay(500);
      const { messages } = await (await fetch(inbox + "messages")).json();
      const mail = messages.find((m) => m.To.some((t) => t.Address === email));
      if (mail)
        code = (
          await (await fetch(inbox + "message/" + mail.ID)).json()
        ).Text.match(/\d{6}/)[0];
    }
    assert.ok(code);
    const response = await post("verify", { email, code });
    assert.equal(response.status, 200);
    assert.equal((await post("verify", { email, code })).status, 401);
    const cookie = response.headers.get("set-cookie").split(";")[0];
    const state = await (
      await fetch(api + "state", { headers: { cookie } })
    ).json();
    const socket = io(new URL(api).origin, {
      extraHeaders: { Cookie: cookie },
      transports: ["websocket"],
      autoConnect: false,
    });
    try {
      const connected = once(socket, "connect", {
        signal: AbortSignal.timeout(5000),
      });
      socket.connect();
      await connected;
    } finally {
      socket.disconnect();
    }
    assert.equal(state.email, email);
    assert.ok(state.people.some((p) => p.id === state.id));
  },
);
