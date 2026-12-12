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

重复更新同一实例时，保持容器名和端口不变，直接再次执行上面的命令即可。脚本会检查配置、准备新容器，再停止并删除带有本项目部署标签的同名旧容器，切换期间会短暂中断。无需手动停止旧容器。同一 Windows 会话中请等上一次部署结束，重复并发启动会被拒绝。若停止失败，请先按下文采集日志。

如果 80 端口已被其他服务占用，改用：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start.ps1 -Mode offline -Port 8088
```

然后访问 `http://localhost/` 或 `http://localhost:8088/`。

默认容器名为 `data-overview-offline`。只改端口仍会替换同名实例。要同时运行第二套，请同时指定不同的名称和空闲端口，例如 `-Name dashboard-second -Port 8088`。不同名称不能共用同一个宿主机端口。

离线 Nginx 镜像已放在 `dist/images/`，启动脚本会自动校验并导入，不会访问外网。

### 后端地址

默认将 `/api/` 转发到 Windows 宿主机的 `8080` 端口：

```text
host.docker.internal:8080
```

脚本在配置检查和运行容器时都用 Docker 的 `host-gateway` 映射 `host.docker.internal`，避免离线时因该名称解析失败导致 Nginx 启动失败。离线模式只使用本地镜像，仍需保证后端可达。若后端地址不同，部署前修改 `deploy/nginx.windows.conf` 中的 `server`。自定义域名需要可用的内网 DNS。

Windows Docker 部署时会把站点和配置复制到容器内。升级前请备份并保留现场的 `config/dashboard-labels.json` 和 `deploy/nginx.windows.conf`。修改后重新执行上面的离线部署命令，单独重启容器不会同步文件。

### 无响应时排查

重启 Docker Desktop 前记录故障时间、停止命令的完整报错和以下输出。按实际端口调整 URL。若某条命令卡住，按 Ctrl+C 后继续。

```powershell
docker version
docker inspect --format '{{json .State}}' data-overview-offline
docker top data-overview-offline -eo pid,ppid,stat,comm
docker logs --timestamps --tail 50 data-overview-offline
curl.exe --max-time 5 http://localhost/health
curl.exe --max-time 5 -I http://localhost/index.html
```

进程状态 Z 表示僵尸，D 表示不可中断等待。若 Docker 服务端也不响应，请保留 Docker Desktop 诊断日志。健康检查只检测静态首页，标记 unhealthy 不会自动重启容器。重启 Docker Desktop 会影响其他容器。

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
