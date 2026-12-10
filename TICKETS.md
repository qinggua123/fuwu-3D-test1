# TICKETS：PrintCost Tools 完善清单

本文件是 v1.0 代码审查后的工单台账。仍未关闭的发布前事项见 [OPEN_ISSUES.md](OPEN_ISSUES.md)。每条工单包含**证据、影响、建议方案、验收标准**，可直接拆成独立提交或 PR。
状态：`OPEN` / `DONE`。优先级：P1（上线前应处理）/ P2（下一个迭代）/ P3（可选优化）。

## 一、本轮已完成（初始化）

| 项 | 说明 |
| --- | --- |
| Git 仓库 | `git init -b main`，已创建首个基线提交（`chore: initial commit`） |
| `.gitignore` | 忽略 `node_modules/`、`__pycache__/`、`.env*`、`*.zip`、编辑器与系统文件；不忽略 `public/` 产物 |
| `package.json` | `private`、`type: commonjs`（保持 `require('../public/assets/calculator')` 与浏览器 UMD 均可用）、`npm test` 等脚本、`engines.node >=18.13`；无任何 npm 依赖，不引入 lockfile |
| README | 新增「本地开发与仓库初始化」小节 |

> 注意：仓库内 git 提交身份目前是占位值 `PrintCost Tools <noreply@printcost.local>`，请改为你自己的身份。

## 二、验证记录（本轮实际执行）

| 检查 | 命令 | 结果 |
| --- | --- | --- |
| 逻辑 + DOM 测试 | `node --test tests/*.test.cjs`（Node v22.22.1） | 12/12 通过 |
| `package.json` 后回归 | `npm test` | 12/12 通过 |
| Shell 语法 | `bash -n deploy.sh` | 通过 |
| Python 语法 | `ast.parse(prepare-seo.py)` | 通过 |
| SEO 生成 | 在 `/tmp` 副本运行 `prepare-seo.py https://printcost.pages.dev` | 生成 7 条 canonical、robots 放开、sitemap 非空；二次运行 md5 一致（幂等）；`http://`、带端口、带路径、带 userinfo、`localhost` 均被拒绝 |
| 计算核心抽查 | 手动构造边界输入 | `fee+margin=100 → recommended=null`、`failure=99` 正常、`1e3`/负数/空值被拒、`" 150 "` 与前导零被接受 |
| 页面一致性 | 脚本比对四个计算页的 `.layout` 区块 | 四页 HTML **完全相同**（每页 3140 字符），确认重复维护问题（PC-001） |

未执行（本机环境限制）：Docker/NGINX 不存在，容器启动、真实响应头、真机与窄屏、浏览器 Network 面板仍未验收。

## 三、工单总览

