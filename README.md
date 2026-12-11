# 数据总览大屏

Vue 3 + TypeScript + Vite。Node.js 需要 22 或更高版本。

## 本地开发

```powershell
npm ci
npm run dev
```

## 构建

```powershell
npm run build
```

构建结果在 `dist/`。请交付整个 `dist` 目录，不要只复制 `index.html` 和 `assets`。

如果需要方便传输的压缩包：

```powershell
npm run package
```

产物位于 `artifacts/dashboard-production.tar.gz`，同时会生成 SHA256 校验文件。

## Windows + Docker Desktop 离线部署

目标机器不需要 Node.js，也不需要联网。

1. 将完整 `dist` 目录复制到 Windows 目标机器。
2. 启动 Docker Desktop，并确保使用 **Linux containers**。
3. 在 `dist` 目录打开 PowerShell，执行：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start.ps1 -Mode offline -Port 80
```

如果 80 端口被占用，改用：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start.ps1 -Mode offline -Port 8088
```

然后访问 `http://localhost/` 或 `http://localhost:8088/`。

离线 Nginx 镜像已放在 `dist/images/`，启动脚本会自动校验并导入，不会访问外网。

### 后端地址

默认将 `/api/` 转发到 Windows 宿主机的 `8080` 端口：

```text
host.docker.internal:8080
```

如果后端地址不同，部署前修改 `deploy/nginx.windows.conf` 中的 `server`。

### 常用命令

```powershell
docker ps
docker logs data-overview-offline
docker stop data-overview-offline
docker rm -f data-overview-offline
```

## 其他环境

Linux Docker 离线启动：

```sh
sh start.sh --mode offline
```

不使用 Docker 的 Windows 可启动包内 Nginx：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\native.ps1
```
