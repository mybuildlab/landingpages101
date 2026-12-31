import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE_NAME = "od_admin_session";
const SESSION_HOURS = 8;
const SESSION_MESSAGE = "od-admin-session";

// Fails closed: if any admin setting is missing, nobody can sign in.
function readAdminSettings() {
  const username = process.env.od_admin_username || "";
  const password = process.env.od_admin_password || "";
  const secret = process.env.od_admin_session_secret || "";
  if (!username || !password || secret.length < 32) return null;
  return { username, password, secret };
}

function sameText(a, b) {
  // Compare fixed-length digests so the length of the input is not leaked.
  const left = createHash("sha256").update(a).digest();
  const right = createHash("sha256").update(b).digest();
  return timingSafeEqual(left, right);
}

export function checkAdminCredentials(username, password) {
  const settings = readAdminSettings();
  if (!settings) return false;
  const usernameMatches = sameText(String(username || ""), settings.username);
  const passwordMatches = sameText(String(password || ""), settings.password);
  return usernameMatches && passwordMatches;
}

function sign(value, secret) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

export function createAdminSessionToken(now = Date.now()) {
  const settings = readAdminSettings();
  if (!settings) return null;
  const expires = now + SESSION_HOURS * 60 * 60 * 1000;
  const payload = `${SESSION_MESSAGE}.${expires}`;
  return `${payload}.${sign(payload, settings.secret)}`;
}

export function isValidAdminSession(token, now = Date.now()) {
  const settings = readAdminSettings();
  if (!settings || typeof token !== "string") return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [marker, expiresText, signature] = parts;
  if (marker !== SESSION_MESSAGE) return false;

  const expires = Number(expiresText);
  if (!Number.isFinite(expires) || expires <= now) return false;

  const expected = sign(`${marker}.${expiresText}`, settings.secret);
  return sameText(signature, expected);
}

export function sessionCookieHeader(token, maxAgeSeconds) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${ADMIN_COOKIE_NAME}=${token}; Path=/od; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSeconds}${secure}`;
}

export const SESSION_MAX_AGE_SECONDS = SESSION_HOURS * 60 * 60;
