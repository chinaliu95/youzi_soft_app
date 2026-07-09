# 柚子正式版后端

这是正式版 API 骨架，给 H5、后台和未来 Android App 共用。

## 本地启动

```powershell
cd H:\daima\CPAzs\youzi_soft_app\server
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --host 127.0.0.1 --port 8008 --reload
```

打开：

```text
http://127.0.0.1:8008/h5/index.html
http://127.0.0.1:8008/api/health
```

## 默认账号

`.env` 里配置：

```text
YOUZI_ADMIN_EMAIL=admin@youzi.local
YOUZI_ADMIN_PASSWORD=change-this-password
```

启动时会自动创建管理员。正式部署前必须改密码和 `YOUZI_SECRET_KEY`。

## 正式能力

- `/api/auth/*`：登录、注册、退出、当前用户。
- `/api/companies`：公司/账套。
- `/api/documents`：资料上传、资料列表。
- `/api/tasks`：任务中心。
- `/api/ai-jobs`：AI 队列。
- `/api/integrations`：AI/OCR/短信/存储/发票查验等接口配置，Key 加密保存。
- `/api/admin/*`：后台总览、审计。

## 生产要求

- 使用 HTTPS。
- `YOUZI_SECRET_KEY` 使用长随机值。
- `YOUZI_ENCRYPTION_KEY` 建议使用 `cryptography.fernet.Fernet.generate_key()` 生成。
- 数据库建议 MySQL，连接串写入 `YOUZI_DATABASE_URL`。
- API Key 只通过后台接口写入服务端，前端不得保存明文。
- 上传目录建议挂载到独立磁盘或对象存储。
