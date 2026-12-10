# 外部依赖和许可
- 前端无 npm 运行时依赖、无外部字体/图片或 CDN，使用浏览器原生 API。
- 容器镜像：NGINX 官方非特权镜像项目 nginxinc/nginx-unprivileged。项目构建包装代码见其 [Apache-2.0 LICENSE](https://github.com/nginx/docker-nginx-unprivileged/blob/main/LICENSE)；NGINX 核心 [BSD 2-Clause](https://nginx.org/LICENSE)。基础 Alpine 与附带工具含各自独立许可，重新分发镜像前应核查实际镜像 SBOM 和义务。源码包未内置第三方镜像二进制。
- Docker Engine/Compose v2 为可选运行工具；Python 3 为预览和 SEO 生成工具；Node 18+ 为本地测试工具，容器不安装 Node/npm。
- 模板未替你选择开源授权，公开站点不等于公开或开源代码仓库。Cloudflare 服务适用其账户条款与配额。

