CREATE TABLE IF NOT EXISTS od_demo_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120),
  work_email VARCHAR(254) NOT NULL,
  company_name VARCHAR(160),
  company_size VARCHAR(20),
  accounting_software VARCHAR(80),
  message VARCHAR(2000),
  source_path VARCHAR(100) NOT NULL DEFAULT '/od',
  utm_parameters JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS od_demo_leads_created_at_idx
  ON od_demo_leads (created_at DESC);

CREATE INDEX IF NOT EXISTS od_demo_leads_work_email_idx
  ON od_demo_leads (work_email);
