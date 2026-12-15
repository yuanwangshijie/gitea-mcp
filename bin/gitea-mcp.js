#!/usr/bin/env node
import { spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const PLATFORM_MAP = {
  "win32/x64": ["win32-x64", "gitea-mcp.exe"],
  "win32/arm64": ["win32-arm64", "gitea-mcp.exe"],
  "win32/ia32": ["win32-ia32", "gitea-mcp.exe"],
  "darwin/x64": ["darwin-x64", "gitea-mcp"],
  "darwin/arm64": ["darwin-arm64", "gitea-mcp"],
  "linux/x64": ["linux-x64", "gitea-mcp"],
  "linux/arm64": ["linux-arm64", "gitea-mcp"],
  "linux/ia32": ["linux-ia32", "gitea-mcp"],
};

const key = `${process.platform}/${process.arch}`;
const entry = PLATFORM_MAP[key];
if (!entry) {
  console.error(`[gitea-mcp] 不支持的平台：${key}`);
  process.exit(1);
}

const [dir, file] = entry;
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const binary = join(root, "vendor", dir, file);

const child = spawn(binary, process.argv.slice(2), { stdio: "inherit" });
child.on("error", (error) => {
  console.error(`[gitea-mcp] 启动失败：${error.message}`);
  process.exit(1);
});
child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
