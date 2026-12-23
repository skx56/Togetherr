import { createClerkClient, verifyToken } from "@clerk/backend";
import { get, set, login } from "./store.js";
const secretKey = process.env.CLERK_SECRET_KEY;
export const publishableKey = process.env.VITE_CLERK_PUBLISHABLE_KEY || "";
if (!!secretKey !== !!publishableKey)
  throw Error("Both Clerk keys are required");
if (secretKey && process.env.LOCAL_DEMO === "1")
  throw Error("Use separate storage for Clerk and demo mode");
const client = secretKey && createClerkClient({ secretKey, publishableKey });
const authorizedParties = (
  process.env.CLERK_ORIGINS ||
  process.env.RENDER_EXTERNAL_URL ||
  "http://127.0.0.1:3100,http://localhost:3100,http://127.0.0.1:3000,http://localhost:3000"
)
  .split(",")
  .map((x) => x.trim());

export async function active(sid, userId) {
  const session = await client.sessions.getSession(sid);
  return session.status === "active" && session.userId === userId;
}
export async function identity(token) {
  if (typeof token !== "string" || !token) return null;
  const claims = await verifyToken(token, {
    secretKey,
    authorizedParties,
  }).catch(() => null);
  if (
    !claims?.sid ||
    !claims.sub ||
    claims.sts === "pending" ||
    !authorizedParties.includes(claims.azp)
  )
    return null;
  const key = "clerk:" + claims.sid;
  const saved = await get(key);
  if (saved?.subject === claims.sub) return saved;
  if (!(await active(claims.sid, claims.sub))) return null;
  const profile = await client.users.getUser(claims.sub);
  const address = profile.primaryEmailAddress;
  if (address?.verification.status !== "verified") return null;
  const email = address.emailAddress.toLowerCase();
  const { id } = await login("clerk:" + claims.sub, email);
  const result = { id, email, subject: claims.sub, sid: claims.sid };
  await set(key, result, 55);
  return result;
}
