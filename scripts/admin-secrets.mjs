// Makes the secret values of the admin area. Run it yourself in Terminal:
//   node scripts/admin-secrets.mjs              a new address, password and code for the first device
//   node scripts/admin-secrets.mjs --code       only a new code for the first device, if all devices are lost
//   node scripts/admin-secrets.mjs --test FILE  made-up values for looking at it on this computer
// Nothing secret is printed. Everything goes to one file outside the project that only you can read.
import { createHash, randomBytes, scryptSync } from "node:crypto";
import { closeSync, mkdirSync, openSync, writeSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";

const [mode, chosen] = process.argv.slice(2);
if (mode && !["--code", "--test"].includes(mode)) { console.error("Неизвестный параметр. Запусти без параметров или с --code."); process.exit(1); }

function hidden(question) {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    if (!stdin.isTTY) { console.error("Запусти команду сам в Терминале: пароль нужно набрать на клавиатуре."); process.exit(1); }
    stdout.write(question);
    stdin.setRawMode(true);
    stdin.setEncoding("utf8");
    stdin.resume();
    let typed = "";
    const read = (keys) => {
      for (const key of keys) {
        if (key === "\u0003") { stdin.setRawMode(false); stdout.write("\nОтменено.\n"); process.exit(1); }
        if (key === "\r" || key === "\n") { stdin.setRawMode(false); stdin.pause(); stdin.off("data", read); stdout.write("\n"); return resolve(typed); }
        typed = key === "\u007f" ? [...typed].slice(0, -1).join("") : typed + key;
      }
    };
    stdin.on("data", read);
  });
}

async function askPassword() {
  for (;;) {
    const first = await hidden("Придумай пароль, от 14 знаков (на экране он не виден): ");
    if ([...first].length < 14) { console.log("Слишком короткий. Удобно взять четыре-пять случайных слов."); continue; }
    if (await hidden("Повтори пароль: ") === first) return first;
    console.log("Пароли не совпали, попробуй ещё раз.");
  }
}

const random = (bytes) => randomBytes(bytes).toString("base64url");
const code = random(18);
const lines = [];
if (mode !== "--code") {
  const password = mode === "--test" ? random(15) : await askPassword();
  const [N, r, p, salt] = [65536, 8, 1, randomBytes(18)];
  const hash = scryptSync(password.normalize("NFKC"), salt, 32, { N, r, p, maxmem: 256 * N * r });
  const address = random(24);
  lines.push(mode === "--test" ? `# Страница: http://localhost:3014/${address}` : `# Страница входа: https://knazarov.vercel.app/${address}`);
  if (mode === "--test") lines.push(`# Пароль: ${password}`);
  lines.push(`ADMIN_PATH=${address}`, `ADMIN_PASSWORD_HASH=scrypt:${N}:${r}:${p}:${salt.toString("base64url")}:${hash.toString("base64url")}`);
}
lines.push(`# Одноразовый код для первого устройства: ${code}`, `ADMIN_SETUP_CODE_HASH=${createHash("sha256").update(code).digest("hex")}`);
if (mode === "--test") lines.push("ADMIN_LOCAL=1", "NEXT_PUBLIC_SUPABASE_URL=http://localhost:3015", `SUPABASE_SERVICE_ROLE_KEY=${random(24)}`);

const folder = path.join(homedir(), "kn-admin-secrets");
if (mode !== "--test") mkdirSync(folder, { recursive: true, mode: 0o700 });
const file = mode === "--test" ? path.resolve(chosen ?? "") : path.join(folder, `${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.txt`);
if (!path.relative(path.resolve(import.meta.dirname, ".."), file).startsWith("..")) { console.error("Файл должен лежать вне папки проекта."); process.exit(1); }
// "wx": a file that is already there is never replaced.
const handle = openSync(file, "wx", 0o600);
writeSync(handle, `${lines.join("\n")}\n`);
closeSync(handle);
console.log(`Готово. Значения лежат здесь: ${file}\nОткрыть этот файл можешь только ты. Никому его не отправляй.`);
