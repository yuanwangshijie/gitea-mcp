import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, cpSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

const VERSION = "1.13.0";
const BASE = `https://gitea.com/gitea/gitea-mcp/releases/download/v${VERSION}`;
const ASSETS = [
  ["darwin-x64", "gitea-mcp_Darwin_x86_64.tar.gz", "501d4ca9719a089487a5dedffe3321522019b49397e3bdf46fc9b74b35fb7b0f"],
  ["darwin-arm64", "gitea-mcp_Darwin_arm64.tar.gz", "fda31129ccae6c057ea29ffb14c51fe7d76ac965b25296949d02a74b08b8eaec"],
  ["linux-x64", "gitea-mcp_Linux_x86_64.tar.gz", "23383ad6adbb7a8a6a848ac736c07de19417d26311c3581160b356db01b3366d"],
  ["linux-arm64", "gitea-mcp_Linux_arm64.tar.gz", "b12335dbf1590e3f306a376789de192d37e9ae7729c28272081764d0dca87b07"],
  ["linux-ia32", "gitea-mcp_Linux_i386.tar.gz", "54bd8d5e59db516ad3991356c7bd0e37f9883e02ac5057f5842da6dbd971db7f"],
  ["win32-x64", "gitea-mcp_Windows_x86_64.zip", "95d2aa4ab82b7a10855111498ca57229bf6bbdf0853dc7a0bbb7b27561399363"],
  ["win32-arm64", "gitea-mcp_Windows_arm64.zip", "248c222e56b5d0cdba8c5eb43ade5539a3975e06119c159477fdda2d1e7562d2"],
  ["win32-ia32", "gitea-mcp_Windows_i386.zip", "6a06dc326fb5d2898455113f68155a766cb7d29b8c437d737a81651368aa3619"],
];

const root = join(import.meta.dirname, "..");
const vendor = join(root, "vendor");
const temp = mkdtempSync(join(tmpdir(), "gitea-mcp-"));

async function download(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`下载失败 ${res.status} ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

try {
  for (const [dir, asset, expected] of ASSETS) {
    const data = await download(`${BASE}/${asset}`);
    const hash = createHash("sha256").update(data).digest("hex");
    if (hash !== expected) throw new Error(`校验失败：${asset}`);

    const archive = join(temp, asset);
    await import("node:fs/promises").then((fs) => fs.writeFile(archive, data));
    const out = join(temp, dir);
    mkdirSync(out, { recursive: true });
    execFileSync("tar", ["-xf", archive, "-C", out]);
    const exe = dir.startsWith("win32") ? "gitea-mcp.exe" : "gitea-mcp";
    const target = join(vendor, dir);
    mkdirSync(target, { recursive: true });
    cpSync(join(out, exe), join(target, exe));
    if (!dir.startsWith("win32")) chmodSync(join(target, exe), 0o755);
    console.log(`ok ${dir}`);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}
