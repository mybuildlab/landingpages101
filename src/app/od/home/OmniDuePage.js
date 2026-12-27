"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

function Brand() {
  return (
    <a className="brand" href="#top" aria-label="OmniDue home">
      <span className="brand-mark" aria-hidden="true">o</span>
      <span>Omni<span>Due</span></span>
    </a>
  );
}

function SignupForm({ idPrefix = "early-access", onDone }) {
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
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "We couldn't save your signup. Please try again.");
      setStatus("success");
      setMessage("You’re on the early access list. Thanks for signing up.");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error.message || "We couldn't save your signup. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="signup-success" role="status">
        <span className="signup-success-mark" aria-hidden="true">✓</span>
        <p>You’re on the early access list.</p>
        <p>Thanks for signing up.</p>
        {onDone ? <button className="button signup-done" type="button" onClick={onDone}>Done</button> : null}
      </div>
    );
  }

  return (
    <form className="signup-form" onSubmit={handleSubmit}>
      <div className="signup-fields">
        <div className="signup-field">
          <label htmlFor={`${idPrefix}-name`}>Full name <span className="optional-tag">(optional)</span></label>
          <input id={`${idPrefix}-name`} name="fullName" type="text" autoComplete="name" placeholder="Jane Doe" maxLength={120} />
        </div>
        <div className="signup-field">
          <label htmlFor={`${idPrefix}-email`}>Email address</label>
          <input id={`${idPrefix}-email`} name="workEmail" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} />
        </div>
      </div>
      <label className="form-trap" aria-hidden="true" tabIndex="-1">Leave this empty<input type="hidden" name="leave_blank_hp" tabIndex="-1" autoComplete="off" /></label>
      <button className="button signup-submit" type="submit" disabled={status === "loading"}>
        {status === "loading" ? "Joining…" : "Join early access"}<span aria-hidden="true">→</span>
      </button>
      <p className={`signup-message signup-message--${status}`} aria-live="polite">
        {message || "We’ll only use your email to share OmniDue early access updates."}
      </p>
    </form>
  );
}

function SignupDialog({ open, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const dialog = dialogRef.current;
    const previous = document.activeElement;
    dialog?.querySelector("input")?.focus();
    document.documentElement.classList.add("od-modal-open");

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = [...dialog.querySelectorAll("button, input")].filter((item) => item.tabIndex >= 0 && !item.disabled);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.documentElement.classList.remove("od-modal-open");
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="signup-dialog-title" ref={dialogRef}>
        <button className="modal-close" type="button" aria-label="Close" onClick={onClose}>×</button>
        <h2 className="modal-title" id="signup-dialog-title">Join early access</h2>
        <p className="modal-sub">Enter your name and email. We’ll be in touch.</p>
        <SignupForm idPrefix="modal" onDone={onClose} />
      </div>
    </div>
  );
}

const benefits = [
  ["Replace the tracking sheet", "See open invoices, balances, and due dates in one list instead of scattered tabs and files."],
  ["Know who to follow up with", "See overdue invoices and each customer’s next follow-up at a glance."],
  ["Keep payments with invoices", "Record payment updates alongside their invoices, making balances easier to review."],
];

const steps = [
  ["01", "Add customers and invoices", "Keep customer and invoice details organized in one workspace."],
  ["02", "Review what’s due", "See open balances and due dates to know what needs attention."],
  ["03", "Record payments and follow up", "Update payment status and keep customer follow-ups moving."],
];

// Set to true to show the invoice overview card in the hero instead of the dashboard image.
const SHOW_INVOICE_CARD = false;

