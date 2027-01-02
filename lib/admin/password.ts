import "server-only";
import { scrypt, timingSafeEqual } from "node:crypto";

// scrypt:N:r:p:salt:hash, made by scripts/admin-secrets.mjs.
export function passwordMatches(password: string, stored: string) {
  const [, n, r, p, salt, hash] = stored.split(":");
  const expected = Buffer.from(hash, "base64url");
  const [N, blocks, lanes] = [Number(n), Number(r), Number(p)];
  return new Promise<boolean>((resolve, reject) => {
    scrypt(password.normalize("NFKC"), Buffer.from(salt, "base64url"), expected.length, { N, r: blocks, p: lanes, maxmem: 256 * N * blocks }, (error, key) => {
      if (error) reject(error);
      else resolve(timingSafeEqual(key, expected));
    });
  });
}
