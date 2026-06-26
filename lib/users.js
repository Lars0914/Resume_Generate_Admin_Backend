import {
  hashPassword,
  normalizeEmail,
  publicUser,
  verifyPassword,
  getPasswordHash,
} from "./auth.js";
import { USER_STATUS, isUserApproved } from "./user-status.js";

export { isUserApproved, USER_STATUS };

export async function ensureUserIndexes(db) {
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
}

export async function findUserByEmail(db, email) {
  return db.collection("users").findOne({ email: normalizeEmail(email) });
}

export async function findUserById(db, id) {
  const { ObjectId } = await import("mongodb");
  if (!ObjectId.isValid(id)) return null;
  return db.collection("users").findOne({ _id: new ObjectId(id) });
}

export async function createUser(db, { email, password, name }) {
  const now = new Date();
  const passwordHash = await hashPassword(password);
  const doc = {
    email: normalizeEmail(email),
    passwordHash,
    name: name?.trim() || "",
    status: USER_STATUS.PENDING,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.collection("users").insertOne(doc);
  return { ...doc, _id: result.insertedId };
}

export async function authenticateUser(db, email, password) {
  const user = await findUserByEmail(db, email);
  if (!user) return null;

  const hash = getPasswordHash(user);
  const valid = await verifyPassword(password, hash);
  if (!valid) return null;

  return user;
}

export function toPublicUser(user) {
  return publicUser(user);
}
