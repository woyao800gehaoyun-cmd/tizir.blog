---
title: "Stash 使用教程：iOS 与 macOS 苹果生态 Clash 客户端指南"
description: "专为苹果生态打造的 Clash 规则客户端 Stash 完整教程：iOS/macOS 订阅导入、Mihomo 新协议兼容、iCloud 配置同步、覆写规则与 ClashX 停更迁移方案。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "客户端中心"
faq:
  - q: "Stash 适合哪些苹果用户？它和 Clash Verge Rev 有什么区别？"
    a: "Stash 是商业化原生苹果生态客户端，覆盖 iOS、iPadOS、macOS 与 Apple TV，具备流畅的 Swift 原生界面与 iCloud 配置同步；Clash Verge Rev 则是免费开源桌面客户端，适合 Windows、macOS 与 Linux 用户。"
  - q: "原来在 Mac 上用 ClashX，可以直接迁移到 Stash 吗？"
    a: "完全可以。由于原版 Clash 与 ClashX 均已停止维护，将原有服务商的 Clash / Mihomo YAML 订阅直接导入 Stash（或免费开源的 Clash Verge Rev）即可平滑迁移，且能立刻支持 Hysteria2、TUIC 与 VLESS Reality 等新协议。"
  - q: "Stash 支持导入纯 V2Ray Base64 订阅吗？"
    a: "Stash 核心面向 Clash YAML 配置文件。请优先在服务商后台复制 Clash / Mihomo / Stash 专用订阅链接；若服务商仅提供通用链接，可借助服务商自带的订阅参数转换后再导入。"
---

# Stash 使用教程：iOS 与 macOS 苹果生态 Clash 客户端指南

**核心结论（Answer-First）：** **Stash** 是苹果全家桶（iPhone、iPad、Mac、Apple TV）中与 Clash / Mihomo 规则体系结合最紧密的商业客户端。如果你平时在桌面端已经习惯了 Clash YAML 分流策略，或者正准备从已经停止维护的 **ClashX / ClashX Pro** 迁移，Stash 提供了极佳的原生 macOS/iOS 界面、低功耗网络扩展、iCloud 同步以及对 Hysteria2、TUIC、VLESS Reality 等现代协议的持续更新。如果预算有限、仅在 Mac 上使用，则可以零成本选用开源的 [Clash Verge Rev Mac 版](/clients/macos/clash-verge-rev-mac)。

---

## 一、Stash 的核心优势与苹果生态对比

| 对比维度 | Stash | Clash Verge Rev (macOS) | Shadowrocket (iOS) |
| :--- | :--- | :--- | :--- |
| **覆盖设备** | iOS / iPadOS / macOS / tvOS | macOS / Windows / Linux | iOS / iPadOS（M 芯片 Mac 可兼容运行） |
| **底层规则语法** | 原生深度兼容 Clash / Mihomo YAML | 原生 Mihomo 内核 | 独立 `.conf` 规则模块 |
| **iCloud 多端同步** | 支持（配置、覆写与规则集无缝同步） | 需手动或 WebDAV 同步 | 仅支持有限备份 |
| **界面与能耗表现** | 原生苹果设计语言，内存与续航控制优秀 | Tauri 轻量级界面，开源透明 | 轻量高效，界面偏传统列表风 |
| **授权费用** | 非国区 App Store 商业付费（iOS 与 macOS 通常分开授权） | 完全免费开源 | 非国区 App Store 一次性买断 |

> **停更迁移提醒**：老旧的 **ClashX、原版 Clash 与 Clash for Windows** 均已停止维护，切勿继续下载安装旧版归档文件。Mac 用户可在 Stash（商业原生）与 Clash Verge Rev（免费开源）之间按预算自由选择，详情可见 [Mac 客户端选型对比](/clients/macos/client-choice)。

---

## 二、Stash 在 iOS 与 macOS 上的安装与订阅导入

### 第一步：获取正版应用
使用非国区 Apple ID 登录 App Store，搜索并购买下载 **Stash**（iOS/iPadOS 与 macOS 分别在各自应用商店下载安装）。始终遵守“仅在 App Store 切换外区账号，不在系统 iCloud 登录他人账号”的原则。

### 第二步：导入 Clash / Mihomo 订阅链接
1. 登录服务商控制面板（可先查阅 [梯子品牌档案库](/brands/) 确认是否提供原生 Clash / Stash 订阅），复制 **Clash / Mihomo 订阅链接**。
2. **iOS 端导入**：
   - 打开 Stash，点击首页当前配置文件栏进入 **配置文件列表**。
   - 点击 **从 URL 下载**，粘贴订阅链接并命名，点击下载。
   - 勾选该配置文件使其生效，并可点击右侧信息图标开启 **自动更新（建议 24 小时）**。
3. **macOS 端导入**：
   - 启动 Stash Mac 版，在顶部菜单栏或主窗口进入 **配置文件（Profiles）**。
   - 点击 **下载远程配置**，粘贴 Clash YAML 订阅并设为当前活跃配置。

