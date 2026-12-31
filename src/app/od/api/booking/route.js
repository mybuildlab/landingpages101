import { createCallBooking } from "../../services/call-booking.service";
import { createAttemptLimiter, isTrustedOrigin, jsonResponse } from "../../lib/request-guards";

const allowAttempt = createAttemptLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 5 });

export async function POST(request) {
  if (!isTrustedOrigin(request)) {
    return jsonResponse({ success: false, message: "Request could not be accepted." }, 403);
  }
  if (Number(request.headers.get("content-length") || 0) > 16000) {
    return jsonResponse({ success: false, message: "Request is too large." }, 413);
  }
  if (!allowAttempt(request)) {
    return jsonResponse({ success: false, message: "Please wait a little before trying again." }, 429);
  }

  let input;
  try {
    input = await request.json();
  } catch {
    return jsonResponse({ success: false, message: "Please try booking again." }, 400);
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return jsonResponse({ success: false, message: "Please try booking again." }, 400);
  }
  if (typeof input.leave_blank_hp === "string" && input.leave_blank_hp.trim()) {
    console.warn("OmniDue call booking skipped by honeypot field");
    return jsonResponse({ success: false, message: "Please try booking again." }, 400);
  }

  try {
    const result = await createCallBooking(input);
    if (result.conflict) {
      return jsonResponse({ success: false, message: "That time has just been booked. Please choose another time." }, 409);
    }
    if (result.error) return jsonResponse({ success: false, message: result.error }, 400);
    return jsonResponse({ success: true, message: "Call booked.", data: result.booking }, 201);
  } catch (error) {
    console.error("OmniDue call booking could not be saved", error?.message || error?.code || "DATABASE_ERROR");
    return jsonResponse({ success: false, message: "We could not save your booking right now. Please try again shortly." }, 503);
  }
}
