import { connectToDatabase } from "../../lib/db.js";
import {
  getBearerToken,
  sendError,
  sendJson,
  methodNotAllowed,
} from "../../lib/http.js";
import { verifyToken } from "../../lib/auth.js";
import { findUserById, isUserApproved, toPublicUser } from "../../lib/users.js";

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return methodNotAllowed(res, ["GET"]);
  }

  try {
    const token = getBearerToken(req);
    if (!token) {
      return sendError(res, 401, "Missing authorization token.");
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      return sendError(res, 401, "Invalid or expired session.");
    }

    const { db } = await connectToDatabase();
    const user = await findUserById(db, payload.sub);

    if (!user) {
      return sendError(res, 401, "User not found.");
    }

    if (!isUserApproved(user)) {
      return sendError(
        res,
        403,
        "Your account is pending admin approval.",
        "NOT_APPROVED"
      );
    }

    return sendJson(res, 200, {
      user: toPublicUser(user),
    });
  } catch (error) {
    return sendError(res, 500, error.message || "Could not load profile.");
  }
}
