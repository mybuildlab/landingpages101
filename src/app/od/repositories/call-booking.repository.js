import { db } from "../lib/db";

export async function listBookedSlotStarts(from, to) {
  const result = await db.query(
    `SELECT slot_start
     FROM od_call_bookings
     WHERE slot_start >= $1 AND slot_start < $2`,
    [from, to],
  );

  return result.rows.map((row) => row.slot_start);
}

export async function createCallBooking(booking) {
  const result = await db.query(
    `INSERT INTO od_call_bookings
      (full_name, work_email, slot_start, slot_end, visitor_time_zone, source_path)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, slot_start`,
    [
      booking.fullName,
      booking.workEmail,
      booking.slotStart,
      booking.slotEnd,
      booking.visitorTimeZone,
      booking.sourcePath,
    ],
  );

  return result.rows[0];
}
