import { createDemoLead } from "../repositories/demo-lead.repository";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, maxLength);
}

export async function submitDemoLead(input) {
  const fullName = cleanText(input.fullName, 120);
  const workEmail = cleanText(input.workEmail, 254).toLowerCase();

  if (!fullName) {
    return { error: "Please enter your full name." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
    return { error: "Please provide a valid email address." };
  }

  const incomingUtm = input.utm && typeof input.utm === "object" && !Array.isArray(input.utm) ? input.utm : {};
  const utmParameters = {};
  for (const key of UTM_KEYS) {
    const value = cleanText(incomingUtm[key], 200);
    if (value) utmParameters[key] = value;
  }

  return {
    lead: await createDemoLead({
      fullName,
      workEmail,
      sourcePath: "/od/home",
      utmParameters,
    }),
  };
}
