import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const vendor = join(import.meta.dirname, "..", "vendor");
const expected = ["darwin-arm64", "darwin-x64", "linux-arm64", "linux-ia32", "linux-x64", "win32-arm64", "win32-ia32", "win32-x64"];

const missing = expected.filter((dir) => {
  if (!existsSync(join(vendor, dir))) return true;
  const files = readdirSync(join(vendor, dir));
  return !files.some((f) => f === "gitea-mcp" || f === "gitea-mcp.exe");
});
if (missing.length > 0) {
  console.error(`缺少二进制：${missing.join(", ")}，请先执行 npm run fetch`);
  process.exit(1);
}
