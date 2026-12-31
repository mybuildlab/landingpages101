import { createCaptchaChallenge } from "../../../lib/captcha";
import { jsonResponse } from "../../../lib/request-guards";

export async function GET() {
  const challenge = createCaptchaChallenge();
  if (!challenge) {
    console.error("OmniDue admin captcha is not configured");
    return jsonResponse({ success: false, message: "The check is not set up yet." }, 503);
  }
  return jsonResponse({ success: true, message: "Check loaded.", data: challenge });
}
