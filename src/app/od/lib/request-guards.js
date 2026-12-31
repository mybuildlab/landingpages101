// Shared helpers for public OmniDue API routes: JSON responses, same-site
// checks and a simple per-IP attempt limit.

export function jsonResponse(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export function isTrustedOrigin(request) {
  const requestUrl = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== requestUrl.origin) return false;
    } catch {
      return false;
    }
  }
  return request.headers.get("sec-fetch-site") !== "cross-site";
}

export function createAttemptLimiter({ windowMs, maxAttempts }) {
  const attempts = new Map();

  return function allowAttempt(request) {
    const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const recent = (attempts.get(address) || []).filter((time) => now - time < windowMs);
    if (recent.length >= maxAttempts) {
      attempts.set(address, recent);
      return false;
    }
    recent.push(now);
    attempts.set(address, recent);
    if (attempts.size > 2000) {
      for (const [key, times] of attempts) {
        if (!times.some((time) => now - time < windowMs)) attempts.delete(key);
      }
    }
    return true;
  };
}
