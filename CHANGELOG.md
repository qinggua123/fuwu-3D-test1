# 变更记录

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循语义化版本。
未完成的遗留事项见 [OPEN_ISSUES.md](OPEN_ISSUES.md)。

## [Unreleased]

### Added

- `scripts/verify-ci.sh` 与 `bash deploy.sh release`：部署前强制要求 HEAD 已推送且 GitHub 四项检查全绿。
- 仓库接入 GitHub（`qinggua123/fuwu-3D-test1`），CI 在 Node 18/20/22 与 compose 校验上全部通过。
- GitHub Pages 发布：迁移到项目站 `https://qinggua123.github.io/fuwu-3D-test1/`，由 `.github/workflows/pages.yml` 在合并后自动构建发布；`SITE_BASE` 支持子路径部署，`scripts/publish-root-redirect.sh` 让根地址跳转到项目站，服务器直连作为镜像。
- 仓库设为 public 并启用 `main` 分支保护：4 项必需检查、PR 合并、禁止 force push/删除，管理员同样受约束。

### Fixed

- 已选货币仍报「选择支持的货币」：`<option>` 补显式 `value`、货币输入 trim+大写归一、
  静态资源加内容哈希 `?v=`，避免翻译改写文本或 HTML/JS 版本错配（PC-023）。

### 待办

- OI-001 配置真实联系渠道（发布阻塞）。
- OI-002 选择许可证并补充 `LICENSE` / `NOTICE`。
- OI-003 自定义域名与 HSTS（HTTPS 与索引已通过 GitHub Pages 解决）。

## [1.0.0] - 2026-12-10

首个可部署版本：四类计算入口、中英双语、32 种货币、Docker 单容器、纯静态。

### Added

- 成本 / 利润 / 耗材 / 失败四个计算入口，共用 `public/assets/calculator.js` 计算核心。
- 中英文双语站点：英文 `/`、简体中文 `/zh/`，导航切换、`hreflang`、`x-default`、双语 404。
- 32 种主流货币，只换单位不换汇，按各货币最小单位向上取整。
- 客户报价复制（含剪贴板不可用时的回退），本地计算、无上传、无第三方脚本。
- `src/` + `scripts/build.mjs` 单一来源构建：页面、`sitemap.xml`、`robots.txt`、
  `assets/i18n-*.js` 全部可复现，`npm run build:check` 校验产物。
- `prepare-seo.py`：校验 origin → 写 `seo-origin.txt` → 调构建；支持 `--revert`。
- nginx：`charset utf-8`、自定义 404、`Cache-Control`、COOP、每 IP 限流、`error_log`。
- Docker：镜像摘要固定、非 root、只读根文件系统、`cap_drop ALL`、资源与 PID 上限、健康检查。
- 端口改为 **18473**，支持 `PRINTCOST_PORT` / `PRINTCOST_BIND` 与 `.env`；默认仅环回。
- 45 项 Node 测试（计算、边界/属性、双语 DOM、构建、nginx/compose/Dockerfile 契约、SEO 往返）。
- GitHub Actions：Node 18/20/22 跑构建校验与测试；独立 job 校验 `docker compose config`。
- `.gitignore`、`.gitattributes`、`package.json` 脚本、README 部署与开发说明。

### Fixed

- nginx 未声明 charset 导致非 ASCII 字符乱码风险。
- 缺少 favicon、自定义 404；`/_headers` 可被直接访问。
- 四个计算页 HTML 完全重复，改为单一来源生成。
- `prepare-seo.py` 误操作后无法回退，且重复构建会丢失 canonical。
- 建议价格在费率+净利率接近 100% 时缺少提示；错误提示未与字段关联。
- `parse()` 拒绝数值型指数形式入参；货币格式测试依赖 ICU 空格宽度。
- 无 CI、无构建产物校验、无镜像摘要固定。

### Security

- 响应头：CSP（`connect-src 'none'`）、`nosniff`、`X-Frame-Options: DENY`、
  `Referrer-Policy: no-referrer`、`Permissions-Policy`、COOP。
- 容器：只读、非 root（uid 101）、`no-new-privileges`、`cap_drop ALL`、128 MB / 64 PID 上限。
- 仅允许 GET/HEAD，其余方法 403；`/_headers` 返回 404；每 IP 30 r/s（burst 60）。
