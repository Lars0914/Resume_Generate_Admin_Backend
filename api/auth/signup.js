import { connectToDatabase } from "../../lib/db.js";
import {
  readJsonBody,
  sendError,
  sendJson,
  methodNotAllowed,
} from "../../lib/http.js";
import { validateEmail, validatePassword } from "../../lib/auth.js";
import {
  createUser,
  ensureUserIndexes,
  findUserByEmail,
  toPublicUser,
} from "../../lib/users.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return methodNotAllowed(res, ["POST"]);
  }

  try {
    const body = readJsonBody(req);
    const emailError = validateEmail(body.email);
    if (emailError) return sendError(res, 400, emailError);

    const passwordError = validatePassword(body.password);
    if (passwordError) return sendError(res, 400, passwordError);

    const { db } = await connectToDatabase();
    await ensureUserIndexes(db);

    const existing = await findUserByEmail(db, body.email);
    if (existing) {
      return sendError(res, 409, "An account with this email already exists.");
    }

    const user = await createUser(db, {
      email: body.email,
      password: body.password,
      name: body.name,
    });

    return sendJson(res, 201, {
      user: toPublicUser(user),
      message:
        "Account created. An admin must approve your account before you can sign in.",
    });
  } catch (error) {
    if (error.code === 11000) {
      return sendError(res, 409, "An account with this email already exists.");
    }

    return sendError(res, 500, error.message || "Could not create account.");
  }
}
