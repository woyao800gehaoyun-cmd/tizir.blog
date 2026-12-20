---
title: "Windows 梯子使用教程：从零安装到 TUN 虚拟网卡模式详解"
description: "专为 Windows 10/11 新手打造的代理全流程教程：软件安装、订阅导入、规则分流、系统代理与 TUN 虚拟网卡模式原理区别、服务模式开启及常见故障排错。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "Windows 客户端"
faq:
  - q: "Windows 上系统代理和 TUN 虚拟网卡模式有什么本质区别？"
    a: "系统代理仅在 Windows 注册表中写入本地 HTTP/SOCKS 端口，只对主动读取系统代理的应用（如 Chrome、Edge）生效；TUN 模式则在系统底层创建一张虚拟网卡，接管全系统所有进程的 TCP/UDP 流量，适用于命令行、游戏和桌面客户端。"
  - q: "开启 TUN 模式时提示需要安装 Service Mode（服务模式），安全吗？"
    a: "从官方 GitHub Releases 下载的正版开源客户端（如 Clash Verge Rev）安装服务模式是安全且必要的。因为 Windows 限制普通用户权限程序直接创建底层虚拟网卡与修改系统路由表，服务模式用于合法提权运行内核。"
  - q: "为什么开启 TUN 模式后，电脑反而断网或部分局域网设备连不上了？"
    a: "常见原因包括同时开启了其他 VPN/游戏加速器导致虚拟网卡路由冲突、系统时间偏差、或 TUN 配置中未排除局域网私有 IP 段（192.168.0.0/16 等）。关闭冲突软件并确认订阅自带局域网直连规则即可恢复。"
---

# Windows 梯子使用教程：从安装到 TUN 虚拟网卡模式

**核心结论（Answer-First）：** 在 Windows 10 / 11 上从零上手代理工具，最稳妥的路径是安装开源活跃的 **Clash Verge Rev**（请务必避开已经停止维护的 Clash for Windows 与原版 Clash）。日常仅浏览网页时开启 **系统代理** 即可；当你需要让 **PowerShell、Git、Python、WSL2、Discord、Telegram 或联机游戏** 也能顺畅走代理分流时，只需安装一次 **Service Mode（服务模式）** 并打开 **TUN 虚拟网卡模式**，即可实现全系统透明接管。

---

## 一、系统代理 vs TUN 虚拟网卡模式核心对比

新手最常困惑的问题是：“为什么 Chrome 能打开海外网站，但终端里的 `git clone` 或桌面端软件还是连不上？”答案就在于两种工作模式的接管层级不同：

| 对比维度 | 系统代理（System Proxy） | TUN 虚拟网卡模式（Virtual NIC） |
| :--- | :--- | :--- |
| **工作原理** | 修改 Windows 代理设置，暴露本地端口（如 `127.0.0.1:7897`） | 创建系统底层虚拟网卡（Wintun），在 IP 层统一接管流量 |
| **支持范围** | Chrome、Edge、Firefox 及主动读取系统代理的软件 | **全系统绝大多数软件**（终端、Git、npm、WSL2、游戏、UWP 应用） |
| **UDP 流量支持** | 极有限（多数场景仅转发 HTTP/TCP） | **原生支持 TCP + UDP**（语音通话、游戏联机必备） |
| **所需权限** | 普通用户权限即可 | 需要管理员权限或安装 **Service Mode（服务模式）** |
| **日常推荐策略** | 轻度网页办公用户的默认首选 | 开发者、多工具协同与游戏用户的主力模式 |

---

## 二、Windows 从零上手完整六步流程

### 第 1 步：准备兼容订阅与活跃客户端
1. 从可靠的代理服务商获取 Clash / Mihomo 订阅链接（可先查阅 [梯子品牌档案库](/brands/) 与 [新手选购指南](/guides/how-to-choose)）。
2. 前往官方 GitHub Releases 下载 **Clash Verge Rev** 的 `x64-setup.exe`（如果你偏好通用订阅，也可选择 [v2rayN](/clients/v2rayn)）。再次提醒：**切勿下载已停止维护的 Clash for Windows**。

### 第 2 步：安装并校准系统环境
1. 运行安装程序，安装目录保持纯英文路径（不要含中文）。
2. 打开 Windows“设置 → 时间和语言 → 日期和时间”，确认 **自动设置时间** 已打开并点一次“立即同步”，避免因时钟误差导致节点全部握手超时。

### 第 3 步：导入订阅并启用规则分流
1. 打开 Clash Verge Rev，进入左侧 **订阅（Profiles）**，粘贴订阅链接并点击 **导入**，随后单击卡片激活。
2. 进入 **代理（Proxies）**，将顶部模式设为 **规则（Rule）**，点击测速按钮筛选低延迟可用节点（具体导入细节可看 [Windows 订阅导入专篇](/clients/windows/subscription-import)）。

### 第 4 步：开启系统代理完成基础验证
前往左侧 **设置（Settings）**，打开 **系统代理（System Proxy）** 开关。打开 Edge 或 Chrome 浏览器，同时测试一个国内网站与一个海外网站，确认国内外分流正常、速度流畅。

