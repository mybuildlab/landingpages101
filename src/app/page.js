import OmniDuePage from "./od/home/OmniDuePage";
import { siteMetadata } from "./od/home/content";
import { homeMetadata } from "./od/home/metadata";
import "./od/home/od.css";

export const metadata = homeMetadata;

export default function Home() {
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
