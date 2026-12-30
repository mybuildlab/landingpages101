import { siteMetadata } from "./content";

// Shared by the home route and the root route so the title, description and
// social sharing tags always match.
export const homeMetadata = {
  title: siteMetadata.title,
  description: siteMetadata.description,
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    siteName: "OmniDue",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: siteMetadata.title,
    description: siteMetadata.description,
  },
};
