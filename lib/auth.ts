import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "arl_creator_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function secret() {
  const value = process.env.ARL_SESSION_SECRET;
  return value && value.length >= 32 ? value : null;
}

function sign(timestamp: string) {
  const key = secret();
  if (!key) throw new Error("ARL_SESSION_SECRET belum dikonfigurasi dengan benar di Vercel.");
  return createHmac("sha256", key).update("arl:" + timestamp).digest("hex");
}

export function authConfigured() {
  const password = process.env.ARL_ADMIN_PASSWORD || "";
  return password.length >= 20 && Boolean(secret());
}

export function verifyPassword(candidate: string) {
  const expected = process.env.ARL_ADMIN_PASSWORD || "";
  if (expected.length < 20 || candidate.length !== expected.length) return false;
  const left = Buffer.from(candidate);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function createSessionValue() {
  const timestamp = Math.floor(Date.now() / 1000).toString();
  return timestamp + "." + sign(timestamp);
}

export function verifySessionValue(value?: string) {
  if (!value || !secret()) return false;
  const [timestamp, signature, extra] = value.split(".");
  if (!timestamp || !signature || extra) return false;
  const issuedAt = Number(timestamp);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(issuedAt) || issuedAt > now + 60 || now - issuedAt > SESSION_TTL_SECONDS) return false;
  const expected = Buffer.from(sign(timestamp));
  const actual = Buffer.from(signature);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function isCreator() {
  const cookieStore = await cookies();
  return verifySessionValue(cookieStore.get(COOKIE_NAME)?.value);
}

export const creatorCookie = { name: COOKIE_NAME, maxAge: SESSION_TTL_SECONDS };
