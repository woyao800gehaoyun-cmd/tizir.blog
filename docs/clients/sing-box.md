---
title: "sing-box 跨平台使用指南：全端现代内核与官方客户端配置参考"
description: "新一代通用代理平台 sing-box 全平台指南：覆盖 Android(SFA)、iOS(SFI)、macOS(SFM) 与 Linux/Windows 部署、JSON 配置结构、Mihomo 对比及版本迁移排错。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "客户端中心"
faq:
  - q: "sing-box 与 Mihomo（原 Clash.Meta）相比有什么核心优势？"
    a: "sing-box 从底层采用统一模块化架构设计，内存占用极低、启动迅速，原生覆盖 VLESS Reality、Hysteria2、TUIC、WireGuard 等现代协议，且官方直接提供 iOS(SFI)、macOS(SFM)、Android(SFA) 全端统一客户端。"
  - q: "新手可以直接把 Clash YAML 订阅导入 sing-box 官方客户端吗？"
    a: "不可以。sing-box 使用严格的 JSON 配置规范与二进制 rule-set（.srs）规则集，无法直接解析 Clash YAML。你需要从服务商后台复制专属的 sing-box 订阅链接，或借助 v2rayN / GUI 客户端的转换功能。"
  - q: "为什么升级 sing-box 大版本后，旧的 JSON 配置文件会报错？"
    a: "sing-box 迭代节奏较快，在 1.11 / 1.12 等版本中逐步废弃了旧版 GeoIP/GeoSite 数据库写法与部分遗留出站字段，改为强制推广 rule-set 与新式 DNS/路由语法。更新内核前建议同步更新服务商订阅模板。"
---

# sing-box 跨平台使用指南：全端现代内核配置参考

**核心结论（Answer-First）：** **sing-box** 是 2026—2027 年发展最迅速的新一代通用代理内核，也是除 **Mihomo（原 Clash.Meta）** 之外最重要的开源协议底座。它以极低的内存开销（尤为适合 iOS NetworkExtension 严苛内存上限与嵌入式软路由）、全覆盖现代协议（VLESS Reality、Hysteria2、TUIC、ShadowTLS）以及官方直出全平台图形客户端（**SFA / SFI / SFM**）著称。在原版 Clash、Clash for Windows 与 ClashX 全面停更后，sing-box 已成为追求全端统一架构与高性能用户的首选方案。

---

## 一、sing-box 全平台客户端矩阵

sing-box 不仅提供命令行核心二进制文件，官方还面向主流操作系统提供了原生图形界面（Graphical Clients），同时也可作为第三方客户端（如 v2rayN、Hiddify、NekoBox 等）的底层内核使用：

| 平台 | 官方客户端 / 推荐形态 | 获取渠道 | 适用场景 |
| :--- | :--- | :--- | :--- |
| **Android** | **SFA (sing-box for Android)** | GitHub Releases / Google Play | 轻量省电、原生支持 TUN 与分应用代理 |
| **iOS / iPadOS** | **SFI (sing-box for iOS)** | 非国区 App Store（免费下载） | 免费原生支持全现代协议、低内存不易崩溃 |
| **macOS** | **SFM (sing-box for macOS)** | 非国区 App Store / GitHub | 原生 Swift 界面、系统网络扩展与 TUN 稳定 |
| **Windows** | **sing-box CLI** 或 **v2rayN（切 sing-box 内核）** | GitHub Releases | 桌面用户推荐通过 [v2rayN](/clients/v2rayn) 图形化调度 |
| **Linux** | **sing-box 官方包（apt / rpm / systemd）** | 官方软件源 / GitHub Releases | Ubuntu 服务器、网关透明代理与 Docker 容器 |

---

## 二、sing-box vs Mihomo（Clash.Meta）选型对比

| 对比维度 | sing-box | Mihomo (Clash.Meta) |
| :--- | :--- | :--- |
| **配置格式** | 严格 JSON（`.json`） | YAML（`.yaml`） |
| **服务商原生订阅普及度** | 快速上升中（主流大牌基本均已提供） | 极高（几乎所有服务商默认支持） |
| **iOS 免费官方客户端** | **有（SFI，外区 App Store 免费）** | 无官方免费 iOS 客户端（需买 Stash 等商业软件） |
| **内存与性能控制** | 极优（iOS 与低配路由器表现突出） | 优秀（桌面端与 Linux 服务器非常成熟） |
| **向后兼容性** | 演进激进，跨大版本常废弃旧字段 | 向下兼容原版 Clash 语法更友好 |

想深入了解两套内核的底层差异与协议实测，请阅读 [Mihomo vs sing-box 深度对比](/comparison/mihomo-vs-singbox)。

---

## 三、全端快速上手步骤（以 SFI / SFM / SFA 为例）

### 第一步：确认服务商提供 sing-box 专用订阅
登录你所选服务商的控制面板（可在 [梯子品牌档案库](/brands/) 查询原生支持 sing-box 订阅的品牌），找到标注为 **sing-box** 的远程订阅链接并复制。切勿直接复制 Clash YAML 链接。

