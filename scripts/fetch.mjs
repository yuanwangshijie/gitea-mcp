import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, cpSync, chmodSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

const VERSION = "1.13.0";
const BASE = `https://gitea.com/gitea/gitea-mcp/releases/download/v${VERSION}`;
const ASSETS = [
  ["darwin-x64", "gitea-mcp_Darwin_x86_64.tar.gz"],
  ["darwin-arm64", "gitea-mcp_Darwin_arm64.tar.gz"],
  ["linux-x64", "gitea-mcp_Linux_x86_64.tar.gz"],
  ["linux-arm64", "gitea-mcp_Linux_arm64.tar.gz"],
  ["linux-ia32", "gitea-mcp_Linux_i386.tar.gz"],
  ["win32-x64", "gitea-mcp_Windows_x86_64.zip"],
  ["win32-arm64", "gitea-mcp_Windows_arm64.zip"],
  ["win32-ia32", "gitea-mcp_Windows_i386.zip"],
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
  const checksums = (await download(`${BASE}/gitea-mcp_${VERSION}_checksums.txt`)).toString("utf8");
  for (const [dir, asset] of ASSETS) {
    const data = await download(`${BASE}/${asset}`);
    const hash = createHash("sha256").update(data).digest("hex");
    if (!checksums.includes(`${hash}  ${asset}`)) throw new Error(`校验失败：${asset}`);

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
