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

### 1. 解压并检查部署包

收到 `dist` 文件夹后，将整个文件夹复制到 Windows 本地磁盘，例如 `D:\dist`。如果收到压缩包，先完整解压，进入能直接看到 `start.ps1` 和 `index.html` 的那一层目录。不要在压缩包内运行脚本。

请检查以下关键文件和目录，包内其他文件也请保留。

```text
dist
├── assets
├── config
│   └── dashboard-labels.json
├── deploy
│   └── nginx.windows.conf
├── images
├── service-details
├── index.html
├── deploy.ps1
├── start.ps1
└── start.cmd
```

### 2. 启动 Docker Desktop 并核对配置

启动 Docker Desktop，等待显示 **Engine running**，确认使用 **Linux containers**。目标机器无需安装 Node.js，也无需联网或手动导入镜像。

| 现场需求 | 部署前检查的文件 |
| --- | --- |
| 修改大屏文字和单位 | `config\dashboard-labels.json` |
| 修改后端地址或端口 | `deploy\nginx.windows.conf`，默认使用 Windows 宿主机的 8080 端口 |

### 3. 用 PowerShell 离线部署

在资源管理器中打开包含 `start.ps1` 的文件夹，在地址栏输入 `powershell` 并按回车。复制下面的完整命令执行，内网部署请保留 `-Mode offline`。

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start.ps1 -Mode offline -Port 80
```

等到出现 `Deployment ready: http://localhost:80/`，表示站点启动检查通过。请勿同时重复执行命令或在 Docker Desktop 中手动创建同名容器。

如果 80 端口已被其他服务占用，改用：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\start.ps1 -Mode offline -Port 8088
```

### 4. 验证访问

在服务器浏览器打开 `http://localhost/`，使用 8088 端口时打开 `http://localhost:8088/`。其他内网电脑请将 `localhost` 替换为服务器的内网 IP，并确认防火墙允许访问所选端口。页面打开后再确认登录和业务数据加载正常。

运行期间请保持 Docker Desktop 开启。建议在 Docker Desktop 设置中启用登录 Windows 时自动启动。

默认容器名为 `data-overview-offline`。只改端口仍会替换同名实例。要同时运行第二套，请同时指定不同的名称和空闲端口，例如 `-Name dashboard-second -Port 8088`。不同名称不能共用同一个宿主机端口。

离线 Nginx 镜像已放在 `dist/images/`，启动脚本会自动校验并导入，不会访问外网。

### 5. 更新版本或修改配置

1. 备份旧目录中的 `config/dashboard-labels.json` 和 `deploy/nginx.windows.conf`，记下原容器名和端口。
2. 将新版完整解压到新目录，对照备份合并现场文字和后端地址，保留新版新增配置项。
3. 在新版目录中使用原容器名和端口重新执行第 3 步的命令。只修改配置时，在修改后的目录中重新执行即可。单独重启容器不会同步文件。
4. 等待部署完成，再按第 4 步验证。如果停止失败，请先采集下方的诊断信息。

**无需手动停止或删除旧容器。** 脚本会检查配置、准备新容器，再停止并删除带有本项目部署标签的同名旧容器，切换期间会短暂中断。同一 Windows 会话中并发部署会被拒绝。

### 后端地址说明

默认将 `/api/` 转发到 Windows 宿主机的 `8080` 端口：

```text
host.docker.internal:8080
```

脚本在配置检查和运行容器时都用 Docker 的 `host-gateway` 映射 `host.docker.internal`，避免离线时因该名称解析失败导致 Nginx 启动失败。离线模式只使用本地镜像，仍需保证后端可达。若后端地址不同，部署前修改 `deploy/nginx.windows.conf` 中的 `server`。自定义域名需要可用的内网 DNS。

### 6. 无响应时排查

重启 Docker Desktop 前记录故障时间、停止命令的完整报错和以下输出，截图反馈给技术人员。按实际端口和容器名调整命令。若某条命令卡住，按 Ctrl+C 后继续。

```powershell
docker version
docker ps -a
docker inspect --format '{{json .State}}' data-overview-offline
docker top data-overview-offline -eo pid,ppid,stat,comm
docker logs --timestamps --tail 100 data-overview-offline
curl.exe --max-time 5 http://localhost/health
curl.exe --max-time 5 -I http://localhost/index.html
```

进程状态 Z 表示僵尸，D 表示不可中断等待。若 Docker 服务端也不响应，请保留 Docker Desktop 诊断日志。健康检查只检测静态首页，标记 unhealthy 不会自动重启容器。重启 Docker Desktop 会影响其他容器。

## 其他环境

Linux Docker 离线启动：

```sh
sh start.sh --mode offline
```

不使用 Docker 的 Windows 可启动包内 Nginx：

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\native.ps1
```
