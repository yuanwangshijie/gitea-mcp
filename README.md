# @yuanwangshijie/gitea-mcp

把官方 [gitea-mcp](https://gitea.com/gitea/gitea-mcp)（v1.13.0）的 Go 二进制封装成可通过 `npx` 直接运行的 npm 包，功能与官方一致：48 个工具，支持只读模式、scope/tools 过滤、stdio/HTTP 传输、OAuth、mTLS、Unix socket 等。

## 使用

```json
{
  "mcpServers": {
    "gitea": {
      "command": "npx",
      "args": ["-y", "@yuanwangshijie/gitea-mcp", "-t", "stdio"],
      "env": {
        "GITEA_HOST": "https://your-gitea.example.com",
        "GITEA_ACCESS_TOKEN": "your-token"
      }
    }
  }
}
```

也可以用命令行参数替代环境变量，例如：

```bash
npx -y @yuanwangshijie/gitea-mcp -H https://your-gitea.example.com -T your-token
```

所有官方参数和环境变量（`GITEA_READONLY`、`GITEA_SCOPES`、`GITEA_TOOLS`、`GITEA_EXTRA_HEADERS` 等）都会原样传给官方二进制，完整说明见官方文档：<https://gitea.com/gitea/gitea-mcp>。

## 支持平台

- Windows：x64 / arm64 / ia32
- macOS：x64 / arm64
- Linux：x64 / arm64 / ia32

## 与官方版本的关系

npm 包版本与官方 release 保持一致；二进制约 4MB/个，解压后总计约 90MB。仓库本身不提交二进制，发布前执行 `npm run fetch` 下载并校验 sha256。

## 维护

```bash
npm run fetch
```

下载官方 release 的 8 个平台二进制到 `vendor/`；升级官方版本时同步修改 `scripts/fetch.mjs` 和 `package.json` 中的版本号。

## License

MIT，二进制来自官方 `gitea/gitea-mcp`，版权归 The Gitea Authors 所有。
