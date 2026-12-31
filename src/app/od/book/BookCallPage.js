"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";

const FALLBACK_ZONE = "UTC";

function detectTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || FALLBACK_ZONE;
  } catch {
    return FALLBACK_ZONE;
  }
}

function listTimeZones(detected) {
  const zones = typeof Intl.supportedValuesOf === "function"
    ? Intl.supportedValuesOf("timeZone")
    : [detected];
  return zones.includes(detected) ? zones : [detected, ...zones];
}

// Calendar day of a slot in the chosen time zone, as YYYY-MM-DD.
function dayKey(iso, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(iso));
  const read = (type) => parts.find((part) => part.type === type).value;
  return `${read("year")}-${read("month")}-${read("day")}`;
}

function dayLabel(iso, timeZone) {
  return new Date(iso).toLocaleDateString("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function timeLabel(iso, timeZone) {
  return new Date(iso).toLocaleTimeString("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  });
}

function fullLabel(iso, timeZone) {
  return new Date(iso).toLocaleString("en-US", {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

// "21:00" -> "9:00 PM"
function clockLabel(hhmm) {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return new Date(Date.UTC(2000, 0, 1, hours, minutes)).toLocaleTimeString("en-US", {
    timeZone: "UTC",
    hour: "numeric",
    minute: "2-digit",
  });
}

function subscribeNothing() {
  return () => {};
}

export default function BookCallPage() {
  // The browser's time zone, or the fallback while rendering on the server.
  const browserZone = useSyncExternalStore(subscribeNothing, detectTimeZone, () => FALLBACK_ZONE);
  const [chosenZone, setChosenZone] = useState("");
  const zone = chosenZone || browserZone;
  const [loadStatus, setLoadStatus] = useState("loading");
  const [schedule, setSchedule] = useState(null);
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [formStatus, setFormStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [booked, setBooked] = useState(null);

  async function fetchSlots() {
    const response = await fetch("/od/api/booking/slots", { cache: "no-store" });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.data) {
      throw new Error(result.message || "Available times could not be loaded right now.");
    }
    return result.data;
  }

  function applySlots(request) {
    request.then(
      (data) => {
        setSchedule(data);
        setLoadStatus("ready");
      },
      (error) => {
        setMessage(error.message);
        setLoadStatus("error");
      },
    );
  }

  function refreshSlots() {
    setLoadStatus("loading");
    applySlots(fetchSlots());
  }

  useEffect(() => {
    applySlots(fetchSlots());
  }, []);

  const zones = useMemo(() => listTimeZones(zone), [zone]);

  const days = useMemo(() => {
    const groups = new Map();
    for (const slot of schedule?.slots || []) {
      const key = dayKey(slot.start, zone);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(slot);
    }
    return groups;
  }, [schedule, zone]);

  const dayKeys = [...days.keys()];
  const activeDay = days.has(selectedDay) ? selectedDay : dayKeys[0] || "";
  const visibleSlots = days.get(activeDay) || [];

  function handleZoneChange(event) {
    setChosenZone(event.target.value);
    setSelectedSlot("");
    setSelectedDay("");
  }

  function handleDayChange(event) {
    setSelectedDay(event.target.value);
    setSelectedSlot("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (formStatus === "loading" || !selectedSlot) return;

    setFormStatus("loading");
    setMessage("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());

    try {
      const response = await fetch("/od/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          slotStart: selectedSlot,
          visitorTimeZone: zone,
        }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 409) {
          // Someone else took the time: show the updated list.
          setSelectedSlot("");
          setFormStatus("idle");
          setMessage(result.message);
          refreshSlots();
          return;
        }
        throw new Error(result.message || "We could not save your booking right now. Please try again shortly.");
      }

      setBooked({ label: fullLabel(selectedSlot, zone) });
      setFormStatus("success");
      form.reset();
    } catch (error) {
      setFormStatus("error");
      setMessage(error.message);
    }
  }

  return (
    <main className="od-site book-page">
      <header className="book-header">
        <div className="nav-shell">
          <Link className="brand" href="/od" aria-label="OmniDue home">
            <span className="brand-mark" aria-hidden="true">o</span>
            <span>Omni<span>Due</span></span>
          </Link>
        </div>
      </header>

      <div className="book-main">
        <p className="book-label">BOOK A CALL</p>
        <h1>Book a 20-minute call</h1>
        <p className="book-lead">
          Pick a time that suits you. Times are shown in your time zone.
          {schedule ? ` Call hours: ${clockLabel(schedule.availableFrom)} to ${clockLabel(schedule.availableUntil)} (${schedule.timeZone}).` : null}
        </p>

        {booked ? (
          <div className="signup-success" role="status">
            <span className="signup-success-mark" aria-hidden="true">✓</span>
            <p>Your call is booked for {booked.label}.</p>
            <p className="book-note">Thanks for booking. Please keep this time free.</p>
          </div>
        ) : (
          <>
            <div className="signup-field book-zone">
              <label htmlFor="book-time-zone">Your time zone</label>
              <select id="book-time-zone" value={zone} onChange={handleZoneChange}>
                {zones.map((name) => (
                  <option key={name} value={name}>{name.replace(/_/g, " ")}</option>
                ))}
              </select>
            </div>

            {loadStatus === "loading" ? (
              <p className="book-status" role="status">Loading available times…</p>
            ) : null}

            {loadStatus === "error" ? (
              <p className="signup-message signup-message--error" role="alert">{message}</p>
            ) : null}

            {loadStatus === "ready" && dayKeys.length === 0 ? (
              <p className="book-status" role="status">No times are available right now. Please check back later.</p>
            ) : null}

            {loadStatus === "ready" && dayKeys.length > 0 ? (
              <>
                <div className="signup-field book-day">
                  <label htmlFor="book-day">Choose a day</label>
                  <select id="book-day" value={activeDay} onChange={handleDayChange}>
                    {dayKeys.map((key) => (
                      <option key={key} value={key}>
                        {dayLabel(days.get(key)[0].start, zone)}
                      </option>
                    ))}
                  </select>
                </div>

                <div role="group" aria-labelledby="book-times-heading" className="book-times-group">
                  <h2 id="book-times-heading" className="book-times-heading">Available times</h2>
                  <ul className="book-times">
                    {visibleSlots.map((slot) => {
                      const pressed = selectedSlot === slot.start;
                      return (
                        <li key={slot.start}>
                          {slot.available ? (
                            <button
                              type="button"
                              className="book-time"
                              aria-pressed={pressed}
                              onClick={() => {
                                setSelectedSlot(slot.start);
                                setMessage("");
                              }}
                            >
                              {timeLabel(slot.start, zone)}
                            </button>
                          ) : (
                            <button type="button" className="book-time book-time--unavailable" disabled>
                              <span>{timeLabel(slot.start, zone)}</span>
                              <span className="book-time-note">Not available</span>
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </>
            ) : null}

            {selectedSlot ? (
              <form className="signup-form book-form" onSubmit={handleSubmit}>
                <p className="book-selected">
                  Selected: <strong>{fullLabel(selectedSlot, zone)}</strong>
                </p>
                <div className="signup-fields">
                  <div className="signup-field">
                    <label htmlFor="book-full-name">Full name</label>
                    <input id="book-full-name" name="fullName" type="text" autoComplete="name" maxLength={120} required aria-required="true" />
                  </div>
                  <div className="signup-field">
                    <label htmlFor="book-work-email">Work email</label>
                    <input id="book-work-email" name="workEmail" type="email" autoComplete="email" maxLength={254} required aria-required="true" />
                  </div>
                </div>
                <label className="form-trap" aria-hidden="true" tabIndex="-1">Leave this empty<input type="hidden" name="leave_blank_hp" tabIndex="-1" autoComplete="off" /></label>
                <button className="button signup-submit" type="submit" disabled={formStatus === "loading"}>
                  {formStatus === "loading" ? "Booking…" : "Confirm my call"}<span aria-hidden="true">→</span>
                </button>
                {formStatus === "error" || message ? (
                  <p className="signup-message signup-message--error" role="alert">{message}</p>
                ) : null}
              </form>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}
