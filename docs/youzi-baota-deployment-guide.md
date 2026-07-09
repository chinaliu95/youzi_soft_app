# 柚子正式版宝塔部署文档

本文档用于把 `youzi_soft_app` 部署到宝塔服务器，形成可访问的 H5、平台后台和正式 API。

## 1. 部署目标

部署完成后应具备：

- H5 入口：`https://你的域名/h5/index.html`
- App/H5 共用 API：`https://你的域名/api/health`
- 平台后台：`https://你的域名/stitch_ai/admin_login/code.html`
- 后台接口配置：`https://你的域名/stitch_ai/admin_model_keys/code.html`
- 后端保存账号、资料、任务、AI 队列、接口 Key、审计日志。

## 2. 推荐服务器环境

- 系统：Ubuntu 22.04 / Debian 12 / CentOS Stream 均可。
- 宝塔：最新版稳定版。
- Python：3.11 或 3.12。
- 数据库：MySQL 8.0。
- Web 服务：Nginx。
- 域名：已解析到服务器公网 IP。
- HTTPS：宝塔申请 Let's Encrypt 证书。

不要使用 Python 3.14 作为生产版本，部分第三方库生态还不稳定。

## 3. 目录规划

推荐上传到：

```text
/www/wwwroot/youzi_soft_app
```

项目关键目录：

```text
youzi_soft_app/
  public/                 # H5、后台、静态资源
  server/                 # FastAPI 后端
  deploy/                 # 宝塔 Nginx 示例
  docs/                   # 产品、接口、部署文档
  h5.html                 # H5 跳转入口
```

## 4. 创建 MySQL 数据库

在宝塔面板：

1. 打开「数据库」。
2. 新建数据库：

```text
数据库名：youzi
用户名：youzi_user
密码：使用强密码
编码：utf8mb4
```

3. 记录数据库连接信息。

连接串格式：

```text
mysql+pymysql://youzi_user:你的数据库密码@127.0.0.1:3306/youzi?charset=utf8mb4
```

## 5. 上传代码

把本机目录：

```text
H:\daima\CPAzs\youzi_soft_app
```

上传到服务器：

```text
/www/wwwroot/youzi_soft_app
```

不要上传本地虚拟环境 `.venv`、`.env`、测试数据库 `youzi.db`、上传目录真实文件。

## 6. 创建 Python 虚拟环境

SSH 登录服务器：

