# Totoro 独立邮箱部署

## 入口与资源

- 网页邮箱：https://mail.0xtotoro.com
- 正式邮箱：admin@example.com
- Worker：cloud-mail-totoro
- D1：cloud-mail-totoro，ID <CLOUDFLARE_D1_DATABASE_ID>
- KV：cloud-mail-totoro，ID <CLOUDFLARE_KV_NAMESPACE_ID>
- R2：cloud-mail-totoro，Standard 存储，桶不直接公开。
- Resend 发信域名：0xtotoro.com，域名认证已通过。

网站主域 0xtotoro.com 和 www 继续保留原来的网站记录。邮箱网页只使用 mail 子域。

## 当前阶段

Worker 和独立存储已部署，D1 已初始化。新管理员已注册，Resend 的仅发送密钥已配置到新实例的私有设置。正式根域 MX 已切到 Cloudflare，Google 公共 DNS 的 MX 缓存已刷新。正式地址已收到 Gmail 的邮件；从网页发往 Gmail、网页回复和正式域名的外部随机别名收信均已实测。附件经独立 R2 保存并下载，字节一致。

### 2026-10-18：MyOncode 联系地址与 Workspace 现状

- 新增 `myoncode@0xtotoro.com` 作为 MyOncode 联系地址，account_id=5，归属原管理员 user_id=1。通过现有外部 catch-all 来信自动创建；共用原登录账号，不新增密码或用户许可。
- Gmail 来信 `MYONCODE-MAIL-20261018-IN-01` 入库 email_id=14；通过 Cloud Mail 网页回复 `MYONCODE-MAIL-20261018-OUT-01` 入库 email_id=15，并进入本人 Gmail 收件箱。Gmail 认证结果显示 SPF、DKIM、DMARC 均通过。ORCID 验证邮件随后入库 email_id=16。
- 现用收发仍为 Cloudflare Email Routing、此 Worker 与 Resend；没有修改 Worker 代码或部署配置。
- 收件箱可见 2026-10-08 的 Google Workspace 商务新手版取消通知，及 2026-10-15 的重新激活邀请。下文“Google Workspace 仍启用时”的转送配置是迁移期历史，不能据此推断当前仍有 Workspace 邮箱订阅。
- 本次排查一度添加 `myoncode.com` 为 Workspace 待验证别名；已撤回并确认域名列表恢复，没有保存 DNSPod 验证/MX 记录，也没有恢复 Workspace 订阅。旧 Workspace 数据是否仍可恢复未核验。

Google Workspace 仍启用时，Gmail 的部分投递仍进入旧邮箱。已增加过渡规则 Totoro Mail migration bridge（ID a56d9）：只匹配 admin@example.com 的入站与内部接收邮件，保留 Google 原件，并额外通过 Totoro Cloudflare Mail 主机（route1.mx.cloudflare.net:25，TLS、CA、主机名验证全部启用）投递到新邮箱；TLS 连接验证通过。规则没有修改其他收件地址。Gmail 到随机别名的追加测试返回 Google 550 5.1.1 后，新增 Totoro Mail unrecognized recipients（ID 397c8）：仅匹配信包收件人正则 ^[^@]+@0xtotoro[.]com$，只处理非活跃的无法识别账号（Google UI 同时勾选已归档且有受托人的账号），排除活跃用户及群组，将入站及内部接收直接改送同一 Cloudflare 主机。复测 Gmail 全新别名成功，无需新增 Google 用户许可。

当前只开放 0xtotoro.com 收信。临时 test 子域已停用，测试邮件保留供复核。公开注册已关闭，网页已切换中文。已配置上游维护定时任务：每 30 分钟刷新分析缓存，每日北京时间零点重置每日额度并整理过渡记录；定时任务已部署，尚未等待自然触发。

最终 Worker 版本：b8844186-5336-4feb-9cfb-2d6719d6140d。

## 部署

先安装两个子项目的锁定依赖。pnpm 11 的构建许可仅开放已用到的构建依赖，见各子目录 pnpm-workspace.yaml。

在 mail-worker/ 使用已授权的 Cloudflare 凭据运行：

```sh
./node_modules/.bin/wrangler deploy -c wrangler-totoro.toml --secrets-file .totoro-secrets.local
```

