import { getAvailableSlots } from "../../../services/call-booking.service";
import { jsonResponse } from "../../../lib/request-guards";

export async function GET() {
  try {
    const data = await getAvailableSlots();
    return jsonResponse({ success: true, message: "Available times loaded.", data });
  } catch (error) {
    console.error("OmniDue call slots could not be loaded", error?.message || "DATABASE_ERROR");
    return jsonResponse({ success: false, message: "Available times could not be loaded right now." }, 503);
  }
}
