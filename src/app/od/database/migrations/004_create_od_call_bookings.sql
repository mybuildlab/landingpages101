-- Call bookings from the OmniDue "Book a call" page.
-- slot_start is unique so two people cannot book the same time.
CREATE TABLE IF NOT EXISTS od_call_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  work_email VARCHAR(254) NOT NULL,
  slot_start TIMESTAMPTZ NOT NULL,
  slot_end TIMESTAMPTZ NOT NULL,
  visitor_time_zone VARCHAR(64) NOT NULL,
  source_path VARCHAR(100) NOT NULL DEFAULT '/od/book',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT od_call_bookings_slot_start_key UNIQUE (slot_start),
  CONSTRAINT od_call_bookings_slot_order_check CHECK (slot_end > slot_start)
);

CREATE INDEX IF NOT EXISTS od_call_bookings_created_at_idx
  ON od_call_bookings (created_at DESC);
