---
title: "Mihomo Linux 使用教程：配置、Web 面板与 systemd 开机守护"
description: "Linux 无头服务器与开发机部署 Mihomo（原 Clash.Meta）完整实战：架构二进制下载、订阅配置拉取、Metacubexd Web 面板管理、systemd 守护及 TUN/排错。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "Linux 客户端"
faq:
  - q: "Mihomo 和以前的原版 Clash Linux 二进制有什么区别？"
    a: "原版 Clash 内核已于 2023 年底停止维护并删库；Mihomo（原 Clash.Meta）是开源社区持续维护的活跃继任内核，完全向下兼容原版 YAML 语法，同时完整支持 VLESS Reality、Hysteria2、TUIC 与现代 GeoSite/Sniffer 能力。"
  - q: "在无头 Linux 服务器上怎么方便切换节点和测试延迟？"
    a: "在 Mihomo 配置文件中启用 external-controller（如 127.0.0.1:9090）并配置 external-ui（如 Metacubexd 静态面板）与 secret 访问密钥，即可在本地电脑浏览器通过 SSH 端口转发打开可视化 Web 面板测速切节点。"
  - q: "为什么把 Mihomo 注册为 systemd 服务后，开机仍然没有自动生效？"
    a: "常见原因包括 config.yaml 路径写错、缺少订阅文件或 Geo 数据库未下载、未执行 systemctl enable mihomo，或配置中端口被其他进程占用。可通过 journalctl -u mihomo -n 50 直接查看精准报错行。"
---

# Mihomo Linux 使用教程：配置、Web 面板与 systemd 守护

**核心结论（Answer-First）：** 在无头 **Linux** 服务器、开发工作站、树莓派或软路由环境下，**Mihomo（原 Clash.Meta）** 是最成熟稳定的规则代理内核（全面替代已停止维护的原版 Clash、Clash for Windows 与 ClashX）。通过“下载匹配架构二进制 → 拉取服务商 YAML 订阅 → 绑定 Web 面板（Metacubexd）→ 编写 systemd 服务开机守护”四步，即可在 5 分钟内构建低内存、可远程可视化管理的 Linux 代理服务。

---

## 一、核对 Linux CPU 架构与二进制下载

先在 Linux 终端运行 `uname -m` 确认处理器架构，然后前往 **MetaCubeX/mihomo** 官方 GitHub Releases 下载对应压缩包：

| `uname -m` 输出 | 对应 Mihomo 二进制命名特征 | 常见设备 |
| :--- | :--- | :--- |
| **`x86_64`** | `mihomo-linux-amd64-compatible-v*.gz`（或 `amd64-v1/v2/v3`） | 主流 Intel / AMD 云服务器、台式机、软路由 |
| **`aarch64`** | `mihomo-linux-arm64-v*.gz` | 树莓派 4/5、ARM 云服务器、开发板 |
| **`armv7l`** | `mihomo-linux-armv7-v*.gz` | 老旧 32 位 ARM 开发板与路由器 |

> **小提示**：如果不确定 Intel/AMD CPU 支持的指令集级别（v1/v2/v3），直接选择带 **`compatible`** 字样的 `amd64` 版本最为稳妥，避免出现 `Illegal instruction` 报错。

---

## 二、安装 Mihomo 并准备配置文件（分步实操）

### 第一步：解压二进制并放入系统路径
以 `x86_64` 为例，创建规范的配置目录 `/etc/mihomo` 并将可执行文件安装至 `/usr/local/bin/mihomo`：
```bash
# 解压并赋予可执行权限
gzip -d mihomo-linux-amd64-compatible-*.gz
sudo mv mihomo-linux-amd64-compatible-* /usr/local/bin/mihomo
sudo chmod +x /usr/local/bin/mihomo

# 验证版本
mihomo -v

# 创建工作目录
sudo mkdir -p /etc/mihomo
```

