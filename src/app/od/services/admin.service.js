import { listCallBookings, listReviewRequests } from "../repositories/admin.repository";

export async function getAdminOverview() {
  const [calls, requests] = await Promise.all([listCallBookings(), listReviewRequests()]);
  return { calls, requests };
}
