import { db } from "../lib/db";

const ROW_LIMIT = 200;

export async function listCallBookings() {
  const result = await db.query(
    `SELECT id, full_name, work_email, slot_start, slot_end, visitor_time_zone, created_at
     FROM od_call_bookings
     ORDER BY slot_start DESC
     LIMIT $1`,
    [ROW_LIMIT],
  );
  return result.rows;
}

export async function listReviewRequests() {
  const result = await db.query(
    `SELECT id, full_name, work_email, source_path, utm_parameters, created_at
     FROM od_demo_leads
     ORDER BY created_at DESC
     LIMIT $1`,
    [ROW_LIMIT],
  );
  return result.rows;
}