### 第 5 步：安装服务模式并开启 TUN 虚拟网卡（进阶关键步）
当你需要接管命令行或桌面应用时，按以下顺序操作：
1. 在 Clash Verge Rev 的 **设置 → Clash 设置** 区域，找到 **服务模式（Service Mode）**。
2. 点击右侧的盾牌图标 → 点击 **安装（Install）**，在 Windows UAC 弹窗中点击 **是** 授予管理员权限。
3. 等待服务模式指示灯变为绿色运行状态（如有提示可重启一次客户端）。
4. 返回 **设置**，打开 **虚拟网卡模式（TUN Mode）** 开关。此时在 Windows“网络连接”中可以看到新增的虚拟网卡接口。
5. **建议习惯**：开启 TUN 模式后，可将“系统代理”开关关闭（只保留 TUN 接管），防止个别同时支持系统代理和直连的软件出现二次代理延迟。

### 第 6 步：验证终端与全系统接管效果
打开 Windows Terminal / PowerShell，运行 `curl -I https://www.google.com` 或测试 `git ls-remote`，若能直接返回 `HTTP/2 200` 响应，说明 TUN 虚拟网卡已经成功接管命令行流量，无需再手动配置 `http_proxy` 环境变量。

---

## 三、WSL2 与开发者环境特别提示

如果你在 Windows 11 上使用 **WSL2（Ubuntu 子系统）**：
- 开启 Clash Verge Rev 的 **TUN 模式** 且确保 Windows 11 的 WSL 网络模式设为 `mirrored`（镜像网络模式，可在 `%UserProfile%\.wslconfig` 中配置 `networkingMode=mirrored`），WSL2 内的 `apt`、`curl`、`pip` 和 Docker 就能自动共享宿主机代理，省去繁琐的宿主机 IP 映射。
- 如果使用传统 NAT 模式 WSL2，则需在客户端中开启 **允许局域网连接（Allow LAN）**，并在 Windows 防火墙放行对应端口。

---

## 四、Windows 新手与 TUN 模式常见问题排查

| 问题现象 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| 点击安装服务模式失败或被拦截 | 杀毒软件（360/火绒/Defender）拦截了服务注册或 `wintun.dll` | 将 Clash Verge Rev 安装目录加入杀毒软件白名单，右键以管理员身份重开软件后再安装服务 |
| 开启 TUN 后部分银行网银插件或公司内网打不开 | TUN 接管了内网 DNS 解析（Fake-IP） | 临时关闭 TUN 切回系统代理；或在覆写配置中将公司内网域名加入 `fake-ip-filter` 与 `DIRECT` 规则 |
| 电脑休眠唤醒后网络全部卡死 | 虚拟网卡唤醒后未自动重建路由表 | 在托盘右键点击重启内核（Restart Core），或将客户端升级到最新活跃版本 |
| 退出客户端后浏览器打不开任何网页 | 异常退出导致 Windows 系统代理残留指向 `127.0.0.1` | 打开 Windows“设置 → 网络和 Internet → 代理”，关闭手动使用代理服务器即可恢复 |

---

## 五、常见问题（FAQ）

### Windows 上系统代理和 TUN 虚拟网卡模式有什么本质区别？
系统代理仅在 Windows 注册表中写入本地 HTTP/SOCKS 端口，只对主动读取系统代理的应用（如 Chrome、Edge）生效；TUN 模式则在系统底层创建一张虚拟网卡，接管全系统所有进程的 TCP/UDP 流量，适用于命令行、游戏和桌面客户端。

### 开启 TUN 模式时提示需要安装 Service Mode（服务模式），安全吗？
从官方 GitHub Releases 下载的正版开源客户端（如 Clash Verge Rev）安装服务模式是安全且必要的。因为 Windows 限制普通用户权限程序直接创建底层虚拟网卡与修改系统路由表，服务模式用于合法提权运行内核。

### 为什么开启 TUN 模式后，电脑反而断网或部分局域网设备连不上了？
常见原因包括同时开启了其他 VPN/游戏加速器导致虚拟网卡路由冲突、系统时间偏差、或 TUN 配置中未排除局域网私有 IP 段（192.168.0.0/16 等）。关闭冲突软件并确认订阅自带局域网直连规则即可恢复。

---

## 六、相关推荐与站内延伸阅读

- **兼容 Windows 协议的服务商**：[梯子品牌档案库](/brands/) · [稳定梯子推荐](/ranking/stable)
- **Windows 关联教程**：[Windows 客户端中心](/clients/windows/) · [Windows 订阅导入教程](/clients/windows/subscription-import) · [Clash Verge Rev 教程](/clients/clash-verge-rev) · [v2rayN 教程](/clients/v2rayn)
- **故障排错专题**：[节点连接失败排查](/knowledge/connection-failed) · [晚高峰为什么会卡](/knowledge/peak-hour-lag)

## 资料来源与更新时间

- **参考来源**：Clash Verge Rev TUN/Service Mode 官方指南、Mihomo Wintun 驱动文档、Microsoft WSL2 网络模式文档。
- **最后更新时间**：`2026-12-20`。