### 第二步：拉取服务商 Clash / Mihomo 订阅
从兼容服务商后台（可在 [梯子品牌档案库](/brands/) 筛选提供 Mihomo YAML 订阅的服务商）复制订阅链接，用 `curl` 下载为 `/etc/mihomo/config.yaml`：
```bash
sudo curl -L -A "clash-verge/v2.0" \
  "你的Clash或Mihomo订阅链接" \
  -o /etc/mihomo/config.yaml
```
> **安全校验**：下载完成后先用 `head -n 30 /etc/mihomo/config.yaml` 检查文件开头是否为合法的 YAML 内容（如 `mixed-port:`、`proxies:` 等），防止误下载到 HTML 登录页或错误提示页。

### 第三步：配置 Web 面板（Metacubexd）与安全密钥
为了能在浏览器里可视化测速和切换节点，确认 `/etc/mihomo/config.yaml` 顶部包含如下控制接口字段（若未包含可手动补充或覆盖）：
```yaml
mixed-port: 7890
allow-lan: false
mode: rule
log-level: info
external-controller: 127.0.0.1:9090
secret: "请替换为高强度随机密码"
external-ui: ui
external-ui-url: "https://github.com/MetaCubeX/metacubexd/archive/refs/heads/gh-pages.zip"
```
**安全红线**：在公网 Linux 服务器上，**`external-controller` 务必绑定 `127.0.0.1:9090` 而非 `0.0.0.0:9090`**，同时设置强密码 `secret`。日常管理时，只需在自己本地电脑通过 SSH 端口转发 `ssh -L 9090:127.0.0.1:9090 user@你的服务器IP`，然后在本地浏览器访问 `http://127.0.0.1:9090/ui` 即可安全打开 Metacubexd 面板。

### 第四步：创建 systemd 守护服务并开机自启
使用 `sudo nano /etc/systemd/system/mihomo.service` 新建服务单元：
```ini
[Unit]
Description=Mihomo Daemon (Clash.Meta Rule Proxy)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
LimitNPROC=500
LimitNOFILE=1000000
CapabilityBoundingSet=CAP_NET_ADMIN CAP_NET_RAW CAP_NET_BIND_SERVICE
AmbientCapabilities=CAP_NET_ADMIN CAP_NET_RAW CAP_NET_BIND_SERVICE
Restart=always
RestartSec=5
ExecStartPre=/usr/bin/sleep 1
ExecStart=/usr/local/bin/mihomo -d /etc/mihomo
ExecReload=/bin/kill -HUP $MAINPID

[Install]
WantedBy=multi-user.target
```
重载 systemd 并启动服务：
```bash
sudo systemctl daemon-reload
sudo systemctl enable --now mihomo

# 检查运行状态与实时日志
sudo systemctl status mihomo
sudo journalctl -u mihomo -f
```

---

## 三、终端验证与定时更新订阅脚本

1. **验证代理连通性**：
   ```bash
   curl -x http://127.0.0.1:7890 -I https://www.google.com
   ```
   返回 `HTTP/2 200` 即表示 Mihomo 已在 Linux 后台正常工作。
2. **定时更新订阅（Cron / systemd timer）**：
   编写简单更新脚本 `/usr/local/bin/update-mihomo-sub.sh`，先下载到临时文件并使用 `mihomo -t -d /etc/mihomo -f /tmp/mihomo-test.yaml` 校验语法通过后再覆盖 `/etc/mihomo/config.yaml` 并执行 `systemctl reload mihomo`，彻底避免拉取到损坏订阅导致断网。

