import { sessionCookieHeader } from "../../../lib/admin-auth";
import { isTrustedOrigin, jsonResponse } from "../../../lib/request-guards";

export async function POST(request) {
  if (!isTrustedOrigin(request)) {
    return jsonResponse({ success: false, message: "Request could not be accepted." }, 403);
  }

  return Response.json(
    { success: true, message: "Signed out." },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": sessionCookieHeader("", 0),
      },
    },
  );
}
