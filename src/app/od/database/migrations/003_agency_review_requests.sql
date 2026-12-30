-- Free overdue invoice review requests from the agency landing page.
-- Additive only: existing columns and rows are unchanged. The two new columns are
-- optional, matching the review form. Existing rows keep NULL in both.

ALTER TABLE od_demo_leads
  ADD COLUMN IF NOT EXISTS agency_website VARCHAR(254),
  ADD COLUMN IF NOT EXISTS unpaid_invoice_range VARCHAR(20);

ALTER TABLE od_demo_leads
  DROP CONSTRAINT IF EXISTS od_demo_leads_unpaid_invoice_range_check;

ALTER TABLE od_demo_leads
  ADD CONSTRAINT od_demo_leads_unpaid_invoice_range_check
  CHECK (unpaid_invoice_range IS NULL
    OR unpaid_invoice_range IN ('Under 10', '10-25', '26-50', 'More than 50'));
