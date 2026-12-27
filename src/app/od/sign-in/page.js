import Link from "next/link";
import "../home/od.css";

export const metadata = {
  title: "Sign in | OmniDue",
  description: "OmniDue customer access information.",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  return (
    <main className="od-site sign-in-page">
      <div className="sign-in-card">
        <a className="brand" href="/od/home" aria-label="OmniDue home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>omni<span>due</span></span>
        </a>
        <span className="eyebrow">CUSTOMER ACCESS</span>
        <h1>Sign-in access is not open yet.</h1>
        <p>OmniDue customer sign-in is not available in this release. Request an early-access demo and the team can share current access information.</p>
        <a className="button" href="/od#demo">Request a demo</a>
        <Link className="sign-in-back" href="/od/home">Back to OmniDue</Link>
      </div>
    </main>
  );
}
