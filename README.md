# 柚子财务助手 Q萌软糯前端

这是把 `H:\daima\CPAzs\stitch_ai` 的 Stitch 导出页面整理成的保真预览前端。当前主线已经切到「柚子财务助手」软软糯糯、3D、Q萌、果冻感 UI。

## 启动

```powershell
.\start.ps1
```

或者手动启动：

```powershell
python -m http.server 4177 --bind 127.0.0.1
```

然后打开：

```text
http://127.0.0.1:4177/index.html
```

## Docker 部署

正式服务器推荐使用 Docker：

```bash
docker compose up -d --build
curl http://127.0.0.1:8008/api/health
```

GitHub 自动部署见 `docs/youzi-github-docker-deploy.md`。

## 结构

- `index.html`：页面目录和手机预览壳。
- `pages.json`：Q萌软糯主线页面映射。
- `public/stitch_ai`：Stitch 原始导出副本，每个页面保留 `code.html` 和 `screen.png`。

## 说明

当前版本优先保证和 Stitch 导出的页面一致。主线优先使用 `ai_4`、`ai_2026_3d_v3`、`_46`、`_58`、`_43` 等带 3D 柚子、软萌角色、果冻卡片和 Q 弹动效的页面。后续可以基于 `pages.json` 把页面迁移成 React/Vue/Android Compose 组件。
