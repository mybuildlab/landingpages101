import Link from "next/link";
import { SITE_SETTINGS } from "../od/home/content";
import "../od/home/od.css";

export const metadata = {
  title: "Privacy Policy",
  description: "How OmniDue collects, uses and stores the details you send when you request a free invoice review.",
};

export default function PrivacyPage() {
  const { contactEmail } = SITE_SETTINGS;

  return (
    <main className="od-site legal-page">
      <header className="site-header">
        <div className="nav-shell">
          <Link className="brand" href="/" aria-label="OmniDue home">
            <span className="brand-mark" aria-hidden="true">o</span>
            <span>Omni<span>Due</span></span>
          </Link>
        </div>
      </header>

      <article className="section-shell legal-body">
        <h1>Privacy Policy</h1>

        <h2>What we collect</h2>
        <p>When you request a free overdue invoice review, we collect:</p>
        <ul>
          <li>your full name and work email address.</li>
        </ul>
        <p>
          We also record the campaign tags (UTM parameters) on the link you used to reach the page, if any,
          the page the form was sent from, and the time you submitted the form.
        </p>
        <p>
          To limit repeated submissions, the site counts recent requests from each network address for a short
          period. This count is kept in the server&apos;s memory and is not written to our database.
        </p>

        <h2>Why we use it</h2>
        <p>We use your details to respond to your review request and to share OmniDue updates.</p>
        <p>You can ask us to stop sending OmniDue updates at any time.</p>

        <h2>Who receives it</h2>
        <p>Your request is stored in the database that runs this site&apos;s review form.</p>
        <p>
          This site can load Google Tag Manager, which loads Google&apos;s measurement scripts in your browser.
          Those scripts are governed by Google&apos;s own privacy policy.
        </p>

        <h2>How long we keep it</h2>
        <p>
          We keep review requests for as long as we need them to respond and to run the pilot. A fixed deletion
          schedule has not yet been set.
        </p>

        <h2>Your choices and requests</h2>
        <p>
          You can ask us to show, correct or delete the details you sent us.
          {contactEmail ? (
            <> Email us at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</>
          ) : (
            <> Contact us using the details in the site footer.</>
          )}
        </p>

        <h2>Cookies</h2>
        <p>
          The review form does not set cookies. Google Tag Manager, if it is enabled, may set its own cookies.
        </p>

        <p className="legal-back"><Link href="/">Back to OmniDue</Link></p>
      </article>
    </main>
  );
}
