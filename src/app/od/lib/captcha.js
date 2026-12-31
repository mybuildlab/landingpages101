import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

// A simple sum check for the admin sign-in. The server signs the answer into
// the token, so the answer is never sent to the browser in clear text. Each
// token can be used once and expires after five minutes.
const TTL_MS = 5 * 60 * 1000;
const usedTokens = new Map(); // token -> expiry time (ms), kept in memory

function readSecret() {
  const secret = process.env.od_admin_session_secret || "";
  return secret.length >= 32 ? secret : null;
}

function sign(expires, answer, secret) {
  return createHmac("sha256", secret).update(`captcha:${expires}:${answer}`).digest("hex");
}

function pruneUsedTokens(now) {
  for (const [token, expires] of usedTokens) {
    if (expires <= now) usedTokens.delete(token);
  }
}

export function createCaptchaChallenge(now = Date.now()) {
  const secret = readSecret();
  if (!secret) return null;

  const first = randomInt(1, 20);
  const second = randomInt(1, 20);
  const expires = now + TTL_MS;
  return {
    question: `What is ${first} + ${second}?`,
    token: `${expires}.${sign(expires, first + second, secret)}`,
  };
}

export function verifyCaptcha(token, answer, now = Date.now()) {
  const secret = readSecret();
  if (!secret || typeof token !== "string") return false;

  pruneUsedTokens(now);
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [expiresText, signature] = parts;
  const expires = Number(expiresText);
  if (!Number.isFinite(expires)) return false;

  // Mark the token as used before checking the answer, so each challenge gets one attempt.
  if (usedTokens.has(token)) return false;
  usedTokens.set(token, expires);

  if (expires <= now) return false;
  const number = Number(String(answer ?? "").trim());
  if (!Number.isInteger(number)) return false;

  const expected = Buffer.from(sign(expires, number, secret));
  const received = Buffer.from(signature);
  return received.length === expected.length && timingSafeEqual(received, expected);
}
