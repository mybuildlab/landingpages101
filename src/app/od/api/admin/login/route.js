import { verifyCaptcha } from "../../../lib/captcha";
import {
  SESSION_MAX_AGE_SECONDS,
  checkAdminCredentials,
  createAdminSessionToken,
  sessionCookieHeader,
} from "../../../lib/admin-auth";
import { createAttemptLimiter, isTrustedOrigin, jsonResponse } from "../../../lib/request-guards";

const allowAttempt = createAttemptLimiter({ windowMs: 15 * 60 * 1000, maxAttempts: 5 });

export async function POST(request) {
  if (!isTrustedOrigin(request)) {
    return jsonResponse({ success: false, message: "Request could not be accepted." }, 403);
  }
  if (!allowAttempt(request)) {
    return jsonResponse({ success: false, message: "Please wait a little before trying again." }, 429);
  }

  let input;
  try {
    input = await request.json();
  } catch {
    return jsonResponse({ success: false, message: "Please check your username and password." }, 400);
  }

  // The check is verified first, so password guesses are only tested after a solved check.
  if (!verifyCaptcha(input?.captchaToken, input?.captchaAnswer)) {
    return jsonResponse({ success: false, message: "That check answer is not correct. Please try the new question." }, 400);
  }

  if (!checkAdminCredentials(input?.username, input?.password)) {
    return jsonResponse({ success: false, message: "Username or password is not correct." }, 401);
  }

  const token = createAdminSessionToken();
  if (!token) {
    console.error("OmniDue admin sign-in is not configured");
    return jsonResponse({ success: false, message: "Admin sign-in is not set up yet." }, 503);
  }

  return Response.json(
    { success: true, message: "Signed in." },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": sessionCookieHeader(token, SESSION_MAX_AGE_SECONDS),
      },
    },
  );
}
