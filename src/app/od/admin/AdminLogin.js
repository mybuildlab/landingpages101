"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

async function fetchChallenge() {
  const response = await fetch("/od/api/admin/captcha", { cache: "no-store" });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.data) {
    throw new Error(result.message || "The check could not be loaded. Please refresh the page.");
  }
  return result.data;
}

export default function AdminLogin() {
  const router = useRouter();
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [challenge, setChallenge] = useState(null);
  const [challengeError, setChallengeError] = useState("");

  function applyChallenge(request) {
    request.then(
      (data) => {
        setChallenge(data);
        setChallengeError("");
      },
      (error) => {
        setChallenge(null);
        setChallengeError(error.message);
      },
    );
  }

  function refreshChallenge() {
    setChallenge(null);
    applyChallenge(fetchChallenge());
  }

  useEffect(() => {
    applyChallenge(fetchChallenge());
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    if (status === "loading" || !challenge) return;

    setStatus("loading");
    setMessage("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());

    try {
      const response = await fetch("/od/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: values.username,
          password: values.password,
          captchaAnswer: values.captchaAnswer,
          captchaToken: challenge.token,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Sign-in failed. Please try again.");
      }
      router.refresh();
    } catch (error) {
      // Each check can be used once, so a new one is needed after every attempt.
      setStatus("error");
      setMessage(error.message);
      form.elements.captchaAnswer.value = "";
      refreshChallenge();
    }
  }

  return (
    <form className="signup-form admin-form" onSubmit={handleSubmit}>
      <div className="signup-field">
        <label htmlFor="admin-username">Username</label>
        <input id="admin-username" name="username" type="text" autoComplete="username" required aria-required="true" />
      </div>
      <div className="signup-field">
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" name="password" type="password" autoComplete="current-password" required aria-required="true" />
      </div>
      <div className="signup-field">
        <label htmlFor="admin-captcha">
          {challenge ? `Check: ${challenge.question}` : "Check: loading…"}
        </label>
        <div className="admin-captcha-row">
          <input
            id="admin-captcha"
            name="captchaAnswer"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            required
            aria-required="true"
            disabled={!challenge}
          />
          <button type="button" className="admin-captcha-refresh" onClick={refreshChallenge}>
            New question
          </button>
        </div>
      </div>
      <button className="button signup-submit" type="submit" disabled={status === "loading" || !challenge}>
        {status === "loading" ? "Signing in…" : "Sign in"}
      </button>
      {challengeError ? (
        <p className="signup-message signup-message--error" role="alert">{challengeError}</p>
      ) : null}
      {status === "error" ? (
        <p className="signup-message signup-message--error" role="alert">{message}</p>
      ) : null}
    </form>
  );
}
