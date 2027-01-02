// A software stand-in for Face ID and Touch ID: it makes keys and signs requests like a real device does.
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";

const sha = (value) => createHash("sha256").update(value).digest();
const head = (major, size) => size < 24 ? Buffer.from([major << 5 | size]) : size < 256 ? Buffer.from([major << 5 | 24, size]) : Buffer.from([major << 5 | 25, size >> 8, size & 255]);
function cbor(value) {
  if (typeof value === "number") return value >= 0 ? head(0, value) : head(1, -1 - value);
  if (typeof value === "string") return Buffer.concat([head(3, Buffer.byteLength(value)), Buffer.from(value)]);
  if (Buffer.isBuffer(value)) return Buffer.concat([head(2, value.length), value]);
  return Buffer.concat([head(5, value.size), ...[...value].flatMap(([key, item]) => [cbor(key), cbor(item)])]);
}

export function authenticator({ origin, rpID = "localhost" }) {
  const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const id = randomBytes(32);
  const device = { counter: 0, id: id.toString("base64url") };
  const client = (type, challenge, from) => Buffer.from(JSON.stringify({ type, challenge, origin: from, crossOrigin: false }));
  const data = (flags, rp) => { const counter = Buffer.alloc(4); counter.writeUInt32BE(device.counter); return Buffer.concat([sha(rp), Buffer.from([flags]), counter]); };

  device.register = (options, change = {}) => {
    const { x, y } = publicKey.export({ format: "jwk" });
    const key = cbor(new Map([[1, 2], [3, -7], [-1, 1], [-2, Buffer.from(x, "base64url")], [-3, Buffer.from(y, "base64url")]]));
    const size = Buffer.from([0, id.length]);
    const authData = Buffer.concat([data(change.flags ?? 0x45, change.rpID ?? rpID), Buffer.alloc(16), size, id, key]);
    return { id: device.id, rawId: device.id, type: "public-key", clientExtensionResults: {}, response: {
      clientDataJSON: client("webauthn.create", change.challenge ?? options.challenge, change.origin ?? origin).toString("base64url"),
      attestationObject: cbor(new Map([["fmt", "none"], ["attStmt", new Map()], ["authData", authData]])).toString("base64url"), transports: ["internal"],
    } };
  };
  // change: what an attacker would try to alter. flags 0x05: present and verified by face or finger, 0x01: only present.
  device.sign = (options, change = {}) => {
    device.counter = change.counter ?? device.counter + 1;
    const clientData = client("webauthn.get", change.challenge ?? options.challenge, change.origin ?? origin);
    const authData = data(change.flags ?? 0x05, change.rpID ?? rpID);
    return { id: device.id, rawId: device.id, type: "public-key", clientExtensionResults: {}, response: {
      clientDataJSON: clientData.toString("base64url"), authenticatorData: authData.toString("base64url"),
      signature: sign("sha256", Buffer.concat([authData, sha(clientData)]), privateKey).toString("base64url"),
    } };
  };
  return device;
}
