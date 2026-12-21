// Run against a local Clerk development instance only.
import { clerkSetup, setupClerkTestingToken } from "@clerk/testing/playwright";
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
const publishableKey = process.env.VITE_CLERK_PUBLISHABLE_KEY;
const secretKey = process.env.CLERK_SECRET_KEY;
assert.ok(
  publishableKey?.startsWith("pk_test_") && secretKey?.startsWith("sk_test_"),
);
const base = "http://127.0.0.1:3100";
assert.equal(
  (await (await fetch(base + "/api/provider")).json()).publishableKey,
  publishableKey,
);
assert.equal(
  (
    await fetch(base + "/api/state", {
      headers: { Authorization: "Bearer invalid" },
    })
  ).status,
  401,
);
await clerkSetup({ publishableKey, secretKey });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(45000);
  await setupClerkTestingToken({ page });
  await page.goto(
    base + (process.argv.includes("--signup") ? "/sign-up" : "/"),
  );
  await page
    .locator("input:visible")
    .first()
    .fill("chattrqa+clerk_test@example.com");
  await page
    .getByRole("button", { name: /^continue$/i })
    .last()
    .click();
  await page
    .locator(
      "input[autocomplete=one-time-code]:visible, input[inputmode=numeric]:visible",
    )
    .first()
    .focus();
  await page.keyboard.type("424242");
  await expect(page.getByText("Messages", { exact: true })).toBeVisible({
    timeout: 45000,
  });
  await page.getByText("Logout", { exact: true }).click();
  await expect(
    page.getByText("Sign in to Chattr", { exact: true }),
  ).toBeVisible({ timeout: 45000 });
} finally {
  await browser.close();
}