| ID | 优先级 | 领域 | 标题 | 状态 |
| --- | --- | --- | --- | --- |
| PC-001 | P1 | 可维护性 | 四个计算页表单/结果区 HTML 完全重复（4×3140 字符） | DONE |
| PC-002 | P1 | 服务端 | `nginx.conf` 未声明 `charset utf-8`，页面含非 ASCII 字符 | DONE |
| PC-003 | P1 | 体验/服务端 | 缺 favicon 与自定义 404 页面 | DONE |
| PC-004 | P1 | 上线 | Contact 页无真实联系渠道（发布阻塞） | BLOCKED（待真实渠道） |
| PC-005 | P1 | 供应链 | 镜像 tag 浮动，未锁定 digest，无镜像扫描 | DONE |
| PC-006 | P2 | 测试 | HTTP 路由/安全头校验依赖 Docker，不可离线复现 | DONE |
| PC-007 | P2 | 测试 | `prepare-seo.py` 无自动化测试 | DONE |
| PC-008 | P2 | 测试 | 计算核心边界/属性测试缺失 | DONE |
| PC-009 | P2 | 可访问性 | 结果区无 `aria-live`，错误未关联字段，无跳转链接 | DONE |
| PC-010 | P2 | 安全头 | 缺缓存策略与 COOP/HSTS（Pages 与反代场景） | DONE（HSTS 待域名） |
| PC-011 | P2 | 体验 | 费率+目标利润率接近 100% 时建议价爆炸且无提示 | DONE |
| PC-012 | P2 | SEO | sitemap 收录法务页且首页不在首位 | DONE |
| PC-013 | P2 | 工程 | 无 CI（测试/语法/配置校验） | DONE |
| PC-014 | P3 | 健壮性 | `parse()` 拒绝数值型指数形式入参（`1e-7`） | DONE |
| PC-015 | P3 | 合规 | 未选择 LICENSE，无第三方 NOTICE | OPEN（待许可决策） |
| PC-016 | P3 | 部署脚本 | 未校验 Compose ≥ 2.20 / buildx，健康检查绑定 busybox | DONE |
| PC-017 | P3 | 可观测性 | `access_log off` 后无按需开启说明 | DONE |
| PC-018 | P3 | 测试 | 货币格式断言依赖 ICU 数据 | DONE |
| PC-019 | P1 | 部署 | 无域名公网部署：改用 18473 端口、可配置绑定地址、每 IP 限流 | DONE |
| PC-020 | P1 | 国际化 | 仅英文界面，无中文页面 | DONE |
| PC-021 | P2 | 货币 | 仅 12 种货币，取整与本地化未覆盖 | DONE |
| PC-022 | P2 | 工程 | 私有仓库 Free 计划无法开启分支保护（改用发布门禁） | DONE |
| PC-023 | P1 | 缺陷 | 已选货币仍提示「选择支持的货币」 | DONE |
| PC-024 | P1 | 部署 | 发布到 GitHub Pages（免费 HTTPS + 索引） | DONE |
| PC-025 | P1 | 部署 | 迁移到 GitHub Pages 项目站 `/fuwu-3D-test1/`，根路径保留跳转 | DONE |

## 四、工单详情

### PC-001 · P1 · 四个计算页 HTML 重复
- **位置**：`public/index.html`、`public/profit/index.html`、`public/filament/index.html`、`public/failure/index.html`
- **现象**：每页内嵌同一份 12 字段表单 + 结果面板，逐字节相同（脚本比对确认）。改一个标签/字段需改 4 处，且四个入口目前输入项完全一样，与 SPEC「各有独立入口」的定位不符。
- **风险**：改漏 → 页面间行为/文案漂移；测试只覆盖 `index.html`，其余三页无 DOM 断言。
- **建议**：二选一
  1. 构建期模板（无运行时依赖）：`templates/page.html` + 数据文件，`npm run build` 生成 `public/`；或
  2. 运行时注入：把表单/结果块放进 `assets/app.js` 的模板字符串，页面只保留标题与说明。
  另建议按入口裁剪字段（如 filament 页只显示材料相关项）。
- **验收**：四页共享单一来源；新增一个字段只改 1 处；`npm test` 增加四页 DOM 一致性断言；`public/` 仍为纯静态可直传 Pages。

### PC-002 · P1 · 缺少 `charset utf-8`
- **位置**：`nginx.conf`（`server` 块）
- **现象**：页面正文含 `— ÷ × − ·` 等非 ASCII 字符，`Content-Type` 由 nginx 默认发出 `text/html`，未带 `charset=utf-8`。浏览器可回落到 `<meta charset="utf-8">`，但非 HTML 嗅探场景（curl、旧客户端、部分反代/CDN 变换）存在乱码风险。
- **建议**：`charset utf-8;`，并确认 `Content-Type` 为 `text/html; charset=utf-8`（`text/plain`、`text/css`、`application/javascript` 同样受益）。
- **验收**：`curl -I http://127.0.0.1:8080/` 含 `charset=utf-8`；`curl http://127.0.0.1:8080/healthz` 头部同为 UTF-8；`bash deploy.sh smoke` 增加该断言。

