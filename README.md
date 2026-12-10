# PrintCost Tools｜Linux 部署说明

四个计算入口（中英双语），浏览器本地计算，支持 32 种主流货币。没有数据库、后端 API、用户登录、分析脚本或付费 AI。

**在线演示**：[英文版](https://qinggua123.github.io/fuwu-3D-test1/) · [中文版](https://qinggua123.github.io/fuwu-3D-test1/zh/)（GitHub Pages 项目站，自动 HTTPS，已开启索引）。旧根地址 `https://qinggua123.github.io/` 会跳转到项目站。服务器直连镜像：`http://43.166.134.9:18473/`，仅作预览，页面 canonical 指向项目站。

> **仓库可见性**：本仓库为 public，便于查看与反馈；但**尚未选择开源许可证**（`package.json` 为 `UNLICENSED`），默认保留所有权利，公开可见不等于授权复制或再分发。决定见 [OPEN_ISSUES.md](OPEN_ISSUES.md) 的 OI-002。

## 0. 本地开发与仓库初始化

- 仓库已初始化（`main` 分支，含 `.gitignore`、`package.json`、首个基线提交）。提交身份目前是占位值，请先改成你自己的：`git config user.name "你的名字" && git config user.email "你的邮箱"`。
- 依赖：Node 18.13+（构建与测试）与 Python 3（预览/SEO 入口）。无 npm 依赖，不需要 `npm install`。
- **页面只改 `src/site.mjs`、`src/i18n.mjs` 与 `src/layout.mjs`**，然后 `npm run build` 生成 `public/*/index.html`、`public/zh/*/index.html`、`public/assets/i18n-*.js`、`sitemap.xml`、`robots.txt`。直接改 `public/` 里的 HTML 会在下次构建时被覆盖。`npm run build:check` 用于确认提交的产物与源码一致（CI 会跑）。页面里的 css/js/i18n 引用会带内容哈希 `?v=…`，避免 HTML 与脚本版本错配。部署到子路径时用 `SITE_BASE=/项目名 npm run build`（Pages 工作流已内置）。
- **语言**：英文在 `/`，简体中文在 `/zh/`，导航栏末尾的 `中文 / EN` 可切换；两套页面共用计算核心与样式。新增语言只需在 `src/i18n.mjs` 的 `languages` 与 `ui` 中补一份文案。
- **货币**：下拉框提供 32 种主流货币（USD/EUR/CNY/GBP/JPY/KRW/INR/CAD/AUD/NZD/CHF/HKD/SGD/TWD/SEK/NOK/DKK/PLN/CZK/HUF/BRL/MXN/ZAR/TRY/AED/SAR/ILS/THB/MYR/IDR/PHP/VND），只换单位、不做汇率换算；取整按该货币最小单位（如 JPY/KRW/VND 为整数）。
- 测试：`npm test`（等价于 `node --test tests/*.test.cjs`），共 54 项，覆盖计算逻辑、中英文 DOM、构建产物、nginx/compose 配置与 SEO 脚本。预览：`PRINTCOST_PORT=18473 npm run preview`。
- 待办工单与验收标准见 [TICKETS.md](TICKETS.md)；范围与公式见 [SPEC.md](SPEC.md)，7 天节奏见 [TASKS.md](TASKS.md)。

## 0.1 Git 版本管理

- **分支**：`main` 始终保持可部署（trunk-based）。改动开短分支 `feat/xxx`、`fix/xxx`，合并前跑
  `npm run build:check && npm test && bash -n deploy.sh`。
- **提交信息**：沿用 Conventional Commits（`feat:` / `fix:` / `docs:` / `chore:` / `test:`），一次提交只做一件事。
- **标签**：发布用语义化版本 `git tag -a v1.0.1 -m "..."`；当前基线是 `v1.0.0`。里程碑记录在
  [CHANGELOG.md](CHANGELOG.md)。
- **日常检查**：`git status`、`git log --oneline --graph --decorate`、`git tag -l`。
- **回滚部署**：`git switch --detach v1.0.0 && bash deploy.sh up`，验收后 `git switch main`。
- **远程（可选）**：`git remote add origin <仓库地址> && git push -u origin main --tags`。
- **分支保护**：仓库为 public 后已在 `main` 启用保护：必须走 PR 合并、4 项必需检查
  （`test (18)`、`test (20)`、`test (22)`、`compose`）全绿且分支最新、需解决会话、禁止 force push 与删除；
  `enforce_admins=true`，管理员同样不能绕过。紧急情况下由管理员在 Settings → Branches 临时调整。
- **发布门禁**：从 git 检出发布请用 `bash deploy.sh release`，它先跑 `scripts/verify-ci.sh`
  （HEAD 必须等于 `origin/main` 且 4 项检查全绿）再 `up`，作为分支保护之外的第二道防线；
  `bash deploy.sh up` 仍保留给 ZIP 部署与离线回滚。
- **不入库**：`.env`（绑定地址/端口）、`node_modules/`、`__pycache__/`、`*.zip`。
  `seo-origin.txt` 是发布开关，开启索引后建议提交，便于 CI 复现 canonical。
- **提交身份**：`git config user.name "..."`、`git config user.email "..."`（当前仓库是占位值，历史提交也使用该占位身份）。
- **遗留事项**：未解决的发布前事项统一记在 [OPEN_ISSUES.md](OPEN_ISSUES.md)。

## 1. Linux 云服务器：Docker 启动（默认私有）
把 ZIP 上传到你有写权限的目录，解压后执行：

```bash
unzip PrintCost-Tools-Linux-v1.0.zip
cd '副业探索/printcost-tools'
bash deploy.sh up
bash deploy.sh smoke
```

前提：Docker Engine 28+、Docker Compose 2.20+（`up --wait` 需要）、Buildx、可用的 Docker 权限、curl（用于 smoke）；首次需要下载镜像。`deploy.sh up` 会在启动前检查 Engine/Compose/Buildx 版本并给出可操作的报错。未装时按照 https://docs.docker.com/engine/install/ 选择发行版，按 https://docs.docker.com/compose/install/linux/ 确认 Compose 插件。不要为了方便给不可信用户 Docker 访问权。默认端口 **18473**（不是 8080，且低于 Linux 临时端口范围），默认绑定 **127.0.0.1**，不改系统防火墙、不装新软件、不停止其他项目。端口或绑定地址可用 `PRINTCOST_PORT` / `PRINTCOST_BIND` 或项目根目录的 `.env`（参考 `.env.example`，已被 git 忽略）覆盖；`deploy.sh` 只解析这两个键。镜像默认固定到 `nginxinc/nginx-unprivileged:stable-alpine3.24@sha256:f5116ed4…`（2026-10-19 核验），需要换版本时用 `NGINX_IMAGE` 覆盖并重新核验摘要。

在你的电脑另开终端（登录用户和服务器地址用真实值）：

```bash
ssh -N -L 127.0.0.1:18473:127.0.0.1:18473 username@SERVER_IP
```

浏览器打开 http://127.0.0.1:18473 。不用开放腾讯云安全组。若本地 18473 有冲突，可把 SSH 命令第一个 18473 改成 28473，再访问本地 28473。Docker 低于 28 时脚本拒绝启动以规避旧版本 localhost 发布边界问题。临时预览可在无 Docker 时使用 `bash deploy.sh preview`（需 Python 3，仅环回，非生产 HTTP 服务，无 Nginx 响应头）。

排障：`bash deploy.sh config`、`bash deploy.sh status`、`bash deploy.sh logs`。仅停止此项目：`bash deploy.sh down`。没有持久数据卷。升级前备份旧 ZIP，回滚时用旧版本目录运行旧包的 up；避免同端口同时启动两个实例。

`smoke` 现在会检查全部路由、自定义 404、`/_headers` 不可访问、healthz、CSP、`Content-Type: text/html; charset=utf-8`、`X-Content-Type-Options`、`X-Frame-Options`、`Referrer-Policy` 和 `Cache-Control`。

镜像漏洞复核（可选，需登录 Docker Hub 或用本地扫描器）：`docker scout cves nginxinc/nginx-unprivileged@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03` 或 `trivy image nginxinc/nginx-unprivileged@sha256:f5116ed4…`。升级摘要前先跑一次并把结果记入变更单。

容器默认关闭 access log 以配合隐私说明。临时排查时用 `docker compose exec web nginx -T` 查看合并后的配置；需要请求日志时，临时把 `nginx.conf` 的 `access_log off;` 改为 `access_log /dev/stdout;`（`read_only` 不需要改），排查后改回并重新 `bash deploy.sh up`。注意这会把访问元数据写入容器日志。

## 2. 正式公开：GitHub Pages 项目站（当前方式）

- 正式地址：`https://qinggua123.github.io/fuwu-3D-test1/`（英文）与 `https://qinggua123.github.io/fuwu-3D-test1/zh/`（中文）；由本仓库通过 GitHub Actions 发布，HTTPS 由 GitHub 自动提供。
- 发布：合并到 `main` 后，`.github/workflows/pages.yml` 自动执行 `build:check` → `npm test` → `SITE_BASE=/fuwu-3D-test1 npm run build` → 上传 `public/` 到 Pages；也可在 Actions 页面手动 `workflow_dispatch`。上传前会删除 `public/_headers`（Pages 不支持）。
- 首次启用：仓库 Settings → Pages → Source 选 **GitHub Actions**（本项目已通过 API 开启，`build_type=workflow`）。
- 子路径：`SITE_BASE` 让同一份源码既能跑在根路径（服务器）也能跑在 `/fuwu-3D-test1/`（Pages）；改项目名时同步改工作流里的 `SITE_BASE`。
- canonical、`hreflang`、`robots.txt`、`sitemap.xml` 的站点根存在 `seo-origin.txt`（当前 `https://qinggua123.github.io/fuwu-3D-test1`，已提交，CI 会校验）。换地址用 `python3 prepare-seo.py https://新地址[/子路径]`，回退用 `--revert`。
- 根路径 `https://qinggua123.github.io/` 现在是一个跳转页：`bash deploy.sh root` 把用户站仓库替换为指向项目站的 `meta refresh` + 链接（带 `noindex`），保证旧链接不失效。
- GitHub Pages 实测已强制 HTTPS 并下发 `Strict-Transport-Security`（`max-age=31556952`），但 **不支持 `_headers`**：CSP、COOP、X-Frame-Options、Referrer-Policy、Permissions-Policy、Cache-Control 等响应头不会下发，只剩 HTML 内的 meta CSP，也没有每 IP 限流；HTML 缓存为 `max-age=600`。需要完整响应头时用第 1 节的 nginx 或下面的 Cloudflare Pages。
- 服务器直连（2.2）保留为镜像/预览；它的页面 canonical 指向项目站，避免重复收录。不需要公网直连时把 `.env` 的 `PRINTCOST_BIND` 改回 `127.0.0.1`。

### 2.1 备选：Cloudflare Pages
- 用 [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) 上传 **public** 目录中的文件，而非整个源码 ZIP。可先拿到实际 pages.dev 地址，无须腾讯云承担访问流量。若部署在子路径，构建时加 `SITE_BASE=/子路径`，并把 origin 写成含子路径的站点根。
- 确认实际 HTTPS 地址及联系渠道后，在 `src/site.mjs` 设置 `contactEmail` 并 `npm run build`；然后运行 `python3 prepare-seo.py https://你的实际项目.pages.dev`（换成完整真实英文主机名）。该命令把 origin 写入 `seo-origin.txt`，再调用 `npm run build` 生成 canonical、robots 和 sitemap（需要 Node 18+）。`python3 prepare-seo.py --revert` 可回到 noindex 默认。之后再重传 **public** 目录。发布前验证 sitemap、robots、HTTPS、CSP 和复制报价。`_headers` 是给 Pages 的；Linux 容器的响应头来自 `nginx.conf`，两者由测试保证一致。
- 若未来在腾讯云正式承载公网，请先确保公网 HTTPS 和已有反向代理可安全配置；仅让反代转发给 127.0.0.1:18473。若反代也在容器里，不能把其自己的 127.0.0.1 当宿主机；按现有网络拓扑再接，不要照搬。

### 2.2 备选：服务器直连 HTTP（镜像/预览）

没有域名时无法申请受信任的 HTTPS 证书，因此只能暴露明文 HTTP。适合先验证需求，不适合处理敏感信息；本站所有计算都在浏览器本地完成，不会上传金额或客户数据，风险主要是内容被篡改或链路被监听。

```bash
cp .env.example .env      # 首次
# 编辑 .env：PRINTCOST_PORT=18473、PRINTCOST_BIND=0.0.0.0
bash deploy.sh up
bash deploy.sh smoke
```

- 端口 **18473**（可通过 `.env` / `PRINTCOST_PORT` 修改），在云厂商安全组放行 **TCP 18473** 入站；这是唯一需要的手动网络配置，本仓库不改安全组和系统防火墙。
- nginx 已带每 IP 限流（`30r/s`、burst 60、超限 429）与只读静态文件，容器只 `cap_drop ALL` 且非 root。
- 访问地址：`http://服务器公网IP:18473/`。
- 回退到私有模式：把 `.env` 的 `PRINTCOST_BIND` 改回 `127.0.0.1`（或删除 `.env`）后重新 `bash deploy.sh up`，并在安全组移除该端口。
- 拿到域名后建议改用反向代理 + Let's Encrypt 自动 HTTPS，或直接把 `public/` 上传 Cloudflare Pages；届时把 `PRINTCOST_BIND` 改回 `127.0.0.1` 并加 HSTS。
- 上线后在手机和电脑测试。打开开发者工具 Network，页面加载后改变输入/复制报价，应没有计算数据请求。默认 noindex 和 robots 不代表访问控制；保密靠不发布或真实认证。

## 3. 复现核算
```bash
node --test tests/*.test.cjs
```
默认样例：150 g、22/kg、5 小时、150 W、0.25/kWh、0.20/h、人工 3、失败率 10%、平台 10%、目标毛利口径为销售额中的 **净利率 30%**。结果：生产成本约 USD 7.99，建议价 USD 13.32。该示例为估算，不是平台推荐价。


## 本包测试记录

已验证：45 项 Node 用例（计算逻辑与边界/属性测试、中英文 DOM/剪贴板/限流提示、构建产物与语言一致性、nginx/compose/Dockerfile 契约、`prepare-seo.py` 双语生成与幂等/非法 origin/回滚）、Shell 语法及版本检查分支、Compose YAML 结构。已在 Ubuntu 26.04 服务器用 Docker 29.1.3 / Compose 2.40.3 实际部署 18473 端口并通过 `smoke`（路由、404、charset、安全头），外部可达性取决于云安全组是否放行 TCP 18473。真实手机/桌面与浏览器 Network 面板仍需人工验收。