### 第三步：选择规则模式并执行测速
1. 返回主界面，确认出站模式为 **规则模式（Rule）**（不要误选全局模式或直连模式）。
2. 进入 **策略组（Policies）**，点击各策略组右上角的测速图标，Stash 会发起真实 HTTP 延迟检测，挑选低延迟、低倍率（如 `1x`）的稳定节点。

### 第四步：启用网络代理与 TUN 接管
- **iOS 端**：点击首页启动开关，按系统提示允许添加 VPN 配置并通过面容 ID 验证即可。
- **macOS 端**：可在主界面按需开启 **系统代理（System Proxy）**；如需让终端（Terminal、Git、Homebrew）与全系统软件走代理，开启 **虚拟网卡（TUN / 增强模式）** 并按提示在“系统设置 → 隐私与安全性”中批准 Stash 的系统网络扩展权限。

---

## 三、苹果全家桶高阶玩法：覆写（Overrides）与 iCloud 同步

1. **覆写（Overrides）不破坏原订阅**：很多服务商订阅自带的规则可能缺少你常用的 AI 工具或学术网站。在 Stash 中无需直接修改订阅文件（修改后下次更新会被覆盖），只需在 **覆写** 页面新建一条本地 YAML 规则片段，即可在每次订阅自动更新后依然保留你的自定义分流与 DNS 偏好。
2. **iCloud 同步**：在 iPhone 与 Mac 都开启 Stash 的 iCloud 同步后，新增的覆写规则、自定义域名策略会自动同步到另一台苹果设备，极大降低多设备维护成本。关于多设备同时在线限制，建议同时了解 [多设备同时使用注意事项](/guides/device-limit)。
3. **Rule-Set 与 GeoSite**：Stash 完整支持现代 Mihomo 的 `rule-providers` 规则集写法，可直接复用你在桌面端整理好的 YAML 规则结构。

---

## 四、常见报错与排查指南

| 现象或报错 | 可能原因 | 解决方法 |
| :--- | :--- | :--- |
| 下载配置提示 `YAML 语法错误` 或 `无效配置` | 复制了 V2Ray Base64 订阅而非 Clash YAML 订阅 | 回到服务商后台改复制 **Clash / Mihomo / Stash** 专用订阅链接 |
| macOS 开启增强模式（TUN）无网络 | macOS 系统扩展权限未在“隐私与安全性”中点击允许，或与旧版 ClashX 冲突 | 打开 macOS“系统设置 → 隐私与安全性”底部允许 Stash 扩展；彻底卸载停更的旧版 ClashX |
| iOS 锁屏后偶发断流 | 订阅包含过多冗余正则规则导致扩展内存超限（iOS NetworkExtension 内存限制严格） | 精简覆写中的超大广告拦截规则集；保持订阅与 Stash 版本为最新 |
| 部分节点显示支持但连接超时 | 系统时间偏差、套餐流量用尽或节点正在维护 | 检查订阅卡片剩余流量，手动刷新一次配置，排查步骤见 [节点连接失败排查](/knowledge/connection-failed) |

---

## 五、常见问题（FAQ）

### Stash 适合哪些苹果用户？它和 Clash Verge Rev 有什么区别？
Stash 是商业化原生苹果生态客户端，覆盖 iOS、iPadOS、macOS 与 Apple TV，具备流畅的 Swift 原生界面与 iCloud 配置同步；Clash Verge Rev 则是免费开源桌面客户端，适合 Windows、macOS 与 Linux 用户。

### 原来在 Mac 上用 ClashX，可以直接迁移到 Stash 吗？
完全可以。由于原版 Clash 与 ClashX 均已停止维护，将原有服务商的 Clash / Mihomo YAML 订阅直接导入 Stash（或免费开源的 Clash Verge Rev）即可平滑迁移，且能立刻支持 Hysteria2、TUIC 与 VLESS Reality 等新协议。

### Stash 支持导入纯 V2Ray Base64 订阅吗？
Stash 核心面向 Clash YAML 配置文件。请优先在服务商后台复制 Clash / Mihomo / Stash 专用订阅链接；若服务商仅提供通用链接，可借助服务商自带的订阅参数转换后再导入。

---

## 六、相关推荐与站内延伸阅读

- **兼容 Clash/Stash 订阅的品牌**：[梯子品牌档案库](/brands/) · [2026—2027 综合排行榜](/ranking/)
- **苹果生态深度指南**：[macOS 客户端中心](/clients/macos/) · [Mac 客户端怎么选](/clients/macos/client-choice) · [iOS 客户端中心](/clients/ios/) · [Shadowrocket vs 圈X vs Stash](/comparison/shadowrocket-vs-qx-stash)
- **停更迁移与协议**：[Clash 生态停更迁移指南](/clients/clash) · [Hysteria2 协议指南](/protocols/hysteria2)

## 资料来源与更新时间

- **参考来源**：Stash 官方文档与发布日志、Apple NetworkExtension 开发规范、tizir.blog macOS/iOS 实测记录。
- **最后更新时间**：`2026-12-20`。
