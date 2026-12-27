import { db } from "../lib/db";

export async function createDemoLead(lead) {
  const result = await db.query(
    `INSERT INTO od_demo_leads
      (full_name, work_email, company_name, company_size, accounting_software, message, source_path, utm_parameters)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)
     RETURNING id, created_at`,
    [
      lead.fullName,
      lead.workEmail,
      lead.companyName,
      lead.companySize,
      lead.accountingSoftware,
      lead.message,
      lead.sourcePath,
      JSON.stringify(lead.utmParameters),
    ],
  );

  return result.rows[0];
}