.totoro-secrets.local 由本机生成，权限为 0600，包含 JWT Secret，已由 *.local 忽略。不要复制到公共文档、日志或版本库。

本机 cf 已有完整 Cloudflare 授权；原 Wrangler 独立登录只有 pages 权限。部署时把已授权的 cf 凭据临时提供给 Wrangler 进程，未扩大授权，也未把 Cloudflare 凭据写入项目。

## 验证

- 前端构建通过；上游的 NODE_ENV、Browserslist 和大分包提示尚未处理。
- 对象响应测试 4 项通过，覆盖 R2 数据与 HTTP 元数据、缺失对象 404、KV 兼容、网页分派。
- 已验证新网页部署和 Resend DNS 认证。
- 测试子域的随机别名自动建账并收到 Gmail 邮件；附件存入独立 R2，通过新 Worker 下载，内容逐字一致。
- 网页首次发信 CM-20261008-OUT-01 到 Gmail 收件箱，SPF、DKIM、DMARC 均通过。
- Gmail → admin@example.com：CM-20261008-ROOT-03 入库 email_id=5、account_id=1，网页正文可见。前两次切换测试仍进入旧 Google 邮箱，没有丢失。
- 网页回复 CM-20261008-REPLY-01 送达 Gmail，认证全部通过；Gmail 将这次回复分到垃圾邮件，已将这封确认正常的测试邮件移回收件箱。这不代表其他收件人不会遇到垃圾邮件分类。
- 通过 Resend 外部 API 投递 CM-20261008-EXTERNAL-04 到正式地址及随机别名 probe-root-20261008@0xtotoro.com：分别入库 email_id=8/9，随机别名自动创建 account_id=3，网页可见；附件 totoro-root-test.txt 共 69 字节，下载内容逐字一致。
- 站内同域自发 CM-20261008-ROOT-EXT-01 实际绕过外部邮件服务器，不计入外部收信证据。站内发送到尚未创建的别名会拒收；外部 catch-all 收信才会自动创建别名。
- Gmail → 全新别名 probe-gmail-20261008@0xtotoro.com：CM-20261008-GMAIL-ALIAS-03 入库 email_id=10、account_id=4，证明 Google 未注册地址的转送与外部自动建账成功。
- Cloudflare 与 Google 公共解析器均返回 Cloudflare MX，DNSSEC AD 校验通过；网站 A/CNAME/HTTPS 记录与切换前快照一致。

## 数据保护与恢复

DNS、catch-all 修改前后的快照在 本机 Cloudflare 备份目录/cloud-mail-totoro-20261008/。

旧 Cloud Mail 数据库、账号与设置没有复制到新实例，也没有修改。迁移实施时保留了 Google Workspace 订阅与邮件数据；2026-10-18 查到后续取消通知，当前恢复与数据保留状态见上方现状记录，不能继续视为启用状态。

若要回到 Google 收信，应先停用本轮 Google 的两条过渡规则，恢复快照中的 Google MX 和原 SPF，并保留新实例中的过渡期邮件。不要在未导出数据前删除任何数据库、缓存、存储桶或 Google 账号。

## 验收证据

证据目录：本机 Cloudflare 备份目录/cloud-mail-totoro-20261008/。external-root-send.json 保存外部 API 发信请求与 ID，external-root-attachment.json 保存附件校验结果，workspace-bridge-prepared.txt / enabled.txt 和 workspace-unrecognized-prepared.txt / enabled.txt 保存两条过渡规则，dns-final.json 保存最终 DNS，final-deploy.log 保存最终部署结果。密码和密钥不写入这些证据文件。

## 版本判断

当前 main 历史内可追溯的版本标签为 v3.0.0，但两个私有子包仍标为 0.0.0，Fork 之后还有多项此前未发布的变化。本轮交付个人实例部署，暂不升版本或创建公共 Release。若之后分发整个 Fork，应先汇总 v3.0.0 以来的变化；本轮收发验收不能替代此前全部改动的发布验收。

## 恢复部署配置

归档分支中的账号、D1 和 KV 标识及管理员邮箱使用占位值。部署时用所属 Cloudflare 账号和服务的配置填入。实际密钥由部署环境管理。
