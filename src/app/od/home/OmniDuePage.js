"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  SITE_SETTINGS,
  benefits,
  founderSection,
  hero,
  howItWorks,
  navigation,
  problem,
  reviewSection,
} from "./content";

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="OmniDue home">
      <span className="brand-mark" aria-hidden="true">o</span>
      <span>Omni<span>Due</span></span>
    </a>
  );
}

function reviewErrorMessage() {
  return SITE_SETTINGS.contactEmail
    ? `${reviewSection.errorMessage} ${SITE_SETTINGS.contactEmail}.`
    : reviewSection.errorMessageWithoutEmail;
}

function ReviewForm() {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === "loading") return;

    setStatus("loading");
    setMessage("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const searchParams = new URLSearchParams(window.location.search);
    const utm = {};
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
      const value = searchParams.get(key);
      if (value) utm[key] = value;
    }

    try {
      const response = await fetch("/od/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, sourcePath: "/od/home", utm }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        // Validation and rate-limit messages come from the server and are safe to show.
        const showServerMessage = response.status === 400 || response.status === 429;
        throw new Error(showServerMessage && result.message ? result.message : reviewErrorMessage());
      }
      setStatus("success");
      setMessage("");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error.message || reviewErrorMessage());
    }
  }

  if (status === "success") {
    return (
      <div className="signup-success" role="status">
        <span className="signup-success-mark" aria-hidden="true">✓</span>
        <p>{reviewSection.successMessage}</p>
      </div>
    );
  }

  return (
    <form className="signup-form" onSubmit={handleSubmit}>
      <div className="signup-fields">
        <div className="signup-field">
          <label htmlFor="review-full-name">Full name</label>
          <input id="review-full-name" name="fullName" type="text" autoComplete="name" maxLength={120} required aria-required="true" />
        </div>
        <div className="signup-field">
          <label htmlFor="review-work-email">Work email</label>
          <input id="review-work-email" name="workEmail" type="email" autoComplete="email" maxLength={254} required aria-required="true" />
        </div>
      </div>
      <label className="form-trap" aria-hidden="true" tabIndex="-1">Leave this empty<input type="hidden" name="leave_blank_hp" tabIndex="-1" autoComplete="off" /></label>
      <button className="button signup-submit" type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Sending…" : reviewSection.submitLabel}<span aria-hidden="true">→</span>
      </button>
      <p className="signup-consent">
        {reviewSection.consentText} Read our <Link href="/privacy">Privacy Policy</Link>.
      </p>
      {status === "error" ? (
        <p className="signup-message signup-message--error" role="alert">{message}</p>
      ) : null}
    </form>
  );
}

export default function OmniDuePage() {
  const { bookingUrl, contactEmail, businessAddress, linkedinUrl, founder } = SITE_SETTINGS;
  const showFounder = Boolean(founder.name && founderSection.text);

  return (
    <main className="od-site" id="top">
      <header className="site-header">
        <div className="nav-shell">
          <Brand />
          <nav className="site-nav" aria-label="Main">
            {navigation.map((link) => (
              <a key={link.href} href={link.href}>{link.label}</a>
            ))}
          </nav>
          <a className="button nav-cta" href="#free-review">Get a free review <span aria-hidden="true">→</span></a>
        </div>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow"><i className="eyebrow-dot" aria-hidden="true" /> {hero.label}</span>
            <h1>{hero.headline}</h1>
            <p className="hero-lede">{hero.text}</p>
            <div className="hero-actions">
              <a className="button hero-cta" href="#free-review">{hero.primaryCta} <span aria-hidden="true">→</span></a>
              {bookingUrl ? (
                <a className="hero-secondary" href={bookingUrl} target="_blank" rel="noopener noreferrer">{hero.secondaryCta}</a>
              ) : null}
            </div>
            <p className="hero-note">{hero.pilotNote}</p>
          </div>

          <figure className="hero-dashboard">
            <Image
              src="/images/od/dashboard.svg"
              alt="OmniDue dashboard showing open invoices, overdue balance, collections and upcoming follow-ups"
              width={1120}
              height={1040}
              priority
              unoptimized
            />
            <figcaption>{hero.imageCaption}</figcaption>
          </figure>
        </div>
      </section>

      <section className="problem-section" id="problem">
        <div className="section-shell problem">
          <h2>{problem.heading}</h2>
          <ul className="problem-list">
            {problem.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>
      </section>

      <section className="benefits-section">
        <div className="section-shell benefits" aria-label="OmniDue benefits">
          {benefits.map((benefit, index) => (
            <article key={benefit.title}>
              <span className="benefit-number" aria-hidden="true">0{index + 1}</span>
              <div>
                <h2>{benefit.title}</h2>
                <p>{benefit.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section" id="how-it-works">
        <div className="section-shell">
          <div className="section-heading"><h2>{howItWorks.heading}</h2></div>
          <div className="steps-grid">
            {howItWorks.steps.map((step, index) => (
              <article className="step-card" key={step.title}>
                <span className="step-label">Step {index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="signup-section" id="free-review">
        <div className="signup-layout section-shell">
          <div className="signup-copy">
            <span className="eyebrow eyebrow--light">{reviewSection.label}</span>
            <h2>{reviewSection.heading}</h2>
            <p>{reviewSection.text}</p>
          </div>
          <div className="signup-card">
            <h3>{reviewSection.formTitle}</h3>
            <ReviewForm />
          </div>
        </div>
      </section>

      {showFounder ? (
        <section className="founder-section" id="founder">
          <div className="section-shell founder">
            {founder.photoSrc ? (
              <div className="founder-photo">
                <Image src={founder.photoSrc} alt={founder.photoAlt} fill sizes="(max-width: 560px) 160px, 200px" />
              </div>
            ) : null}
            <div className="founder-copy">
              <h2>{founderSection.heading}</h2>
              <p>Hi, I&apos;m {founder.name}. {founderSection.text}</p>
              {linkedinUrl ? (
                <a className="founder-link" href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      <footer className="site-footer" id="contact">
        <div className="section-shell site-footer-inner">
          <Brand />
          <div className="footer-details">
            {contactEmail ? <a href={`mailto:${contactEmail}`}>{contactEmail}</a> : null}
            {businessAddress ? <span>{businessAddress}</span> : null}
            <Link href="/privacy">Privacy Policy</Link>
            {linkedinUrl ? <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a> : null}
          </div>
          <span>© 2026 OmniDue</span>
        </div>
      </footer>
    </main>
  );
}
