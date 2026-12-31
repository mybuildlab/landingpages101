import { createCallBooking as insertCallBooking, listBookedSlotStarts } from "../repositories/call-booking.repository";

// Visitors must book at least this far ahead, so a slot is never offered
// minutes before it starts.
const MIN_NOTICE_MS = 60 * 60 * 1000;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_ZONE_MAX_LENGTH = 64;

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, maxLength);
}

export function isValidTimeZone(timeZone) {
  if (typeof timeZone !== "string" || !timeZone || timeZone.length > TIME_ZONE_MAX_LENGTH) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

function toMinutes(hhmm) {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return hours * 60 + minutes;
}

// Reads the availability settings from the environment file (.env.local).
// Throws if a setting is missing or wrong, so the booking page never offers
// times that were not intended.
export function readBookingConfig(env = process.env) {
  const timeZone = env.booking_time_zone;
  const from = env.booking_available_from;
  const until = env.booking_available_until;
  const slotMinutes = Number(env.booking_slot_minutes);
  const daysAhead = Number(env.booking_days_ahead);

  const valid = isValidTimeZone(timeZone)
    && TIME_PATTERN.test(from || "")
    && TIME_PATTERN.test(until || "")
    && from !== until
    && Number.isInteger(slotMinutes) && slotMinutes >= 5 && slotMinutes <= 240
    && Number.isInteger(daysAhead) && daysAhead >= 1 && daysAhead <= 60;
  if (!valid) {
    throw new Error("booking_settings_invalid");
  }

  return {
    timeZone,
    from,
    until,
    fromMinutes: toMinutes(from),
    untilMinutes: toMinutes(until),
    slotMinutes,
    daysAhead,
  };
}

// Calendar date and clock time of an instant in a given time zone.
function getZoneParts(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type) => Number(parts.find((part) => part.type === type).value);

  return {
    year: read("year"),
    month: read("month"),
    day: read("day"),
    hour: read("hour"),
    minute: read("minute"),
    second: read("second"),
  };
}

// How far a time zone is ahead of UTC at a given instant, in milliseconds.
function zoneOffsetMs(instantMs, timeZone) {
  const wall = getZoneParts(new Date(instantMs), timeZone);
  const wallAsUtc = Date.UTC(wall.year, wall.month - 1, wall.day, wall.hour, wall.minute, wall.second);
  const wholeSecondMs = instantMs - (instantMs % 1000);
  return wallAsUtc - wholeSecondMs;
}

// Converts a wall-clock time in a time zone to a UTC instant in milliseconds.
function zonedTimeToUtc(year, month, day, hour, minute, timeZone) {
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  const firstGuess = wallAsUtc - zoneOffsetMs(wallAsUtc, timeZone);
  return wallAsUtc - zoneOffsetMs(firstGuess, timeZone);
}

// Builds every free slot over the next days. Each day's window starts at
// booking_available_from and ends at booking_available_until. When the end
// time is earlier than the start time (21:00 to 05:00), the window runs into
// the next calendar day.
export function generateSlots(config, now = new Date()) {
  const today = getZoneParts(now, config.timeZone);
  const slotMs = config.slotMinutes * 60 * 1000;
  const earliestStart = now.getTime() + MIN_NOTICE_MS;
  const slots = [];

  for (let dayIndex = 0; dayIndex < config.daysAhead; dayIndex += 1) {
    const day = new Date(Date.UTC(today.year, today.month - 1, today.day + dayIndex));
    const year = day.getUTCFullYear();
    const month = day.getUTCMonth() + 1;
    const date = day.getUTCDate();

    const overnight = config.untilMinutes <= config.fromMinutes;
    const endDay = overnight ? new Date(Date.UTC(year, month - 1, date + 1)) : day;

    const windowStart = zonedTimeToUtc(
      year, month, date,
      Math.floor(config.fromMinutes / 60), config.fromMinutes % 60,
      config.timeZone,
    );
    const windowEnd = zonedTimeToUtc(
      endDay.getUTCFullYear(), endDay.getUTCMonth() + 1, endDay.getUTCDate(),
      Math.floor(config.untilMinutes / 60), config.untilMinutes % 60,
      config.timeZone,
    );

    for (let start = windowStart; start + slotMs <= windowEnd; start += slotMs) {
      if (start >= earliestStart) {
        slots.push({ start, end: start + slotMs });
      }
    }
  }

  return slots;
}

export async function getAvailableSlots(now = new Date()) {
  const config = readBookingConfig();
  const candidates = generateSlots(config, now);
  const publicInfo = {
    timeZone: config.timeZone,
    availableFrom: config.from,
    availableUntil: config.until,
    slotMinutes: config.slotMinutes,
  };

  if (candidates.length === 0) {
    return { ...publicInfo, slots: [] };
  }

  const bookedRows = await listBookedSlotStarts(
    new Date(candidates[0].start),
    new Date(candidates[candidates.length - 1].end),
  );
  const booked = new Set(bookedRows.map((value) => new Date(value).getTime()));

  return {
    ...publicInfo,
    slots: candidates
      .filter((slot) => !booked.has(slot.start))
      .map((slot) => ({
        start: new Date(slot.start).toISOString(),
        end: new Date(slot.end).toISOString(),
      })),
  };
}

// Returns { booking }, { error } for bad input, or { conflict } when someone
// else booked the time first.
export async function createCallBooking(input, now = new Date()) {
  const fullName = cleanText(input.fullName, 120);
  const workEmail = cleanText(input.workEmail, 254).toLowerCase();
  const visitorTimeZone = cleanText(input.visitorTimeZone, TIME_ZONE_MAX_LENGTH);
  const slotStart = cleanText(input.slotStart, 40);

  if (!fullName) {
    return { error: "Please enter your full name." };
  }
  if (!EMAIL_PATTERN.test(workEmail)) {
    return { error: "Please provide a valid email address." };
  }
  if (!isValidTimeZone(visitorTimeZone)) {
    return { error: "Please choose a valid time zone." };
  }

  const requestedMs = Date.parse(slotStart);
  const config = readBookingConfig();
  const slot = Number.isNaN(requestedMs)
    ? undefined
    : generateSlots(config, now).find((candidate) => candidate.start === requestedMs);
  if (!slot) {
    return { error: "Please choose one of the available times." };
  }

  try {
    const row = await insertCallBooking({
      fullName,
      workEmail,
      slotStart: new Date(slot.start),
      slotEnd: new Date(slot.end),
      visitorTimeZone,
      sourcePath: "/od/book",
    });
    return { booking: { id: row.id, slotStart: new Date(slot.start).toISOString() } };
  } catch (error) {
    // 23505 = unique violation on slot_start: someone booked this time first.
    if (error?.code === "23505") return { conflict: true };
    throw error;
  }
}
