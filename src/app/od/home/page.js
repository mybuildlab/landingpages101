import OmniDuePage from "./OmniDuePage";
import { siteMetadata } from "./content";
import { homeMetadata } from "./metadata";
import "./od.css";

export const metadata = homeMetadata;

export default function Page() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "OmniDue",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: siteMetadata.description,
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