### PC-003 · P1 · 缺 favicon 与 404 页
- **位置**：`public/`、`nginx.conf`
- **现象**：无 `favicon.ico`/`favicon.svg`，无 `404.html`。浏览器每次访问产生一次 404 请求（`access_log off` 掩盖）；错误路径返回 nginx 默认页，风格与站点不一致，且默认页暴露 nginx 版本风险已被 `server_tokens off` 缓解但仍不统一。
- **建议**：加内联 SVG favicon（`<link rel="icon" href="/favicon.svg" type="image/svg+xml">`，CSP 已允许 `img-src 'self'`）；加 `public/404.html`，nginx `error_page 404 /404.html;`；Pages 侧由 `public/404.html` 自动生效。注意 CSP 与 `limit_except` 不冲突。
- **验收**：`curl -o /dev/null -w '%{http_code}' /nope` 为 404 且返回自定义页；`/favicon.svg` 为 200；smoke 覆盖这两条。

### PC-004 · P1 · Contact 无真实渠道
- **位置**：`public/contact/index.html`
- **现象**：正文仅为占位说明「not configured in this package」，无邮箱/表单/社区链接。SPEC 与 TASKS Day 5 均要求发布前配置。
- **建议**：写入已核验的 `mailto:`（或用 GitHub Issues 链接，避免收信系统），同步更新 `privacy` 的「host may process metadata」表述；`form-action 'none'` 下不要引入表单提交。
- **验收**：Contact 页存在真实可达渠道，点击可用；`prepare-seo.py` 生成的 canonical 与新内容无冲突；发布检查表勾掉本项。

### PC-005 · P1 · 镜像未固定 digest
- **位置**：`Dockerfile`、`compose.yaml`、`README`
- **现象**：`ARG NGINX_IMAGE=nginxinc/nginx-unprivileged:stable-alpine` 为浮动 tag，`compose` 默认同值；README 仅口头建议「用摘要锁定」，代码未强制。
- **建议**：查得经核验的 `@sha256:` 摘要后写入 `compose.yaml` 默认值（可用 `NGINX_IMAGE` 覆盖），README 记录摘要与查询日期；增加 `trivy image`/`docker scout cves` 的本地检查命令（不强制进 CI）。
- **验收**：默认构建不联网解析 tag 漂移；`docker compose config` 显示 digest；README 有摘要与复核日期。

### PC-006 · P2 · HTTP 验收不可离线复现
- **位置**：`deploy.sh`（`smoke`）
- **现象**：路由/响应头/CSP 断言只存在于 `smoke`，需 Docker + 运行中容器；README 的「12 条本地 HTTP 路由已验证」无法在无 Docker 环境复跑，且 smoke 未校验 `_headers` 404、404 页、charset、`noindex`。
- **建议**：新增 `tests/http.test.cjs`（Node 内置 `http` + `child_process` 起 `python3 -m http.server` 或直接读配置断言），或在 `deploy.sh` 增加 `smoke:static` 用临时目录+Python 校验文件级约定；CSP 字符串从 `nginx.conf` 与 `_headers` 双源比对。
- **验收**：无 Docker 时 `npm run test:static` 可校验路由清单/文件名/CSP 一致性；有 Docker 时 `smoke` 覆盖 charset、404、favicon、`/_headers`。

### PC-007 · P2 · `prepare-seo.py` 无测试
- **位置**：`prepare-seo.py`
- **现象**：本轮人工验证了生成、幂等与 5 类非法 origin，但未固化。另：生成是**就地改写**（删除 `noindex`），误跑后无提示，靠 git 回滚。
- **建议**：`tests/seo.test.cjs` 用临时目录副本 + `python3` 断言：canonical 数量=页面数、robots 内容、sitemap 非空、二次运行 md5 不变、非法 origin 退出码非 0；运行时打印「已移除 noindex，请确认已可公开」警告。
- **验收**：`npm test` 覆盖上述断言；误操作有显式提示。

