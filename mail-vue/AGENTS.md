# mail-vue/

> L2 | 父级: ../AGENTS.md

package.json: Vue/Vite 依赖和构建命令。
pnpm-lock.yaml: 前端依赖锁定版本。
pnpm-workspace.yaml: 本机 pnpm 11 的限定构建依赖许可。
vite.config.js: Vue 插件、PWA、路径与输出目录。
index.html: 前端 HTML 入口。
jsconfig.json: JavaScript 路径配置。
.env.dev: 开发环境公开构建参数。
.env.remote: 远端开发公开构建参数。
.env.release: 发布构建参数，输出到 ../mail-worker/dist。
src/: 登录、收件箱、管理和邮件编写界面。
public/: 图标、编辑器与其他静态资源。
node_modules/: 被 Git 忽略的安装依赖。

[PROTOCOL]: 变更时更新此头部，然后检查 AGENTS.md
