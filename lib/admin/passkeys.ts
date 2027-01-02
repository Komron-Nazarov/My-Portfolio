import "server-only";
import { randomUUID } from "node:crypto";
import { generateAuthenticationOptions, generateRegistrationOptions, verifyAuthenticationResponse, verifyRegistrationResponse } from "@simplewebauthn/server";
import type { AuthenticationResponseJSON, AuthenticatorTransport, RegistrationResponseJSON } from "@simplewebauthn/server";
import { sha256, type AdminConfig } from "./config";
import { must, serverDatabase, StorageError } from "./db";
import { clearCookie, newToken, readCookie, sessionTimes, setCookie } from "./session";

// "enter": sign-in, "setup": the very first device, "confirm": once more inside a session, "add": another device.
type Purpose = "enter" | "setup" | "confirm" | "add";
type Passkey = { id: string; credential_id: string; public_key: string; counter: number; transports: string[] };

// The request the device has to sign lives on the server for five minutes, belongs to one browser and, inside
// the admin area, to one session; for the first device it belongs to the code.
async function saveRequest(config: AdminConfig, purpose: Purpose, challenge: string, session: string | null) {
  const db = serverDatabase();
  const now = Date.now();
  const token = newToken();
  must(await db.from("admin_challenges").delete().lt("expires_at", new Date(now).toISOString()));
  must(await db.from("admin_challenges").insert({ id_hash: sha256(token), challenge, purpose, bound_to: session, expires_at: new Date(now + sessionTimes.request).toISOString() }));
  await setCookie(config, "request", token, sessionTimes.request);
}

// Deleting and reading is one step in the database, so a request works once even when sent twice at the same moment.
async function takeRequest(config: AdminConfig, purpose: Purpose, session: string | null) {
  const token = await readCookie(config, "request");
  if (!token) return null;
  await clearCookie(config, "request");
  const { data } = must(await serverDatabase().from("admin_challenges").delete().eq("id_hash", sha256(token)).select("challenge, purpose, bound_to, expires_at").maybeSingle());
  if (!data || data.purpose !== purpose || data.bound_to !== session || new Date(data.expires_at).getTime() <= Date.now()) return null;
  return data.challenge as string;
}

export async function countPasskeys() {
  const { data } = must(await serverDatabase().from("admin_passkeys").select("id"));
  return data!.length;
}

// No list of devices is sent to somebody who has not signed in: the device finds its key by itself.
export async function askToSign(config: AdminConfig, purpose: "enter" | "confirm", session: string | null = null) {
  const options = await generateAuthenticationOptions({ rpID: config.rpID, userVerification: "required", timeout: sessionTimes.request });
  await saveRequest(config, purpose, options.challenge, session);
  return options;
}

export async function checkSignature(config: AdminConfig, purpose: "enter" | "confirm", response: unknown, session: string | null = null): Promise<string | null> {
  const challenge = await takeRequest(config, purpose, session);
  const answer = response as AuthenticationResponseJSON | undefined;
  if (!challenge || typeof answer?.id !== "string" || answer.id.length > 1400) return null;
  const db = serverDatabase();
  const { data } = must(await db.from("admin_passkeys").select("id, credential_id, public_key, counter, transports").eq("credential_id", answer.id).maybeSingle());
  const passkey = data as Passkey | null;
  if (!passkey) return null;
  try {
    const { verified, authenticationInfo } = await verifyAuthenticationResponse({
      response: answer, expectedChallenge: challenge, expectedOrigin: config.origin, expectedRPID: config.rpID, requireUserVerification: true,
      credential: { id: passkey.credential_id, publicKey: new Uint8Array(Buffer.from(passkey.public_key, "base64url")), counter: Number(passkey.counter), transports: passkey.transports as AuthenticatorTransport[] },
    });
    if (!verified || !authenticationInfo.userVerified) return null;
    // Only from the counter that was checked: of two answers at the same moment one is refused.
    const saved = must(await db.from("admin_passkeys").update({ counter: authenticationInfo.newCounter, last_used_at: new Date().toISOString() })
      .eq("id", passkey.id).eq("counter", passkey.counter).select("id").maybeSingle());
    return saved.data ? passkey.id : null;
  } catch (error) {
    if (error instanceof StorageError) throw error;
    return null;
  }
}

export async function askToRegister(config: AdminConfig, purpose: "setup" | "add", session: string | null = null) {
  const { data } = must(await serverDatabase().from("admin_passkeys").select("credential_id, transports"));
  const options = await generateRegistrationOptions({
    rpName: "KN Portfolio", rpID: config.rpID, userName: "owner", userDisplayName: "KN Portfolio", userID: new Uint8Array(Buffer.from("kn-portfolio-owner")),
    attestationType: "none", timeout: sessionTimes.request,
    excludeCredentials: (data as { credential_id: string; transports: string[] }[]).map(({ credential_id, transports }) => ({ id: credential_id, transports })),
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  await saveRequest(config, purpose, options.challenge, session);
  return options;
}

// Returns what has to be saved. Saving is up to the caller, which has more to check for the first device.
export async function checkRegistration(config: AdminConfig, purpose: "setup" | "add", response: unknown, name: string, session: string | null = null) {
  const challenge = await takeRequest(config, purpose, session);
  if (!challenge || !response || typeof response !== "object") return null;
  try {
    const { verified, registrationInfo } = await verifyRegistrationResponse({
      response: response as RegistrationResponseJSON, expectedChallenge: challenge, expectedOrigin: config.origin, expectedRPID: config.rpID, requireUserVerification: true,
    });
    if (!verified || !registrationInfo.userVerified) return null;
    const { credential } = registrationInfo;
    return {
      id: randomUUID(), credential_id: credential.id, public_key: Buffer.from(credential.publicKey).toString("base64url"), counter: credential.counter,
      transports: (credential.transports ?? []).filter((item) => /^[a-z-]{2,20}$/.test(item)).slice(0, 8), name, created_at: new Date().toISOString(), last_used_at: null,
    };
  } catch {
    return null;
  }
}