### PC-008 · P2 · 边界/属性测试缺失
- **位置**：`tests/calculator.test.cjs`
- **缺口**：`fee+margin` 恰为 100 的边界（`recommended=null`）、`fixed fee` 计入**建议价**（现只测了手动价）、`failure` 与 `retry` 的单调性、随机输入的 `actualMargin >= target`（属性测试）、前导零/前后空格、`grams=0`/`hours=0` 全零输入、JPY 手动价取整。
- **建议**：补 6–8 条表格驱动用例 + 一个 200 次随机属性测试（固定种子）。
- **验收**：新增用例在修复前后均明确表达意图；`npm test` 全绿；覆盖上述分支。

### PC-009 · P2 · 可访问性
- **位置**：`public/index.html` 等四页 + `public/assets/app.js`
- **现象**：结果区无 `aria-live`（输入即算，屏幕阅读器不播报）；错误文本 `role="alert"` 但未与具体输入建立 `aria-invalid`/`aria-describedby`；无 skip link；`#quote-text` 隐藏/显示时无焦点管理。
- **建议**：结果容器 `aria-live="polite" aria-atomic="true"`；出错字段加 `aria-invalid="true"`，错误区 `aria-describedby`；导航后加 `<a class="skip" href="#main">`；页面主区加 `id="main"`。
- **验收**：键盘 Tab 顺序合理；NVDA/VoiceOver 能听到结果变化与错误；`axe` 无 serious/critical（可用浏览器扩展人工验证）。

### PC-010 · P2 · 响应头加固
- **位置**：`public/_headers`、`nginx.conf`
- **现象**：无缓存策略（`/assets/*.js|css` 每次重验证）；无 `Cross-Origin-Opener-Policy`；Pages 场景无 HSTS（可在自定义域启用后加）。
- **建议**：`/assets/*` 设 `Cache-Control: public, max-age=31536000, immutable`（需带版本或内容哈希，否则改名为 `style.v1.css`）；HTML 设 `Cache-Control: no-cache`；`Cross-Origin-Opener-Policy: same-origin`；HSTS 仅在确认全站 HTTPS 后加。
- **验收**：Pages 与 Docker 两侧头一致（除 HSTS）；改资源后无需强刷即可更新（或明确说明需 bust）。

### PC-011 · P2 · 建议价极端值无提示
- **位置**：`public/assets/calculator.js`（`divisor>0` 分支）
- **现象**：`fee+margin=99.99%` 时建议价 79,861.12（成本 7.99），数学正确但业务不可用；UI 无任何提示，用户可能误复制。
- **建议**：当 `100-fee-margin < 5`（可配置阈值）时在错误/提示区给出「利润率设置导致价格失真，请复核」；或对建议价加上限（如成本的 100 倍）并提示。不改变公式本身。
- **验收**：边界输入出现明确提示；正常输入无提示；补充对应用例。

### PC-012 · P2 · sitemap 收录与排序
- **位置**：`prepare-seo.py`
- **现象**：`sorted(root.rglob("index.html"))` 得到 about/contact/failure/filament/index/privacy/profit，首页不在首位；privacy/contact 属法务页，通常不需索引。
- **建议**：首页固定首位；维护 `INDEXABLE = ["", "profit", "filament", "failure"]` 白名单，法务页仅生成 canonical、不入 sitemap；README 说明取舍。
- **验收**：sitemap 首条为站点根；法务页不在 sitemap 但 canonical 正常。

### PC-013 · P2 · 无 CI
- **位置**：仓库根
- **现象**：无 `.github/workflows`，回归全靠手工；本机也无 Docker/NGINX/shellcheck，配置类改动无法在提交前验证。
- **建议**：`ci.yml`：`node --test`、`bash -n deploy.sh`、`python3 -m py_compile prepare-seo.py`、`docker compose config -q`（GitHub runner 自带 Docker）、可选 `hadolint`/`shellcheck`。不上传 `public/`。
- **验收**：PR 自动跑测试；失败阻断合并；workflow 不引入密钥。

