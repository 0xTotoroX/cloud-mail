# Cloud Mail - Cloudflare 域名邮箱

Vue 3 + Vite + Hono + Drizzle + Cloudflare Workers / D1 / KV / R2 + Resend

## 目录

mail-worker/ - 邮件 API、接收处理器、对象存储和 Worker 部署配置。
mail-vue/ - 网页邮箱、登录注册、管理界面与前端构建。
doc/ - 项目部署说明。
.github/workflows/ - 原有 GitHub Actions 部署和验收入口。

## 配置与边界

- Totoro 独立实例由 mail-worker/wrangler-totoro.toml 部署，入口为 mail.0xtotoro.com。
- 新实例的 D1、KV、R2 使用 cloud-mail-totoro 资源，与已有两个实例分开。
- JWT 与发信密钥放在本地被 Git 忽略的 .local 文件或 Cloudflare Secret / 私有设置中，不写入追踪文件。
- 运行说明和验收证据索引见 doc/totoro-deployment.md。
- 本轮不修改旧实例，不取消 Google Workspace，不搬迁既有 Google 邮件数据。

## 验证入口

- 前端构建：在 mail-vue/ 运行 pnpm run build。
- 对象响应检查：在 mail-worker/ 运行 ./node_modules/.bin/vitest run --config vitest.storage.config.js。
- 上游默认 Vitest 配置仍指向不存在的 wrangler.jsonc；本轮使用独立测试配置，不声称默认模板测试通过。
