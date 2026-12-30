import { db } from "../lib/db";

export async function createDemoLead(lead) {
  const result = await db.query(
    `INSERT INTO od_demo_leads
      (full_name, work_email, source_path, utm_parameters)
     VALUES ($1, $2, $3, $4::jsonb)
     RETURNING id, created_at`,
    [
      lead.fullName,
      lead.workEmail,
      lead.sourcePath,
      JSON.stringify(lead.utmParameters),
    ],
  );

  return result.rows[0];
}