### PC-014 · P3 · `parse()` 拒绝指数形式数字入参
- **位置**：`public/assets/calculator.js` `parse()`
- **现象**：`calculate({grams: 1e-7})` 报错，因为 `String(1e-7) === "1e-7"` 不匹配正则。浏览器 `FormData` 恒为字符串，故仅影响以数字调用 `PrintCost.calculate` 的外部使用者（含测试）。
- **建议**：`parse` 内 `typeof value === 'number'` 时先校验 `Number.isFinite` 再走范围检查；或文档化「只接受字符串」。
- **验收**：数字与字符串入参行为一致；补充用例。

### PC-015 · P3 · 未选 LICENSE / NOTICE
- **位置**：仓库根、`DEPENDENCIES.md`
- **现象**：`package.json` 用 `UNLICENSED`（私有），仓库无 `LICENSE`；DEPENDENCIES 已列镜像许可但无 NOTICE 汇总。公开站点 ≠ 开源代码，需显式决定。
- **建议**：若保持私有，加一段「All rights reserved，不授权再分发」的 `LICENSE`；若开源，选 MIT/Apache-2.0 并同步 `package.json`。镜像再分发前按 DEPENDENCIES 核查 SBOM。
- **验收**：许可选择明确并随仓库提交；`package.json` 与 `LICENSE` 一致。

### PC-016 · P3 · 部署脚本环境校验不足
- **位置**：`deploy.sh`
- **现象**：只跑 `docker compose version` 判断存在，未验证 `up --wait/--wait-timeout`（Compose ≥ 2.20）与 BuildKit（`COPY --chmod` 需要）；健康检查硬编码 `/bin/busybox wget`，换基础镜像即失效。
- **建议**：解析 Compose 版本号并给出最低版本提示；构建前 `docker buildx version`；healthcheck 改用镜像自带 `wget`/`curl` 的探测并注释依据，或在 Dockerfile 内定义 `HEALTHCHECK`。
- **验收**：低版本 Compose 给出可操作报错而非晦涩参数错误；换镜像 tag 时 healthcheck 有文档提示。

### PC-017 · P3 · 排障信息不足
- **位置**：`nginx.conf`（`access_log off`）
- **现象**：为隐私关闭 access log，但 404、扫描、反代错配等问题无迹可循；README 未说明如何在容器内临时开启。
- **建议**：保留 `error_log /dev/stderr warn`（默认即 stderr）；README 增加「临时排查：`docker compose exec web sh -c 'nginx -T'` / 临时挂载 conf 打开 access_log」说明，并注明隐私影响。
- **验收**：README 有可复制的排障命令；默认仍不记录访问日志。

### PC-018 · P3 · 货币断言依赖 ICU
- **位置**：`tests/ui.test.cjs`
- **现象**：断言 `'USD\u00a013.32'`（不换行空格）依赖 Node 的 full-icu 与 locale 数据；small-icu 构建或不同 Node 版本可能格式不同。
- **建议**：断言前把 `\u00a0`/普通空格归一化，或只断言数字部分；README 注明 Node 18+ 官方构建。
- **验收**：CI 多 Node 版本（18/20/22）稳定通过。

### PC-019 · P1 · 无域名公网部署
- **背景**：服务器有公网 IP、无域名，因此无法使用受信任 HTTPS。
- **改动**：端口 8080 → **18473**（nginx/compose/healthcheck/EXPOSE/deploy.sh 全链路一致，低于 Linux 临时端口范围，不在 `/etc/services`）；compose 端口映射改为 `${PRINTCOST_BIND:-127.0.0.1}:${PRINTCOST_PORT:-18473}:18473`；新增 `.env.example`，`deploy.sh` 只解析 `.env` 中的 `PRINTCOST_PORT`/`PRINTCOST_BIND` 并校验 IPv4；nginx 增加每 IP 限流（30r/s、burst 60、429）。
- **验证**：容器 healthy；`smoke` 通过；`ss` 显示 `0.0.0.0:18473`；8080 已关闭；外部 6 个探测节点访问 18473 全部超时、访问 22 成功 → 阻塞点在云安全组，主机防火墙策略为 ACCEPT，未做改动。
- **放行后复验**：安全组放行 TCP 18473 后，外部 6 个节点对 `http://<SERVER_IP>:18473/` 与 `/zh/` 均返回 200；本机 `curl` 经公网 IP 亦为 200；并发 200 请求中 113 次被限流为 429，2 秒后恢复 200。无域名期间保持 `noindex` + `robots Disallow`；拿到域名后按 README 2 节生成 canonical 并改用 HTTPS。

