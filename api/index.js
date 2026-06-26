import { applyCors, sendJson } from "../lib/http.js";
import { connectToDatabase } from "../lib/db.js";

export default async function handler(req, res) {
  applyCors(res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  try {
    await connectToDatabase();
    return sendJson(res, 200, {
      ok: true,
      service: "resume-generate-api",
      routes: ["/api/auth/signup", "/api/auth/signin", "/api/auth/me"],
    });
  } catch (error) {
    return sendJson(res, 500, {
      ok: false,
      error: error.message || "Server error.",
    });
  }
}
