import assert from "node:assert/strict";
import { test } from "node:test";
import { chromium, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import { mkdtempSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { once } from "node:events";
test(
  "two clients exchange messages and receipts",
  { timeout: 45000 },
  async (t) => {
    const cwd = mkdtempSync(tmpdir() + "/relay-");
    symlinkSync(resolve("dist"), cwd + "/dist", "dir");
    const server = spawn(process.execPath, [resolve("services/server.js")], {
      cwd,
      env: {
        ...process.env,

        PORT: "38576",
        MONGO_URL: "",
        NODE_ENV: "test",
      },
      stdio: ["ignore", "pipe", "inherit"],
    });
    t.after(() => server.kill());
    await once(server.stdout, "data");
    const browser = await chromium.launch({ channel: "chrome" });
    t.after(() => browser.close());
    async function signIn(name, width) {
      const p = await browser.newPage({ viewport: { width, height: 780 } });
      p.setDefaultTimeout(5000);
      p.on("pageerror", console.error);
      await p.goto("http://127.0.0.1:38576");
      await p.getByPlaceholder("Enter your email").fill(name + "@example.org");
      const pending = once(server.stdout, "data");
      await p.getByText("Send Verification Code").click();
      const code = String((await pending)[0])
        .trim()
        .slice(-6);
      assert.match(code, /^\d{6}$/);
      await p.getByLabel("Digit 1").fill(code);
      await p.getByRole("button", { name: "Verify" }).click();
      await p.getByText("Messages", { exact: true }).waitFor();
      return p;
    }
    const a = await signIn("alice", 1280),
      b = await signIn("bob", 390);
    await a.getByLabel("New chat").click();
    await a.getByText("bob", { exact: true }).click();
    await a.getByPlaceholder("Type a message...").fill("Hello!");
    await a.getByLabel("Send", { exact: true }).click();
    await expect(b.locator("nav b")).toHaveText("1");
    await b.locator("nav button").click();
    await expect(a.getByLabel("Seen")).toBeVisible();
    await b.locator("[type=file]").setInputFiles({
      name: "test.png",
      mimeType: "image/png",
      buffer: Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
        "base64",
      ),
    });
    await b.getByLabel("Send", { exact: true }).click();
    await a.getByAltText("Attachment").waitFor();
    await a.reload();
    await a.locator("nav button").click();
    await expect(a.locator(".bubble").first()).toHaveText("Hello!");
    await a.getByText("Profile", { exact: true }).click();
    await a.getByLabel("Display Name").fill("Alice Cooper");
    await a.getByText("Save Changes").click();
    await expect(b.locator(".chat h3")).toHaveText("Alice Cooper");
    await a.getByText("Logout").click();
    await expect(a.getByText("Send Verification Code")).toBeVisible();
  },
);