### PC-020 · P1 · 中英文双语
- **结构**：新增 `src/i18n.mjs`（`languages` + 全量文案 + 运行时字符串）；页面按语言生成 `/` 与 `/zh/` 两棵树，共 14 个页面；`<html lang>`、`hreflang`/`x-default`、语言切换链接、`aria-current` 全部由构建生成。
- **运行时**：构建产出 `public/assets/i18n-en.js` / `i18n-zh.js`（`globalThis.PRINTCOST_UI`），`app.js` 用它本地化校验错误、100% 提示、<5% 警告、屏幕阅读器播报、客户报价与复制状态；缺失时回退英文。
- **错误模型**：`calculator.js` 的错误改为带 `code/key/min/max`，界面按语言拼装，程序化调用仍保留英文 message。
- **验证**：45/45 测试通过；双语页面标题/描述唯一、语言互链、404 双语、`prepare-seo.py` 生成 14 条 canonical 与 8 条 sitemap URL。

### PC-021 · P2 · 32 种货币
- **改动**：`calculator.js` 的 `currencies` 扩到 32 种（含 CNY、KRW、HKD、TWD、SGD、SAR、AED、VND 等）；`tests/calculator.test.cjs` 覆盖全部代码与最小单位，`tests/ui.test.cjs` 覆盖 JPY/KRW/CNY/VND 的中英文显示。
- **说明**：取整仍按 `Intl.NumberFormat` 的 `maximumFractionDigits`（JPY/KRW/VND/IDR 为整数），只换单位不换汇。

### PC-023 · P1 · 已选货币仍提示「选择支持的货币」

**现象**：在 `/zh/` 或 `/` 选好货币后点击「计算」，仍显示「选择支持的货币。/ Choose a supported currency.」。线上页面与 `calculator.js` 的货币集合完全一致（32 种，`docker exec md5sum` 与仓库一致），因此不是部署缺文件。

**根因（主）**：生成的 `<option>` 只有文本、**没有 `value` 属性**。按 HTML 规范，此时提交值回退为选项的**可见文本**；浏览器翻译（Google Translate、微信/QQ 浏览器）或扩展一旦改写文本（`USD → 美元`），`FormData` 就送出 `美元`，`calculator.js` 的 `currencies.includes()` 判定失败。同一原因也会让 `US dollar`、`usd`、` CNY ` 等写法失败。

**根因（次）**：静态资源 URL 没有版本号。若浏览器在启用 `Cache-Control: no-cache` 之前缓存过旧 `calculator.js`（12 种货币），而页面已更新为 32 种，选择新货币（如 KRW）也会触发同一报错。

**修复**

1. `src/layout.mjs`：输出 `<option value="USD">USD</option>`，提交值不再依赖可见文本；`<select autocomplete="off">` 降低浏览器恢复旧状态的概率。
2. `public/assets/calculator.js`：`currency` 先 `trim().toUpperCase()` 再校验，并返回归一化代码（`usd`、` CNY ` 均可）。
3. `scripts/build.mjs`：对 css/js/i18n/favicon 计算内容哈希，页面统一引用 `?v=<10 位 hex>`；HTML 与脚本版本不可能再错配。
4. 测试：每个 `<option>` 必须有 `value` 且与 `currencies` 数组完全一致、不允许无 `value` 选项；资源哈希一致性；货币大小写/空格归一；`美元` 仍按未知货币拒绝。

**验收**：翻译或改写选项文本后提交值仍为 `USD`；32 种货币均可计算；`npm test` 49/49；`build:check` 通过；部署后 `smoke` 通过。

