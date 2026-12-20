import { MongoClient } from "mongodb";
import { createClient } from "redis";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
export const distributed = !!process.env.MONGO_URL;
let db, cache, local;
const localFile = process.env.CLERK_SECRET_KEY
  ? ".data/clerk.json"
  : process.env.LOCAL_DEMO === "1"
    ? ".data/demo.json"
    : ".data/chat.json";
if (distributed) {
  db = (await new MongoClient(process.env.MONGO_URL).connect()).db();
  cache = createClient({ url: process.env.REDIS_URL });
  cache.on("error", console.error);
  await cache.connect();
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("messages").createIndex({ pair: 1, time: -1 });
} else {
  if (process.env.NODE_ENV === "production")
    throw Error("Production requires MongoDB and Redis");
  fs.mkdirSync(".data", { recursive: true });
  local = fs.existsSync(localFile)
    ? JSON.parse(fs.readFileSync(localFile))
    : { users: [], messages: [] };
}
function save() {
  fs.writeFileSync(localFile + ".tmp", JSON.stringify(local), { mode: 0o600 });
  fs.renameSync(localFile + ".tmp", localFile);
}
const memory = new Map();
export async function set(key, value, ttl) {
  if (cache) return cache.set(key, JSON.stringify(value), { EX: ttl });
  memory.set(key, { value, until: Date.now() + ttl * 1000 });
}
export async function get(key) {
  if (cache) return JSON.parse(await cache.get(key));
  const row = memory.get(key);
  return row?.until > Date.now() ? row.value : null;
}
export async function remove(key) {
  if (cache) return cache.del(key);
  memory.delete(key);
}
export async function consume(key) {
  if (cache) return JSON.parse(await cache.getDel(key));
  const row = memory.get(key);
  memory.delete(key);
  return row?.until > Date.now() ? row.value : null;
}
export async function login(email, displayEmail = email) {
  const user = {
    id: randomUUID(),
    email,
    name: displayEmail.split("@")[0].slice(0, 40),
  };
  if (db)
    return db
      .collection("users")
      .findOneAndUpdate(
        { email },
        { $setOnInsert: user },
        { upsert: true, returnDocument: "after" },
      );
  const old = local.users.find((u) => u.email === email);
  if (old) return old;
  local.users.push(user);
  save();
  return user;
}
export async function users() {
  return db
    ? db
        .collection("users")
        .find({}, { projection: { _id: 0, email: 0 } })
        .toArray()
    : local.users.map(({ name, id }) => ({ name, id }));
}
export async function rename(id, name) {
  if (db) return db.collection("users").updateOne({ id }, { $set: { name } });
  local.users.find((u) => u.id === id).name = name;
  save();
}
export async function history(id) {
  if (db)
    return db
      .collection("messages")
      .find({ $or: [{ from: id }, { to: id }] }, { projection: { _id: 0 } })
      .sort({ time: 1 })
      .toArray();
  return local.messages.filter((m) => m.from === id || m.to === id);
}
export async function add(m) {
  if (db) return db.collection("messages").insertOne({ ...m });
  local.messages.push(m);
  save();
}
export async function read(from, to) {
  if (db)
    return db
      .collection("messages")
      .updateMany({ from, to, seen: false }, { $set: { seen: true } });
  for (const m of local.messages)
    if (m.from === from && m.to === to) m.seen = true;
  save();
}

export { cache };
