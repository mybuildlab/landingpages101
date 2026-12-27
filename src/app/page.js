import OmniDuePage from "./od/home/OmniDuePage";
import "./od/home/od.css";

export const metadata = {
  title: "OmniDue | Receivables follow-up for small teams",
  description:
    "Track open invoices, record payments, and keep customer follow-ups moving in one clear place. Join the OmniDue early access list.",
  openGraph: {
    title: "OmniDue | Receivables follow-up for small teams",
    description:
      "A simple way for small teams to manage receivables. Join early access.",
    siteName: "OmniDue",
    type: "website",
  },
};

export default function Home() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "OmniDue",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description:
      "A B2B accounts receivable workspace for invoice follow-ups and customer updates.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <OmniDuePage />
    </>
  );
}
