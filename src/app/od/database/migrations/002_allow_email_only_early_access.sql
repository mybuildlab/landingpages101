ALTER TABLE od_demo_leads
  ALTER COLUMN full_name DROP NOT NULL,
  ALTER COLUMN company_name DROP NOT NULL,
  ALTER COLUMN company_size DROP NOT NULL;