### PC-024 · P1 · 发布到 GitHub Pages

**动机**：没有域名，服务器只能提供明文 HTTP；需要可信 HTTPS 与可索引地址，同时保留免费。

**实现**

- 第一阶段：用户站仓库 `qinggua123/qinggua123.github.io`（public），站点落在根路径；由 `scripts/publish-pages.sh` 推送 `public/`（剔除 `_headers`、写 `.nojekyll`、`GIT_ASKPASS` 传令牌）。
- 第二阶段（PC-025）：迁到项目站，不再占用用户站根路径。
- `seo-origin.txt` 最终为 `https://qinggua123.github.io/fuwu-3D-test1`（含子路径）：canonical、`hreflang`、`x-default`、`robots` Allow、sitemap 8 条；服务器镜像的 canonical 也指向它，避免重复收录。

**验证**：用户站阶段 `https://qinggua123.github.io/` 与 `/zh/` 200、404 双语、资源 200、sitemap 8 条、无 noindex；迁移后由 `tests/base.test.cjs` 校验子路径链接、canonical、sitemap 前缀。

**已知限制**：GitHub Pages 自带 HTTPS 强制与 HSTS，但不支持 `_headers`，CSP/COOP/X-Frame-Options 等自定义响应头缺失且没有限流；自定义域名见 OI-003。

### PC-025 · P1 · 迁移到项目站 `/fuwu-3D-test1/`

**动机**：用户站根路径只能放一个站点；项目需要一个独立子路径，同时保留 `https://qinggua123.github.io/` 根地址可访问（跳转）。

**实现**

- 构建新增 `SITE_BASE`：页面导航、语言切换、资源 `?v=` URL、404 链接全部加前缀；canonical/robots/sitemap 由 `seo-origin.txt`（含子路径）决定，与 `SITE_BASE` 解耦。
- `prepare-seo.py` 支持带一层或多层子路径的站点根（拒绝查询串、端口、userinfo、`.`/`..` 段）；`seo-origin.txt` 更新为 `https://qinggua123.github.io/fuwu-3D-test1`。
- 新增 `.github/workflows/pages.yml`：合并到 `main` 后自动 `build:check` → `npm test` → `SITE_BASE=/fuwu-3D-test1 npm run build` → 上传 `public/` 到 Pages（`build_type=workflow`），上传前删除 `_headers`。
- 新增 `scripts/publish-root-redirect.sh` + `deploy.sh root`：把用户站仓库替换成 `meta refresh` 跳转页（`noindex`），旧链接不失效。
- 服务器镜像仍构建在根路径（`SITE_BASE` 为空），canonical 指向项目站。

**验证**：`tests/base.test.cjs`（前缀、canonical、sitemap、危险 base 拒绝）；`tests/seo.test.cjs`（子路径 origin、尾斜杠归一、非法路径拒绝）；线上验证见发布记录。

## 五、本轮修复记录

