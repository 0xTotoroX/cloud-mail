# mail-worker/src/

> L2 | 父级: ../AGENTS.md

index.js: Worker fetch、email、scheduled 入口；对象路径通过 r2-service 读取。
api/: Hono API 路由。
const/: 实体状态与缓存键约定。
email/: Cloudflare 入站邮件解析、过滤、归属和保存。
entity/: Drizzle 数据表定义和 ORM 入口。
error/: 业务错误类型。
hono/: API 组合与中间件。
i18n/: 中英文服务端文案。
init/: D1 初始化与版本迁移。
model/: API 结果封装。
security/: 登录身份和权限检查。
service/: 邮件、账号、设置及对象存储服务。
template/: 邮件模板。
utils/: 工具模块。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
