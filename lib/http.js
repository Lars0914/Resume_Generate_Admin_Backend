export function applyCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
}

export function sendJson(res, status, body) {
  applyCors(res);
  res.status(status).json(body);
}

export function sendError(res, status, message, code) {
  sendJson(res, status, {
    error: message,
    ...(code ? { code } : {}),
  });
}

export function methodNotAllowed(res, allowed) {
  sendError(res, 405, `Method not allowed. Use ${allowed.join(", ")}.`);
}

export function readJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }

  if (typeof req.body === "string" && req.body.trim()) {
    return JSON.parse(req.body);
  }

  return {};
}

export function getBearerToken(req) {
  const header = req.headers.authorization || req.headers.Authorization;
  if (!header || typeof header !== "string") return null;

  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() || null;
}
