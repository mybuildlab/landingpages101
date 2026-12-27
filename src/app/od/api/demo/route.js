import { submitDemoLead } from "../../services/demo-lead.service";

const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

function allowAttempt(request) {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (attempts.get(address) || []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= MAX_ATTEMPTS) {
    attempts.set(address, recent);
    return false;
  }
  recent.push(now);
  attempts.set(address, recent);
  if (attempts.size > 2000) {
    for (const [key, times] of attempts) {
      if (!times.some((time) => now - time < WINDOW_MS)) attempts.delete(key);
    }
  }
  return true;
}

export async function POST(request) {
  const requestUrl = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).origin !== requestUrl.origin) {
        return json({ success: false, message: "Request could not be accepted." }, 403);
      }
    } catch {
      return json({ success: false, message: "Request could not be accepted." }, 403);
    }
  }

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return json({ success: false, message: "Request could not be accepted." }, 403);
  }
  if (Number(request.headers.get("content-length") || 0) > 16000) {
    return json({ success: false, message: "Request is too large." }, 413);
  }
  if (!allowAttempt(request)) {
    return json({ success: false, message: "Please wait a little before trying again." }, 429);
  }

  let input;
  try {
    input = await request.json();
  } catch {
    return json({ success: false, message: "Please submit the form again." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return json({ success: false, message: "Please submit the form again." }, 400);
  }
  if (typeof input.leave_blank_hp === "string" && input.leave_blank_hp.trim()) {
    console.warn("OmniDue demo request skipped by honeypot field");
    return json({ success: false, message: "Please try submitting your request again." }, 400);
  }

  try {
    const result = await submitDemoLead(input);
    if (result.error) return json({ success: false, message: result.error }, 400);
    return json({ success: true, message: "Demo request received." }, 201);
  } catch (error) {
    console.error("OmniDue demo request could not be saved", error?.code || "DATABASE_ERROR");
    return json({ success: false, message: "We could not save your request right now. Please try again shortly." }, 503);
  }
}
