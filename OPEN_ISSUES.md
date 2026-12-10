# OPEN_ISSUES：未解决遗留问题

当前线上：`http://43.166.134.9:18473/`（英文）、`http://43.166.134.9:18473/zh/`（中文）。
快照：2026-12-10 · 基线标签 `v1.0.0` · 代码/部署均已通过 `npm test`（45/45）与 `bash deploy.sh smoke`。

本文件只记录**仍未关闭**的事项；已完成项见 [TICKETS.md](TICKETS.md)。关闭时请同时更新本文件、
`TICKETS.md` 对应工单和 `CHANGELOG.md`。

## 总览

| ID | 优先级 | 对应工单 | 问题 | 是否阻塞发布 | 预计工时 | 依赖 |
| --- | --- | --- | --- | --- | --- | --- |
| OI-001 | P1 | PC-004 | 联系渠道未配置，Contact 页仍是占位文案 | 是 | 15 分钟 | 一个真实可达的邮箱或 Issues 地址 |
| OI-002 | P2 | PC-015 | 未选择许可证，无 `LICENSE` / `NOTICE` | 否（但有分发风险） | 30 分钟 | 私有还是开源的决策 |
| OI-003 | P1 | PC-010、PC-012 | 无域名 → 无 HTTPS；索引仍关闭、无 HSTS | 否（可用），但不可长期公开 | A 30 分钟 / B 1–2 小时 | A：Cloudflare 账号；B：域名 + DNS |
| OI-004 | P2 | PC-022 | 私有仓库在 GitHub Free 下无法开启分支保护 | 否（已用发布门禁缓解） | 升级 Pro 5 分钟 / 改 public 10 分钟 | GitHub Pro 或仓库公开决策 |

---

## OI-001 · 联系渠道未配置（发布阻塞）

**现状**

- `src/site.mjs` 中 `site.contactEmail = ''`。
- `/contact/` 与 `/zh/contact/` 均显示「未配置公开联系渠道」的占位说明。
- 生成器已支持：填入邮箱后自动渲染 `mailto:` 段落（中英文各一份文案）。

**风险**

- 访客无法反馈问题或纠错，公开站点缺少可信联系方式，影响信任与部分平台的审核要求。
- 没有反馈渠道，Day 7 的复盘（真实估价人数、重复需求）无法收集。

**解决步骤**

1. 选一个真实可达的地址（如 `support@你的域名`，或专用 Gmail），不要用临时/一次性邮箱。
   如果不想公开邮箱，可把 Contact 内容改成 GitHub Issues 链接：修改 `src/i18n.mjs` 中
   `pages.contact.email` 的文案与链接即可（同样中英各一份）。
2. 编辑 `src/site.mjs`：

   ```js
   contactEmail: 'support@example.com',
   ```

3. 重新生成并验证：

   ```bash
   npm run build && npm run build:check && npm test
   bash deploy.sh up && bash deploy.sh smoke
   curl -s http://127.0.0.1:18473/contact/ | grep -o 'mailto:[^"]*'
   curl -s http://127.0.0.1:18473/zh/contact/ | grep -o 'mailto:[^"]*'
   ```

4. 提交：`git commit -am "feat: add public contact channel"`。

**验收标准**

- 中英文 Contact 页都出现可点击的 `mailto:`，且不再包含「not configured / 未配置」字样。
- `npm test` 全绿（45 项），`build:check` 通过。
- 从公网打开两个页面各点一次，确认邮件客户端能正常带出地址。

**回滚**：`git revert <commit>` 后 `bash deploy.sh up`，页面恢复占位文案。

---

## OI-002 · 许可证未选择

**现状**

- `package.json` 为 `"license": "UNLICENSED"`，仓库根目录没有 `LICENSE`。
- `DEPENDENCIES.md` 只说明第三方（nginx-unprivileged / nginx / Alpine）的许可义务。
- 公开站点 ≠ 公开源码；目前两者都未声明，交付 ZIP 的权利边界不清晰。

**风险**

- 拿到源码或镜像的人不知道能否复制、修改、再分发；镜像再分发时的 NOTICE 义务没有落点。
- 未来若要放到 GitHub 公开仓库，缺少许可证会默认保留所有权利，容易产生误解。

**解决步骤（二选一）**

A. 保持私有 / 保留所有权利