| 工单 | 改动 | 验证 |
| --- | --- | --- |
| PC-001 | 新增 `src/site.mjs`（页面/字段/导航单一来源）、`src/layout.mjs`（渲染器）、`scripts/build.mjs`（生成 `public/` 的 7 个 `index.html`、`404.html`、`sitemap.xml`、`robots.txt`）；`npm run build` / `npm run build:check` | `tests/build.test.cjs`：四页共享同一表单块、字段无漂移、产物与源码一致 |
| PC-002 | `nginx.conf` 增加 `charset utf-8;` | `tests/deploy.test.cjs` 断言；`smoke` 检查 `Content-Type: text/html; charset=utf-8` |
| PC-003 | 新增 `public/assets/favicon.svg` 并在所有页面引用；生成 `public/404.html`，`error_page 404 /404.html;` | 构建测试断言 404 无脚本且 noindex；`smoke` 验证 404 状态与自定义页文案 |
| PC-004 | `src/site.mjs` 增加 `site.contactEmail`：留空时保持占位文案，填入后自动生成 `mailto:` 段落 | 仍待真实渠道；设置后跑 `npm run build` 即可发布 |
| PC-005 | `Dockerfile` 与 `compose.yaml` 默认镜像固定为 `stable-alpine3.24@sha256:f5116ed4…`；README/DEPENDENCIES 记录摘取日期与扫描命令 | `tests/deploy.test.cjs` 断言两处均为 64 位摘要 |
| PC-006 | 新增 `tests/deploy.test.cjs`（nginx 契约、smoke 路由与文件对应、`bash -n`、compose 加固、镜像摘要、构建上下文）；扩展 `deploy.sh smoke`：404、`/_headers`、charset、四个安全头、缓存头 | 离线可跑，无需 Docker |
| PC-007 | `prepare-seo.py` 改为「校验 origin → 写 `seo-origin.txt` → 调用构建」，新增 `--revert`；构建脚本消费该文件 | `tests/seo.test.cjs`：生成、幂等、构建可复现、8 类非法 origin、回滚 |
| PC-008 | 计算用例 10 → 17：`fee+margin=100`、固定费计入建议价、全零材料、前导零/空格、数字与字符串一致、最小货币单位、200 次随机属性测试（建议价必达目标毛利率） | `npm test` 全绿 |
| PC-009 | 生成器统一加 skip link、`<main id="main">`、`aria-labelledby`、`aria-describedby`、`#live` 礼貌播报（400ms 防抖）、字段 `aria-invalid` 标记、`aria-current="page"` | `tests/ui.test.cjs` 新增 aria-invalid、live 区域、币种切换、重置用例 |
| PC-010 | `nginx.conf` 与 `_headers` 增加 `Cache-Control: no-cache`、`Cross-Origin-Opener-Policy: same-origin`；HSTS 留待真实域名 | 构建测试断言两侧头一致 |
| PC-011 | 成本回收比例 < 5% 时显示 `#warning` 提示（不改公式、不阻断报价） | UI 测试覆盖 69.99%+30% 与恢复常态 |
| PC-012 | sitemap 只收 `indexable` 页并按首页优先；法务页仍有 canonical 但不入 sitemap | `tests/seo.test.cjs` 断言 4 条 loc 与顺序 |
| PC-013 | 新增 `.github/workflows/ci.yml`：Node 18/20/22 跑 `build:check`、`npm test`、`bash -n`、`py_compile`；独立 job 校验 `docker compose config` | 语法自检；首次 push 后由 CI 验证 |
| PC-014 | `parse()` 接受有限数值入参（`1e-7`），字符串路径行为不变 | 新增用例 |
| PC-016 | `deploy.sh up` 校验 Engine ≥28、Compose ≥2.20、Buildx；`preview` 检查 `public/index.html`；compose 注释提示 busybox 探针 | `tests/deploy.test.cjs` + `bash -n` |
| PC-017 | README 增加 `nginx -T` 与临时 `access_log /dev/stdout` 排查说明及隐私提示 | 文档 |
| PC-018 | UI 测试断言改为归一化 NBSP，避免小 ICU 构建抖动 | `npm test` |

**本轮验证结果**：`npm run build:check` 通过；`npm test` 40/40 通过（Node 22.22.1）；`bash -n deploy.sh` 通过；`python3 -m py_compile prepare-seo.py` 通过；`prepare-seo.py` 的生成/幂等/回滚在临时目录实测。仍未执行：Docker 实际启动、nginx 真实响应头、真机与窄屏、浏览器 Network 面板（本机无 Docker/NGINX）。

**剩余**：PC-004（需要真实联系渠道）、PC-015（需要许可决策）、PC-010 的 HSTS（需要真实域名）。

## 六、建议的处理顺序

1. **仅剩发布输入**：PC-004（真实渠道）、PC-015（许可决策）、PC-010 的 HSTS（真实域名）。
2. **有 Docker 环境后**：`bash deploy.sh up && bash deploy.sh smoke`，并做真机/窄屏与浏览器 Network 验收。
3. **顺序建议**：先补 PC-004 再公开；PC-015 可与发布同日决定。