### 第二步：在官方客户端导入远程配置（Remote Profile）
1. 打开 **SFA（Android）**、**SFI（iOS）** 或 **SFM（macOS）**。
2. 切换到 **Profiles（配置）** 标签页，点击 **New Profile（新建配置）**。
3. **Type（类型）** 选择 **`Remote`**，填写配置名称，将 sing-box 订阅链接粘贴到 **URL** 框中。
4. 勾选 **Auto Update（自动更新）** 并设置合适间隔（如 24 小时），点击 **Create（创建）** 完成拉取。

### 第三步：启动连接与分组测速
1. 回到 **Dashboard（仪表盘）**，确认顶部已选中刚导入的配置，点击 **Enable（开启）** 按钮并授予系统 VPN / 网络扩展权限。
2. 切换到 **Groups（策略组）** 标签页，即可像 Clash 那样展开各地区与用途分组，点击闪电图标执行 URL Test 真连接测速并切换节点。

### 第四步：Linux / 服务器端快速部署参考
在 Ubuntu / Debian 服务器上，可通过官方软件源安装并借助 systemd 托管守护进程：
```bash
# 校验配置语法是否正确（启动前强烈建议执行）
sing-box check -c /etc/sing-box/config.json

# 启动并设置开机自启
sudo systemctl enable --now sing-box

# 查看实时运行日志
sudo journalctl -u sing-box -f
```

---

## 四、sing-box 现代配置结构要点（2026 版本规范）

如果你需要手动编写或微调 `config.json`，请重点留意以下四个核心模块：
1. **`dns` 模块**：配合 `rule_set` 与 `fakeip`（或明确划分国内外上游 DNS），避免 DNS 泄露与国内域名解析绕路。
2. **`inbounds` 入站**：桌面与移动端主要使用 `tun`（虚拟网卡）或 `mixed`（本地混合端口）；Linux 网关可按需启用 `tproxy` 或 `tun` 的 `auto_route: true`。
3. **`outbounds` 出站**：除具体代理节点外，必须保留 `direct` 出站；新版已逐步以路由动作（`route.rules` 中的 `action: "reject"` / `action: "hijack-dns"` / `action: "sniff"`）替代早期繁琐的独立出站写法。
4. **`route.rule_set` 规则集**：推荐使用轻量级二进制 `.srs` 远程规则集，相比传统庞大 `geosite.db` 内存占用可减少一半以上，尤其利于移动端稳定运行。

---

## 五、常见报错与版本迁移排查

| 常见报错关键词 | 原因分析 | 解决方法 |
| :--- | :--- | :--- |
| `invalid character` / `JSON syntax error` | 误导入了 Clash YAML 或 Base64 文本，或手动编辑 JSON 多了逗号 | 改用服务商提供的 sing-box 专用链接；手动配置先用 `sing-box check` 校验语法 |
| `legacy geoip/geosite is deprecated` 或字段废弃报错 | 升级了新版 sing-box 客户端，但服务商下发的仍是旧版 1.10 以前模板 | 联系服务商更新 sing-box 订阅模板，或在客户端日志中按提示迁移至 `rule_set` 与新式 route action |
| 开启后网页能通但部分域名解析异常 | `dns.rules` 与 `route.rules` 未对齐，导致国内域名误走海外 DNS | 检查远程配置是否内置国内 DNS 直连分流；避免与系统自带的加密 DNS（DoH）冲突 |
| iOS 端 SFI 偶发断开 | 远程配置引入了过多巨型规则集，触及系统 50MB 内存红线 | 换用精简版 `.srs` 规则集，关闭非必要的超大广告过滤列表 |

---

## 六、常见问题（FAQ）

### sing-box 与 Mihomo（原 Clash.Meta）相比有什么核心优势？
sing-box 从底层采用统一模块化架构设计，内存占用极低、启动迅速，原生覆盖 VLESS Reality、Hysteria2、TUIC、WireGuard 等现代协议，且官方直接提供 iOS(SFI)、macOS(SFM)、Android(SFA) 全端统一客户端。

### 新手可以直接把 Clash YAML 订阅导入 sing-box 官方客户端吗？
不可以。sing-box 使用严格的 JSON 配置规范与二进制 rule-set（.srs）规则集，无法直接解析 Clash YAML。你需要从服务商后台复制专属的 sing-box 订阅链接，或借助 v2rayN / GUI 客户端的转换功能。

### 为什么升级 sing-box 大版本后，旧的 JSON 配置文件会报错？
sing-box 迭代节奏较快，在 1.11 / 1.12 等版本中逐步废弃了旧版 GeoIP/GeoSite 数据库写法与部分遗留出站字段，改为强制推广 rule-set 与新式 DNS/路由语法。更新内核前建议同步更新服务商订阅模板。

---

## 七、相关推荐与站内延伸阅读

- **兼容 sing-box 的品牌查询**：[梯子品牌档案库](/brands/) · [高速梯子推荐榜](/ranking/fast)
- **跨平台与内核对比**：[Mihomo vs sing-box](/comparison/mihomo-vs-singbox) · [Mac 客户端怎么选](/clients/macos/client-choice) · [Linux 客户端中心](/clients/linux/)
- **现代协议详解**：[Hysteria2 协议指南](/protocols/hysteria2) · [TUIC 协议指南](/protocols/tuic) · [VLESS 与 VMess 区别](/protocols/vless-vs-vmess)

## 资料来源与更新时间

- **参考来源**：SagerNet sing-box 官方文档（Configuration & Migration Guide）、App Store SFI/SFM 更新说明。
- **最后更新时间**：`2026-12-20`。