1. 新建 `LICENSE`，写入简洁的 All rights reserved 声明（示例）：

   ```
   Copyright (c) 2026 PrintCost Tools. All rights reserved.

   This source code and the packaged site are provided for the operator's own
   deployment. No permission is granted to copy, modify or redistribute the
   source code. Third-party components remain under their own licenses; see
   DEPENDENCIES.md.
   ```

2. `package.json` 保持 `"license": "UNLICENSED"`；README 增加「代码不授权再分发」一句。

B. 开源（MIT 或 Apache-2.0）

1. 添加所选许可证全文到 `LICENSE`；`package.json` 改 `"license": "MIT"`（或 `"Apache-2.0"`）。
2. 若选 Apache-2.0：补 `NOTICE`，列出 `nginxinc/nginx-unprivileged`（Apache-2.0）与
   `nginx`（BSD-2-Clause）等引用；README 链到 `LICENSE` 与 `DEPENDENCIES.md`。
3. 注意：`public/` 里的站点内容与 `src/` 代码可以分别授权。

**验收标准**

- `LICENSE` 存在且与 `package.json` 的 `license` 字段一致。
- `git ls-files LICENSE` 有输出；README 有指向许可证的链接。
- 交付 ZIP / 容器镜像的说明中不再出现未定义的授权表述。

**回滚**：删除 `LICENSE` 并恢复 `package.json`（`git revert` 即可）。

---

## OI-003 · 无域名：没有 HTTPS，索引与 sitemap 仍关闭

**现状**

- 公网入口是明文 `http://43.166.134.9:18473/`，没有受信任证书，因此也没有 HSTS。
- 仓库没有 `seo-origin.txt`，构建处于默认 noindex 模式：
  - 所有页面 `<meta name="robots" content="noindex,nofollow">`；
  - `robots.txt` 为 `Disallow: /`；
  - `sitemap.xml` 为空，没有 canonical / hreflang。
- 站点本身不上传数据，计算全在浏览器本地，HTTP 的主要风险是链路监听与内容篡改。

**解决路径 A（推荐，长期）：Cloudflare Pages 直传**

1. 在 Cloudflare Pages 创建项目，Direct Upload 上传 **`public/`** 目录（含 `/zh/`），
   先拿到 `https://<project>.pages.dev`。
2. 用真实地址重建 SEO：

   ```bash
   python3 prepare-seo.py https://<project>.pages.dev
   npm run build:check && npm test
   ```

   该命令会写 `seo-origin.txt`（发布开关），生成 canonical、`hreflang`、`x-default`、
   开放 `robots.txt` 和 8 条 sitemap（中英各 4）。
3. 重新上传 `public/`。Cloudflare 自动提供 HTTPS。
4. 在 Search Console / Bing 提交 `https://<project>.pages.dev/sitemap.xml`。

**解决路径 B（保留当前服务器）：域名 + 反向代理自动 HTTPS**

1. 域名 A 记录指向 `43.166.134.9`；云安全组放行 TCP 80 和 443。
2. 在服务器上安装反代（Caddy 示例，自动申请证书）：

   ```
   printcost.example.com {
     encode gzip
     reverse_proxy 127.0.0.1:18473
     header Strict-Transport-Security "max-age=31536000; includeSubDomains"
   }
   ```

3. 收口直连端口：`.env` 改 `PRINTCOST_BIND=127.0.0.1`（只让反代访问），
   在安全组删除 18473 入站；`bash deploy.sh up`。
4. 生成 SEO 并重建：

   ```bash
   python3 prepare-seo.py https://printcost.example.com
   bash deploy.sh up && bash deploy.sh smoke
   ```

**验收标准**

- `curl -I https://<host>/` 返回 200，且带 `Strict-Transport-Security`；HTTP 自动跳转 HTTPS。
- `curl -s https://<host>/robots.txt` 为 `Allow: /` 且包含 Sitemap 行。
- `sitemap.xml` 有 8 条 URL；首页与 `/zh/` 页面都含 canonical 与 `hreflang="en" / "zh-CN"`。
- 中英文页面均无 `noindex`；`/404.html` 仍保持 noindex。
- Search Console 能成功抓取 sitemap。

**回滚**

```bash
python3 prepare-seo.py --revert   # 回到 noindex，sitemap 清空
# 路径 B 还需把 .env 的 PRINTCOST_BIND 改回 0.0.0.0 或移除反代
bash deploy.sh up && bash deploy.sh smoke
```

