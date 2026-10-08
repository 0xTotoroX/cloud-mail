# mail-worker/

> L2 | 父级: ../AGENTS.md

## 成员清单

package.json: Worker 依赖与 Wrangler 开发、部署命令。
pnpm-lock.yaml: Worker 依赖锁定版本。
pnpm-workspace.yaml: 本机 pnpm 11 的限定依赖构建许可。
wrangler.toml: 原有部署入口，本轮保留。
wrangler-action.toml: GitHub Actions 参数替换模板，本轮保留。
wrangler-dev.toml: 原有开发配置。
wrangler-test.toml: 原有测试部署配置。
wrangler-totoro.toml: Totoro 实例的资源绑定、网页自定义域、维护定时任务与构建入口。
vitest.config.js: 上游 Worker 测试模板配置。
vitest.storage.config.js: Node 环境的对象 HTTP 响应测试入口。
src/: Worker 业务代码；src/index.js 分派 API、网页和对象请求。
test/: 测试文件；object-response.spec.js 验证 R2、KV 和网页分派行为。
dist/: 被 Git 忽略的前端构建产物。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
