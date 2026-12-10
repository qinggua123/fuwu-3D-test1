# OPEN_ISSUES：未解决遗留问题

当前线上：`http://<SERVER_IP>:18473/`（英文）、`http://<SERVER_IP>:18473/zh/`（中文）。
快照：2026-12-10 · 基线标签 `v1.0.0` · 代码/部署均已通过 `npm test`（54/54）与 `bash deploy.sh smoke`。仓库为 public，`main` 已启用分支保护：4 项 CI 必需检查、PR 合并、禁止 force push 与删除、管理员同样受约束。

本文件只记录**仍未关闭**的事项；已完成项见 [TICKETS.md](TICKETS.md)。关闭时请同时更新本文件、
`TICKETS.md` 对应工单和 `CHANGELOG.md`。

## 总览

| ID | 优先级 | 对应工单 | 问题 | 是否阻塞发布 | 预计工时 | 依赖 |
| --- | --- | --- | --- | --- | --- | --- |
| OI-001 | P1 | PC-004 | 联系渠道未配置，Contact 页仍是占位文案 | 是 | 15 分钟 | 一个真实可达的邮箱或 Issues 地址 |
| OI-002 | P2 | PC-015 | 未选择许可证，无 `LICENSE` / `NOTICE` | 否（但有分发风险） | 30 分钟 | 私有还是开源的决策 |
| OI-003 | P3 | PC-010、PC-012 | 自定义域名（HTTPS/HSTS/索引已由 GitHub Pages 提供） | 否 | A 20 分钟 / B 1–2 小时 | 域名 + DNS |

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

## OI-003 · 自定义域名（HTTPS、HSTS、索引已由 GitHub Pages 提供）

**现状（已改善）**

- 正式站：`https://qinggua123.github.io/fuwu-3D-test1/`（中英双语），由本仓库经 GitHub Actions 发布到 GitHub Pages 项目站，自动 HTTPS，已开放索引；根地址 `https://qinggua123.github.io/` 是跳转页。
- `seo-origin.txt` 已提交为 `https://qinggua123.github.io/fuwu-3D-test1`：页面带 canonical、`hreflang`、`x-default`；`robots.txt` 为 `Allow: /`；sitemap 含 8 条（中英各 4，均带子路径）。
- 服务器直连 `http://<SERVER_IP>:18473/` 作为镜像/预览，页面 canonical 指向项目站，避免重复收录。
- GitHub Pages 实测已下发 `Strict-Transport-Security: max-age=31556952`，并强制 HTTP → HTTPS；HSTS 这一项已完成。
- 仍缺：自定义域名。GitHub Pages 不支持 `_headers`，因此 CSP/COOP/X-Frame-Options/Referrer-Policy/Permissions-Policy/Cache-Control 响应头不会下发，只剩 HTML meta CSP；HTML 缓存为 `max-age=600`（无法自定义）。

**解决路径 A：给 GitHub Pages 绑定自定义域名（推荐，继续免费托管）**

1. DNS：子域加 CNAME 指向 `qinggua123.github.io`；根域用 GitHub Pages 的 A 记录（或走 Cloudflare 代理）。
2. 仓库 Settings → Pages → Custom domain 填域名，勾选 Enforce HTTPS，等待证书签发。
3. 切换 canonical 并重新发布：

   ```bash
   python3 prepare-seo.py https://你的域名
   npm run build:check && npm test
   # 合并后 .github/workflows/pages.yml 会自动重新构建并发布；
   # 也可在 Actions 页面手动 workflow_dispatch
   ```

4. `github.io` 已带 HSTS；绑定自定义域名后请用 `curl -I` 复核 HSTS 是否保留，若没有则需路径 B 才能自定义响应头。

**解决路径 B：回到自托管 + 反向代理（可加 HSTS 与完整响应头）**

1. 域名 A 记录指向服务器公网 IP；安全组放行 80/443。
2. Caddy 反代示例（自动证书 + HSTS）：

   ```
   printcost.example.com {
     encode gzip
     reverse_proxy 127.0.0.1:18473
     header Strict-Transport-Security "max-age=31536000; includeSubDomains"
   }
   ```

3. `.env` 改 `PRINTCOST_BIND=127.0.0.1`，安全组删除 18473 入站；`bash deploy.sh up`。
4. `python3 prepare-seo.py https://printcost.example.com` 后重新部署；同时删除 GitHub Pages 自定义域名或让它 canonical 指向自托管站。

**验收标准**

- `curl -I https://<host>/` 返回 200，`Content-Type` 带 `charset=utf-8`。
- 页面含 canonical 与 `hreflang="en" / "zh-CN"`；`robots.txt` 为 Allow；sitemap 8 条；页面无 `noindex`（`/404.html` 除外）。
- 路径 B 额外要求 `Strict-Transport-Security` 存在，且 HTTP 自动跳转 HTTPS。
- 若两个地址同时在线，非正式那份必须 canonical 指向正式站。

**回滚**

```bash
python3 prepare-seo.py --revert     # 回到 noindex
git commit -am "chore: revert seo origin" && git push   # 触发 Pages 工作流
bash deploy.sh release              # 服务器镜像
```

删除 Pages 自定义域名后恢复 `*.github.io` 地址。


---

## 更新约定

- 关闭任一事项时：删除本文件对应小节 → 更新 `TICKETS.md` 状态 → 在 `CHANGELOG.md` 的
  `Unreleased` 下记一行 → `git commit` 并打新标签（如 `v1.0.1`）。
- 新增遗留问题请沿用 `OI-00N` 编号，并注明优先级、依赖与验收命令。
