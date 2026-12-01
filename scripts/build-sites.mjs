import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";

const types = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
};

async function readAssets(directory, webPath = "") {
  const entries = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    const pathname = `${webPath}/${entry.name}`;
    if (entry.isDirectory()) {
      entries.push(...await readAssets(file, pathname));
    } else {
      entries.push([pathname, {
        type: types[extname(entry.name)] ?? "application/octet-stream",
        immutable: pathname.startsWith("/assets/"),
        data: (await readFile(file)).toString("base64"),
      }]);
    }
  }
  return entries;
}

const assets = await readAssets("dist");
const worker = await readFile("worker/index.js", "utf8");
await mkdir("dist/server", { recursive: true });
await mkdir("dist/.openai", { recursive: true });
await mkdir("dist/drizzle", { recursive: true });
await writeFile("dist/server/index.js", `${worker}\nexport default createWorker(new Map(${JSON.stringify(assets)}));\n`);
await copyFile(".openai/hosting.json", "dist/.openai/hosting.json");
for (const migration of await readdir("drizzle")) {
  if (migration.endsWith(".sql")) await copyFile(join("drizzle", migration), join("dist/drizzle", migration));
}