**备注**

- HSTS 只能在确认全站 HTTPS 后开启；纯 HTTP 阶段不要加。
- `seo-origin.txt` 建议在开启索引后提交到仓库，这样 CI 的 `build:check` 能复现同样的 canonical。


## OI-004 · 私有仓库在 GitHub Free 下无法开启分支保护

**现状**

- 已尝试两条官方路径，均被计划拦截（HTTP 403，原话 “Upgrade to GitHub Pro or make this repository public to enable this feature.”）：
  - `PUT /repos/qinggua123/fuwu-3D-test1/branches/main/protection`（classic 分支保护）
  - `POST /repos/qinggua123/fuwu-3D-test1/rulesets`（新 ruleset）
- 仓库是 Private + 账号是 Free 计划；GitHub 对私有仓库的分支保护/规则集只对付费计划开放。
- 现有 CI（`.github/workflows/ci.yml`）在每次 push 时运行并已全绿，但 GitHub 端不会阻止直接 push 或合并红色 PR。

**已实施的缓解（C 方案）**

- `scripts/verify-ci.sh`：校验 `HEAD == origin/main`，并查询
  `GET /repos/{owner}/{repo}/commits/{sha}/check-runs`，要求
  `test (18)`、`test (20)`、`test (22)`、`compose` 全部为 `success`；缺失/进行中会轮询等待，失败立即退出。
- `bash deploy.sh release` = 先过 CI 门禁再 `up`；直接 `up` 仍可用于 ZIP 部署/回滚。
- 效果：**红色 CI 的提交无法通过 release 流程上线**；但 GitHub 端仍可手动 push/merge，属于流程约束而非平台强制。

**解决选项**

A. 升级 GitHub Pro（个人账号约 4 美元/月）

1. 升级后在 Settings → Branches 或 Rules 新建规则，勾选：
   - Require a pull request before merging（批准数可设 0）
   - Require status checks to pass：`test (18)`、`test (20)`、`test (22)`、`compose`，并勾选 “Require branches to be up to date”
   - Require conversation resolution、Block force pushes、Restrict deletions
2. 或复用同一份配置通过 API：

   ```bash
   curl -X PUT -H "Authorization: Bearer $GH_TOKEN"      -H 'Accept: application/vnd.github+json'      https://api.github.com/repos/qinggua123/fuwu-3D-test1/branches/main/protection      -d '{"required_status_checks":{"strict":true,"contexts":["test (18)","test (20)","test (22)","compose"]},"enforce_admins":true,"required_pull_request_reviews":{"required_approving_review_count":0,"dismiss_stale_reviews":true},"restrictions":null,"allow_force_pushes":false,"allow_deletions":false,"required_conversation_resolution":true}'
   ```

B. 仓库改为 public（免费即可用分支保护）

1. 先完成 OI-002（选择许可证），避免公开后权利边界不清。
2. Settings → General → Danger Zone → Change visibility → Public。
3. 再按 A 的第 1 步开启保护或 ruleset。
4. 注意：源码（含 nginx/compose/脚本）将公开，历史提交也会公开；不要提交任何密钥。

C. 维持现状

- 继续用 `bash deploy.sh release` 作为上线门禁，合并前人工确认 CI 绿。
- 改动流程建议：`feat/xxx` 分支 → PR → 等 CI → 合并（可开 auto-merge 仍需保护规则，Free 下不可用）。

**验收标准（A/B 完成后）**

- `GET /repos/qinggua123/fuwu-3D-test1/branches/main/protection` 返回 200。
- 直接 `git push origin main` 被拒绝（提示 required status checks / pull request）。
- 红色 PR 的 Merge 按钮不可用；绿色 PR 可以合并。
- `bash deploy.sh release` 仍可正常通过并部署。

**回滚**

- A/B：删除规则（`DELETE` 同一 endpoint 或 UI 删除 ruleset），恢复为普通分支。
- 不影响线上容器与 `deploy.sh up`。

---

## 更新约定

- 关闭任一事项时：删除本文件对应小节 → 更新 `TICKETS.md` 状态 → 在 `CHANGELOG.md` 的
  `Unreleased` 下记一行 → `git commit` 并打新标签（如 `v1.0.1`）。
- 新增遗留问题请沿用 `OI-00N` 编号，并注明优先级、依赖与验收命令。
