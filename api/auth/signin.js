import { connectToDatabase } from "../../lib/db.js";
import {
  readJsonBody,
  sendError,
  sendJson,
  methodNotAllowed,
} from "../../lib/http.js";
import {
  signToken,
  validateEmail,
  validatePassword,
} from "../../lib/auth.js";
import { authenticateUser, isUserApproved, toPublicUser } from "../../lib/users.js";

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
    const user = await authenticateUser(db, body.email, body.password);

    if (!user) {
      return sendError(res, 401, "Invalid email or password.");
    }

    if (!isUserApproved(user)) {
      return sendError(
        res,
        403,
        "Your account is pending admin approval.",
        "NOT_APPROVED"
      );
    }

    const token = signToken(user);

    return sendJson(res, 200, {
      token,
      user: toPublicUser(user),
    });
  } catch (error) {
    return sendError(res, 500, error.message || "Could not sign in.");
  }
}
