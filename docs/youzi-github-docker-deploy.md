# 柚子 GitHub + Docker 自动部署

目标：以后代码推送到 GitHub `main` 后，由 GitHub Actions 自动同步到宝塔服务器并重建 Docker 服务。

## 服务器准备

1. 宝塔服务器安装 Docker 与 Docker Compose。
2. 项目目录建议：

```bash
mkdir -p /www/wwwroot/youzi_soft_app/server/storage/uploads
```

3. 在服务器创建 `/www/wwwroot/youzi_soft_app/server/.env`。这个文件不要提交到 GitHub。

```env
YOUZI_ENV=production
YOUZI_DATABASE_URL=mysql+pymysql://youzi_app:换成数据库密码@youzi-db:3306/youzi_soft_app?charset=utf8mb4
YOUZI_SECRET_KEY=换成长随机字符串
YOUZI_ENCRYPTION_KEY=换成32字节base64加密Key
YOUZI_ALLOWED_ORIGINS=https://cc.tutuaiyouzi.dpdns.org
YOUZI_UPLOAD_DIR=storage/uploads
YOUZI_MAX_UPLOAD_MB=30
YOUZI_ADMIN_EMAIL=你的后台账号
YOUZI_ADMIN_PASSWORD=你的后台强密码

MYSQL_ROOT_PASSWORD=换成MySQL_root强密码
MYSQL_DATABASE=youzi_soft_app
MYSQL_USER=youzi_app
MYSQL_PASSWORD=换成数据库密码
```

`YOUZI_DATABASE_URL` 里的数据库密码必须和 `MYSQL_PASSWORD` 一致。Docker Compose 会启动 `youzi-db` MySQL 服务，API 容器通过 `youzi-db:3306` 连接数据库。

## GitHub Secrets

在 GitHub 仓库 `Settings -> Secrets and variables -> Actions -> New repository secret` 添加：

- `BT_HOST`: 服务器 IP 或域名
- `BT_USER`: SSH 用户，例如 `root`
- `BT_PORT`: SSH 端口，默认可填 `22`
- `BT_SSH_KEY`: 可登录服务器的 SSH 私钥内容
- `BT_SSH_KEY_B64`: 可选，推荐。私钥 base64 单行内容；配置后优先使用它，避免多行私钥复制损坏
- `BT_APP_DIR`: `/www/wwwroot/youzi_soft_app`

推荐用单行 base64 方式填写 `BT_SSH_KEY_B64`：

```bash
base64 -w0 ~/.ssh/youzi_github_actions
```

把输出的一整行填到 GitHub Secret `BT_SSH_KEY_B64`。

## 部署行为

每次 push 到 `main`：

1. GitHub Actions 检查 Python 与前端 JS 语法。
2. Deploy 工作流先检查 GitHub Secrets；未配置时会跳过部署，不会把 CI 标红。
3. Secrets 配好后，Deploy 工作流通过 SSH 连接服务器。
4. 使用 `rsync` 同步代码，但保留服务器上的：
   - `server/.env`
   - `server/storage/uploads/`
   - Docker 数据库卷 `youzi_mysql_data`
5. 调用远端脚本：

```bash
bash scripts/deploy_remote.sh
```

远端脚本会完成：

- 检查 `server/.env` 是否存在。
- 创建 `server/storage/uploads/`。
- 如果服务器没有 Docker，先用 Docker 官方安装脚本安装 Docker Engine，并启动 Docker 服务。
- 停止旧的 `youzi-api` 容器。
- 如 `8008` 端口被旧的非 Docker 进程占用，自动释放端口。
- 执行 `docker compose up -d --build --remove-orphans`。
- 最多重试约 80 秒健康检查，避免容器刚启动时误判失败。
- 如果健康检查失败，自动输出 `youzi-api` 末尾日志。

6. 验证：

```bash
curl http://127.0.0.1:8008/api/health
```

## 宝塔 Nginx

站点反向代理到：

```text
http://127.0.0.1:8008
```

健康检查地址：

```text
https://cc.tutuaiyouzi.dpdns.org/api/health
```

H5 地址：

```text
https://cc.tutuaiyouzi.dpdns.org/h5/index.html
```