### 进阶参考：为常用开发工具接入本地代理端口
在无头 Linux 开发机上，出于远程 SSH 维护安全考虑，通常建议保持默认混合端口（`127.0.0.1:7890`）而不轻易开启全局 TUN，按需为具体工具指向本地代理即可：
- **Git 仓库克隆加速**：仅对 GitHub 域名启用代理（避免影响公司内网 GitLab），执行 `git config --global http.https://github.com.proxy http://127.0.0.1:7890`；
- **Docker 镜像拉取加速**：创建 `/etc/systemd/system/docker.service.d/http-proxy.conf`，配置 `Environment="HTTP_PROXY=http://127.0.0.1:7890"` 与 `Environment="HTTPS_PROXY=http://127.0.0.1:7890"`，随后运行 `sudo systemctl daemon-reload && sudo systemctl restart docker`；
- **APT 软件包管理临时走代理**：无需修改全局文件，直接运行 `sudo apt -o Acquire::http::Proxy="http://127.0.0.1:7890" update` 即可单次生效。
- **日志体积与磁盘防护**：长期运行的 Linux 服务器建议将 `config.yaml` 中的 `log-level` 保持在 `warning` 或 `info` 级别，并定期检查 `journalctl --disk-usage`，避免在高频并发下载或扫描场景下产生过多冗余日志占用系统根分区磁盘空间。

---

## 四、Mihomo Linux 常见报错与排查清单

| 日志报错或异常 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| `can't initial GeoIP` 或下载 `geoip.metadb` 卡住 | 首次启动在无代理环境下自动拉取 GitHub Geo 数据库超时 | 提前手动下载 `geoip.metadb` 与 `geosite.dat` 放入 `/etc/mihomo/` 目录再重启服务 |
| `bind: address already in use` | `7890` 或 `9090` 端口已被其他程序占用 | 执行 `ss -tulpn \| grep 7890` 定位冲突进程，或修改 `config.yaml` 端口 |
| `ExecStart` 报错 `Illegal instruction` | 下载了高于当前 CPU 指令集的 `amd64-v3` 二进制 | 更换为 `mihomo-linux-amd64-compatible` 版本 |
| 开启 TUN 后服务器 SSH 连接断开 | TUN 配置接管了入站管理流量或未排除局域网/默认路由 | 无头远程云服务器慎开全局 TUN；优先使用局部 `http_proxy` 环境变量或仅对指定进程代理 |

---

## 五、常见问题（FAQ）

### Mihomo 和以前的原版 Clash Linux 二进制有什么区别？
原版 Clash 内核已于 2023 年底停止维护并删库；Mihomo（原 Clash.Meta）是开源社区持续维护的活跃继任内核，完全向下兼容原版 YAML 语法，同时完整支持 VLESS Reality、Hysteria2、TUIC 与现代 GeoSite/Sniffer 能力。

### 在无头 Linux 服务器上怎么方便切换节点和测试延迟？
在 Mihomo 配置文件中启用 `external-controller`（如 `127.0.0.1:9090`）并配置 `external-ui`（如 Metacubexd 静态面板）与 `secret` 访问密钥，即可在本地电脑浏览器通过 SSH 端口转发打开可视化 Web 面板测速切节点。

### 为什么把 Mihomo 注册为 systemd 服务后，开机仍然没有自动生效？
常见原因包括 `config.yaml` 路径写错、缺少订阅文件或 Geo 数据库未下载、未执行 `systemctl enable mihomo`，或配置中端口被其他进程占用。可通过 `journalctl -u mihomo -n 50` 直接查看精准报错行。

---

## 六、相关推荐与站内延伸阅读

- **兼容 Mihomo 的服务商**：[梯子品牌档案库](/brands/) · [2026—2027 梯子综合排行榜](/ranking/)
- **Linux 关联文档**：[Linux 客户端中心](/clients/linux/) · [Ubuntu 梯子使用与订阅导入](/clients/linux/ubuntu-guide) · [sing-box 跨平台指南](/clients/sing-box)
- **内核对比与迁移**：[Mihomo vs sing-box 对比](/comparison/mihomo-vs-singbox) · [Clash 停更迁移指南](/clients/clash)

## 资料来源与更新时间

- **参考来源**：MetaCubeX（Mihomo）官方文档、Metacubexd Web 面板项目说明、Linux systemd 服务能力规范。
- **最后更新时间**：`2026-12-20`。