```bash
cd /www/wwwroot/youzi_soft_app/server
python3.11 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

如果系统只有 `python3`：

```bash
python3 -m venv .venv
```

## 7. 生成生产密钥

生成 `YOUZI_SECRET_KEY`：

```bash
python - <<'PY'
import secrets
print(secrets.token_urlsafe(48))
PY
```

生成 `YOUZI_ENCRYPTION_KEY`：

```bash
python - <<'PY'
from cryptography.fernet import Fernet
print(Fernet.generate_key().decode())
PY
```

## 8. 配置 .env

复制模板：

```bash
cd /www/wwwroot/youzi_soft_app/server
cp .env.example .env
nano .env
```

生产示例：

```text
YOUZI_ENV=production
YOUZI_DATABASE_URL=mysql+pymysql://youzi_user:你的数据库密码@127.0.0.1:3306/youzi?charset=utf8mb4
YOUZI_SECRET_KEY=第7步生成的长随机字符串
YOUZI_ENCRYPTION_KEY=第7步生成的Fernet密钥
YOUZI_ALLOWED_ORIGINS=https://你的域名
YOUZI_UPLOAD_DIR=/www/wwwroot/youzi_soft_app/server/storage/uploads
YOUZI_MAX_UPLOAD_MB=30
YOUZI_ADMIN_EMAIL=admin@你的域名
YOUZI_ADMIN_PASSWORD=首次后台登录强密码
```

注意：

- `.env` 不要提交到代码仓库。
- `YOUZI_ADMIN_PASSWORD` 首次启动会用于创建管理员。
- 管理员已创建后，修改 `.env` 密码不会自动改数据库里的密码。

## 9. 本机启动验证

在服务器执行：

```bash
cd /www/wwwroot/youzi_soft_app/server
source .venv/bin/activate
uvicorn app.main:app --host 127.0.0.1 --port 8008
```

新开一个 SSH 窗口验证：

```bash
curl http://127.0.0.1:8008/api/health
```

应返回：

```json
{"status":"ok","service":"youzi-api"}
```

验证后按 `Ctrl+C` 停止。

## 10. 宝塔创建 Python 项目

宝塔面板：

1. 打开「Python 项目管理器」。
2. 添加项目。
3. 项目路径：

```text
/www/wwwroot/youzi_soft_app/server
```

4. 启动文件/模块：

```text
app.main:app
```

5. 启动命令：

```bash
/www/wwwroot/youzi_soft_app/server/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8008 --proxy-headers
```

6. 端口：`8008`。
7. 启动项目。

如果不用 Python 项目管理器，也可以用 Supervisor，启动命令同上。

## 11. 配置 Nginx 反向代理

宝塔站点配置中加入：

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8008/api/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    client_max_body_size 50m;
}

location / {
    proxy_pass http://127.0.0.1:8008/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

项目里也有示例：

```text
deploy/baota-nginx.conf
```

## 12. 配置 HTTPS

宝塔面板：

1. 打开站点。
2. SSL。
3. 申请 Let's Encrypt。
4. 开启强制 HTTPS。

正式环境必须使用 HTTPS，因为后台登录 Cookie 使用 `Secure`。

## 13. 首次访问

H5：

```text
https://你的域名/h5/index.html
```

后台：

```text
https://你的域名/stitch_ai/admin_login/code.html
```

API：

```text
https://你的域名/api/health
```

登录后台使用 `.env` 中的：

```text
YOUZI_ADMIN_EMAIL
YOUZI_ADMIN_PASSWORD
```

## 14. 验证后台接口配置

1. 登录后台。
2. 打开「接口配置」。
3. 选择 OCR 文档识别。
4. 填写测试 Key。
5. 点击「保存加密密钥」。
6. 页面显示「已写入后端」。
7. 打开数据库表 `integration_configs`，确认密文字段已保存。
8. 打开 `audit_logs`，确认有 `integration.upsert` 记录。

## 15. 上传文件验证

正式 API 支持：

```text
POST /api/documents
```

允许文件类型：

- JPG
- PNG
- WebP
- PDF
- DOCX

默认最大：

```text
YOUZI_MAX_UPLOAD_MB=30
```

文件保存到：

```text
server/storage/uploads
```

后续如果接对象存储，可以把上传服务替换成 OSS/COS/S3。

## 16. 关键 API

```text
GET  /api/health
POST /api/auth/login
POST /api/auth/register
GET  /api/auth/me
GET  /api/companies
POST /api/companies
GET  /api/documents
POST /api/documents
GET  /api/tasks
POST /api/tasks
PATCH /api/tasks/{task_id}
GET  /api/ai-jobs
POST /api/ai-jobs
GET  /api/integrations
POST /api/integrations
GET  /api/admin/overview
GET  /api/admin/audit-logs
```

## 17. 上线前检查清单

### 安全

- [ ] `.env` 已创建且未放进公开目录。
- [ ] `YOUZI_SECRET_KEY` 已换成长随机值。
- [ ] `YOUZI_ENCRYPTION_KEY` 已生成并保存。
- [ ] 管理员密码不是默认密码。
- [ ] HTTPS 已开启。
- [ ] Nginx 上传限制和 `YOUZI_MAX_UPLOAD_MB` 匹配。
- [ ] 数据库账号仅授权 `youzi` 数据库。
- [ ] 宝塔安全组只开放 80、443、SSH 必要端口。

### 功能

- [ ] `/api/health` 返回 ok。
- [ ] H5 打开后显示 API 正常。
- [ ] 后台可以登录。
- [ ] 接口配置可以保存并写入审计。
- [ ] 资料上传接口可用。
- [ ] 后台总览接口可用。

### 运维

- [ ] Python 项目设置为开机自启。
- [ ] Nginx 重载成功。
- [ ] MySQL 已开启备份。
- [ ] 上传目录已纳入备份或接入对象存储。
- [ ] 记录部署时间、版本、负责人。

## 18. 回滚方案

### 代码回滚

保留上一个可用目录：

```text
/www/wwwroot/youzi_soft_app_prev
```

回滚：

```bash
mv /www/wwwroot/youzi_soft_app /www/wwwroot/youzi_soft_app_bad
mv /www/wwwroot/youzi_soft_app_prev /www/wwwroot/youzi_soft_app
bt reload
```

然后重启 Python 项目。

### 配置回滚

保留 `.env` 上一版：

```bash
cp .env .env.backup-YYYYMMDD-HHMM
```

### 数据库回滚

上线前在宝塔创建数据库备份。若出现严重数据问题，先停服务，再恢复备份。

## 19. 常见问题

### H5 显示 API 未连接

检查：

```bash
curl https://你的域名/api/health
```

如果失败，检查 Python 项目是否启动、Nginx 反代是否正确、端口是否为 8008。

### 后台登录成功后又跳回登录

正式环境必须 HTTPS。若 HTTP 访问，Secure Cookie 不会生效。

### 保存接口 Key 显示本地预览已保存

说明前端没有连上正式 API，或当前账号没有管理员权限。检查：

```text
/api/auth/me
/api/integrations
```

### 上传文件 413

同时调整：

```text
YOUZI_MAX_UPLOAD_MB
Nginx client_max_body_size
```

### 数据库连接失败

检查 `.env` 的 `YOUZI_DATABASE_URL`，确认数据库用户、密码、库名、端口正确。

## 20. 后续正式开发优先级

1. 接真实 OCR 服务。
2. 接真实 AI 模型网关。
3. 把现有 H5 页面逐步从静态页面改成 API 数据驱动。
4. 加后台修改密码和用户管理。
5. 加对象存储。
6. 加短信验证码。
7. Android 原生 App 复用同一套 API。
