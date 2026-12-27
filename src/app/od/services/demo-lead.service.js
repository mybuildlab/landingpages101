import { createDemoLead } from "../repositories/demo-lead.repository";

const ACCOUNTING_TOOLS = new Set([
  "QuickBooks",
  "Xero",
  "Zoho Books",
  "Microsoft Dynamics",
  "Excel / CSV",
  "Other",
  "Not sure",
  "",
]);
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, maxLength);
}

export async function submitDemoLead(input) {
  const fullName = cleanText(input.fullName, 120);
  const workEmail = cleanText(input.workEmail, 254).toLowerCase();
  const companyName = cleanText(input.companyName, 160);
  const companySize = cleanText(input.companySize, 20);
  const accountingSoftware = cleanText(input.accountingSoftware, 80);
  const message = cleanText(input.message, 2000);

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
    return { error: "Please provide a valid email address." };
  }
  if (!ACCOUNTING_TOOLS.has(accountingSoftware)) {
    return { error: "Please choose a valid accounting software option." };
  }

  const incomingUtm = input.utm && typeof input.utm === "object" && !Array.isArray(input.utm) ? input.utm : {};
  const utmParameters = {};
  for (const key of UTM_KEYS) {
    const value = cleanText(incomingUtm[key], 200);
    if (value) utmParameters[key] = value;
  }

  return {
    lead: await createDemoLead({
      fullName: fullName || null,
      workEmail,
      companyName: companyName || null,
      companySize: companySize || null,
      accountingSoftware,
      message,
      sourcePath: "/od/home",
      utmParameters,
    }),
  };
}
