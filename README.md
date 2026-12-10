# PrintCost Tools｜Linux 部署说明

四个英文计算入口，浏览器本地计算。没有数据库、后端 API、用户登录、分析脚本或付费 AI。

## 0. 本地开发与仓库初始化

- 仓库已初始化（`main` 分支，含 `.gitignore`、`package.json`、首个基线提交）。提交身份目前是占位值，请先改成你自己的：`git config user.name "你的名字" && git config user.email "你的邮箱"`。
- 依赖：Node 18.13+（仅测试用）与 Python 3（预览/SEO）。无 npm 依赖，不需要 `npm install`。
- 测试：`npm test`（等价于 `node --test tests/*.test.cjs`）。预览：`PRINTCOST_PORT=8080 npm run preview`。
- 待办工单与验收标准见 [TICKETS.md](TICKETS.md)；范围与公式见 [SPEC.md](SPEC.md)，7 天节奏见 [TASKS.md](TASKS.md)。

## 1. Linux 云服务器：Docker 启动（默认私有）
把 ZIP 上传到你有写权限的目录，解压后执行：

```bash
unzip PrintCost-Tools-Linux-v1.0.zip
cd '副业探索/printcost-tools'
bash deploy.sh up
bash deploy.sh smoke
```

前提：Docker Engine 28+、Docker Compose v2（支持 up --wait）、可用的 Docker 权限、curl（用于 smoke）；首次需要下载镜像。未装时按照 https://docs.docker.com/engine/install/ 选择发行版，按 https://docs.docker.com/compose/install/linux/ 确认 Compose 插件。不要为了方便给不可信用户 Docker 访问权。默认监听服务器 **127.0.0.1:8080**，不改系统防火墙、不装新软件、不停止其他项目。如果 8080 已占用，使用 `PRINTCOST_PORT=18080 bash deploy.sh up`，且 smoke 和 SSH 同样使用 18080。镜像默认 stable-alpine，正式上线前尽量在现有 Compose 环境内用 NGINX_IMAGE 指定经过核验的摘要来锁定版本。

在你的电脑另开终端（登录用户和服务器地址用真实值）：

```bash
ssh -N -L 127.0.0.1:8080:127.0.0.1:8080 username@SERVER_IP
```

浏览器打开 http://127.0.0.1:8080 。不用开放腾讯云安全组 8080。若你本地 8080 有冲突，可把 SSH 命令第一个 8080 改成 18080，再访问本地 18080。Docker 低于 28 时脚本拒绝启动以规避旧版本 localhost 发布边界问题。临时预览可在无 Docker 时使用 `bash deploy.sh preview`（需 Python 3，仅环回，非生产 HTTP 服务，无 Nginx 响应头）。

排障：`bash deploy.sh config`、`bash deploy.sh status`、`bash deploy.sh logs`。仅停止此项目：`bash deploy.sh down`。没有持久数据卷。升级前备份旧 ZIP，回滚时用旧版本目录运行旧包的 up；避免同端口同时启动两个实例。

## 2. 正式公开，无域名时建议 Cloudflare Pages
- 用 [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) 上传 **public** 目录中的文件，而非整个源码 ZIP。可先拿到实际 pages.dev 地址，无须腾讯云承担访问流量。
- 确认实际 HTTPS 地址及联系渠道后，编辑 public/contact/index.html，并运行 `python3 prepare-seo.py https://你的实际项目.pages.dev`（换成完整真实英文主机名），再重传 public。发布前验证 sitemap、robots、HTTPS、CSP 和复制报价。_headers 是给 Pages 的；Linux 容器的响应头来自 nginx.conf。
- 若未来在腾讯云正式承载公网，请先确保公网 HTTPS 和已有反向代理可安全配置；仅让反代转发给 127.0.0.1:8080，不要把预览端口改为公开。若反代也在容器里，不能把其自己的 127.0.0.1 当宿主机；按现有网络拓扑再接，不要照搬。
- 上线后在手机和电脑测试。打开开发者工具 Network，页面加载后改变输入/复制报价，应没有计算数据请求。默认 noindex 和 robots 不代表访问控制；保密靠不发布或真实认证。

## 3. 复现核算
```bash
node --test tests/*.test.cjs
```
默认样例：150 g、22/kg、5 小时、150 W、0.25/kWh、0.20/h、人工 3、失败率 10%、平台 10%、目标毛利口径为销售额中的 **净利率 30%**。结果：生产成本约 USD 7.99，建议价 USD 13.32。该示例为估算，不是平台推荐价。


## 本包测试记录

已验证：12 项 Node 逻辑和 DOM 模拟用例、12 条本地 HTTP 路由、Shell 语法及端口拒绝逻辑、Compose YAML 结构、sitemap/canonical 生成。构建环境未安装 Docker，也未在你的腾讯云执行。容器启动、Nginx 实际响应头、真实手机/桌面和浏览器网络面板仍需按上述命令验收。