export default function OmniDuePage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const closeDialog = useCallback(() => setDialogOpen(false), []);

  return (
    <main className="od-site" id="top">
      <header className="site-header">
        <div className="nav-shell">
          <Brand />
          <button className="button nav-cta" type="button" onClick={() => setDialogOpen(true)}>Join early access <span aria-hidden="true">→</span></button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow"><i className="eyebrow-dot" /> RECEIVABLES FOLLOW-UP FOR SMALL TEAMS</span>
            <h1>Know what’s unpaid.<br /><span>Keep every follow-up moving.</span></h1>
            <p className="hero-lede">OmniDue gives small businesses one clear place to track open invoices, record payments, and see which customers need a follow-up—without juggling spreadsheets and email.</p>
            <button className="button hero-cta" type="button" onClick={() => setDialogOpen(true)}>Join early access <span aria-hidden="true">→</span></button>
            <p className="hero-note">Built for small businesses and agencies managing invoices in spreadsheets and email.</p>
          </div>

          {SHOW_INVOICE_CARD ? (
          <div className="product-card" aria-label="Illustration of an OmniDue invoice follow-up list">
            <div className="product-card-top"><span className="mini-brand"><i>o</i> OmniDue</span><span className="live-label"><i /> INVOICE OVERVIEW</span></div>
            <div className="product-card-heading"><div><span>YOUR WORKSPACE</span><h2>Open invoices</h2><p>Balances and follow-ups at a glance.</p></div><span className="avatar">M</span></div>
            <div className="invoice-summary"><div><span>Open invoices</span><strong>3 invoices</strong></div><div><span>Open balance · USD</span><strong>USD 15,200</strong></div></div>
            <div className="collection-meter" aria-hidden="true"><span /></div>
            <div className="invoice-list">
              <div className="invoice-item"><span className="invoice-icon invoice-icon--orange">N</span><span className="invoice-info"><b>Northstar Studio</b><small>INV-2048 · 8 days overdue</small></span><span className="invoice-amount">USD 8,240</span></div>
              <div className="invoice-item"><span className="invoice-icon invoice-icon--gold">F</span><span className="invoice-info"><b>Fieldwork Co.</b><small>INV-2041 · 12 days overdue</small></span><span className="invoice-amount">USD 4,800</span></div>
              <div className="invoice-item"><span className="invoice-icon invoice-icon--green">P</span><span className="invoice-info"><b>Pine &amp; Paper</b><small>INV-2033 · Due in 2 days</small></span><span className="invoice-amount">USD 2,160</span></div>
            </div>
            <p className="product-caption">Illustrative sample data.</p>
          </div>
          ) : (
          <figure className="hero-dashboard">
            <Image src="/images/od/dashboard.svg" alt="OmniDue dashboard showing open invoices, overdue balance, collections and upcoming follow-ups" width={1120} height={1040} unoptimized />
          </figure>
          )}
          <div className="product-card product-card--mobile" aria-label="Illustration of an OmniDue invoice follow-up list">
            <div className="product-card-top"><span className="mini-brand"><i>o</i> OmniDue</span><span className="live-label"><i /> INVOICE OVERVIEW</span></div>
            <div className="product-card-heading"><div><span>YOUR WORKSPACE</span><h2>Open invoices</h2><p>Balances and due dates at a glance.</p></div><span className="avatar">M</span></div>
            <div className="invoice-summary"><div><span>Open balance</span><strong>USD 15,200</strong></div><div><span>Overdue</span><strong className="amount-overdue">USD 13,040</strong></div></div>
            <div className="invoice-list">
              <div className="invoice-item"><span className="invoice-icon invoice-icon--teal">N</span><span className="invoice-info"><b>Northstar Studio</b><small>INV-2048 · <span className="status status--overdue">Overdue</span></small></span><span className="invoice-amount">USD 8,240</span></div>
              <div className="invoice-item"><span className="invoice-icon invoice-icon--teal">F</span><span className="invoice-info"><b>Fieldwork Co.</b><small>INV-2041 · <span className="status status--overdue">Overdue</span></small></span><span className="invoice-amount">USD 4,800</span></div>
              <div className="invoice-item"><span className="invoice-icon invoice-icon--teal">P</span><span className="invoice-info"><b>Pine &amp; Paper</b><small>INV-2033 · <span className="status status--soon">Due soon</span></small></span><span className="invoice-amount">USD 2,160</span></div>
            </div>
            <p className="product-caption">Illustrative sample data.</p>
          </div>
        </div>
      </section>

      <section className="benefits-section">
        <div className="section-shell benefits" aria-label="OmniDue benefits">
          {benefits.map(([title, text], index) => (
            <article key={title}><span className="benefit-number">0{index + 1}</span><div><h2>{title}</h2><p>{text}</p></div></article>
          ))}
        </div>
      </section>

      <section className="how-section">
        <div className="section-shell">
          <div className="section-heading"><span className="eyebrow">HOW IT WORKS</span><h2>A simpler way to manage receivables</h2></div>
          <div className="steps-grid">
            {steps.map(([number, title, text]) => (
              <article className="step-card" key={number}><span className="step-number">{number}</span><h3>{title}</h3><p>{text}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="signup-section" id="signup">
        <div className="signup-layout section-shell">
          <div className="signup-copy">
            <span className="eyebrow eyebrow--light">EARLY ACCESS</span>
            <h2>Spend less time chasing invoice updates.</h2>
            <p>Join the early access list to hear when OmniDue is ready for your team.</p>
          </div>
          <div className="signup-card">
            <h3>Join early access <span aria-hidden="true">→</span></h3>
            <p>Enter your name and email.</p>
            <SignupForm />
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="section-shell site-footer-inner">
          <Brand />
          <span>© 2026 OmniDue</span>
        </div>
      </footer>

      <SignupDialog open={dialogOpen} onClose={closeDialog} />
    </main>
  );
}
