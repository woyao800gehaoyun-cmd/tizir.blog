---
title: "Quantumult X 使用指南：圈X订阅配置、分流规则与入门教程"
description: "iOS 进阶网络代理与调试工具 Quantumult X（圈X）实用入门：外区下载、节点订阅添加、分流策略组、资源解析器与常见问题排查。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "客户端中心"
faq:
  - q: "新手第一次在 iPhone 上用代理，适合直接买 Quantumult X 吗？"
    a: "如果你只需要稳定上网与基础国内外分流，Shadowrocket 或 Stash 上手更快、价格更低；如果你对定制分流策略、请求重写（Rewrite）、MitM 调试或精细化日志分析有明确需求，Quantumult X 会非常顺手。"
  - q: "Quantumult X 为什么导入普通订阅链接后显示格式不支持？"
    a: "Quantumult X 有自己专属的配置文件语法，不能直接读取未转换的 Clash YAML 订阅。你需要从服务商后台复制专用的 Quantumult X 节点订阅链接，或在圈X中配置可信的资源解析器将通用订阅转换为圈X格式。"
  - q: "Quantumult X 支持 Hysteria2 或 TUIC 协议吗？"
    a: "Quantumult X 主要侧重 Shadowsocks、SSR、VMess、VLESS 与 Trojan 等经典与主流协议，对 Hysteria2/TUIC 等 UDP 新协议的覆盖不如 Shadowrocket、Stash 或 sing-box 全面。购买前请先核对服务商主推协议。"
---

# Quantumult X 使用指南：圈X订阅配置与规则分流入门

**核心结论（Answer-First）：** **Quantumult X（简称圈X）** 是面向进阶 iOS 与 iPadOS 用户的商业级网络代理与 HTTP 调试工具。它的核心优势在于清晰的策略组视图、强大的分流规则体系以及灵活的请求重写（Rewrite）和任务脚本能力。如果你只是想极简导入订阅、或服务商主打 Hysteria2 / TUIC 协议，建议优先选择 [Shadowrocket](/clients/shadowrocket) 或 [Stash](/clients/stash)；若你追求极高自由度的规则分流与网络调试体验，圈X依然是 iOS 生态的经典选择。

---

## 一、Quantumult X 与同类 iOS 客户端功能对比

| 对比维度 | Quantumult X（圈X） | Shadowrocket（小火箭） | Stash |
| :--- | :--- | :--- | :--- |
| **定位侧重** | 规则分流 + 重写调试 + 脚本自动化 | 轻量化全协议开箱即用 | 苹果全家桶 Clash YAML 生态 |
| **订阅兼容性** | 需专用 QX 订阅或启用资源解析器 | 原生支持绝大多数通用/扫码订阅 | 原生支持 Clash / Mihomo YAML |
| **现代 UDP 协议支持** | 偏保守（主力为 SS/VMess/VLESS/Trojan） | 完整支持 Hysteria2 / TUIC | 完整支持 Hysteria2 / TUIC |
| **规则编辑体验** | 极强（可视化图标策略组 + 独立配置文件） | 中等（依赖 `.conf` 模板） | 强（支持 Clash 覆写与规则集） |
| **获取方式** | 非国区 App Store 一次性购买 | 非国区 App Store 一次性购买 | 非国区 App Store 购买 |

关于三者的详细选型思路，可进一步查阅 [Shadowrocket vs 圈X vs Stash 横向对比](/comparison/shadowrocket-vs-qx-stash)。

---

## 二、Quantumult X 四步快速入门配置

### 第一步：安全安装与初始化
使用本人持有的非国区 Apple ID 仅在 App Store 内搜索并购买正版 **Quantumult X**（切勿在系统 iCloud 中登录陌生共享账号）。安装完成后首次打开，先在右下角点击 **风车图标** 进入设置页，了解核心模块分布：
- **节点 → 引用（订阅）**：管理你的服务商节点订阅。
- **分流 → 引用**：管理国内外分流、流媒体与广告拦截规则。
- **重写 / MitM**：进阶网络调试功能，新手初次配置保持关闭即可。

### 第二步：添加服务商节点订阅
1. 登录兼容服务商后台（可参考 [梯子品牌档案库](/brands/) 确认是否提供 Quantumult X 专用订阅），复制 **Quantumult X 订阅链接**。
2. 在圈X设置页找到 **节点 → 引用（订阅）**，点击右上角 **`+`** 号。
3. 在 **标签** 中填写品牌名，**资源路径** 粘贴订阅链接。
4. 建议开启 **UDP 转发** 与 **TFO（TCP Fast Open）**（若遇特定网络异常可关闭 TFO），点击右上角 **√** 保存。
5. 返回设置页后，点击该订阅右侧的更新按钮拉取节点列表。

### 第三步：导入分流规则与绑定策略组
单纯添加节点订阅后，如果没有配置分流规则，圈X可能无法自动区分国内外流量：
1. 如果你希望省去手动拼接规则的麻烦，可以在设置页进入 **配置文件 → 下载**，导入一份社区维护且可信的基础懒人配置文件（或服务商官方提供的圈X配置模板），然后再回到 **节点 → 引用** 填入自己的节点订阅。
2. 回到软件主界面，点击顶部的策略组卡片（如 `Proxy`、`Streaming`、`AI` 等），即可为不同用途指定不同地区节点，或切换到 `auto` 自动测速分组。

### 第四步：切换分流模式并开启运行
1. 长按主界面右下角的 **风车图标**，在弹出的运行模式菜单中选择 **`规则分流`**（中间彩色图标），切勿长期使用 `全部代理`（全局模式）或 `全部直连`。
2. 点击主界面右上角开关启动 VPN，首次运行按提示授予 iOS VPN 配置权限即可正常上网。

---

## 三、进阶功能与安全使用边界

- **资源解析器（Resource Parser）**：当某个服务商仅提供通用 Base64 订阅而没有提供圈X专属链接时，可以在 **设置 → 其他设置 → 资源解析器** 中填入社区通用的解析脚本链接，开启订阅项中的“资源解析器”开关，即可自动完成格式转换。
- **HTTPS 解密（MitM）谨慎开启**：MitM 仅在需要使用自定义重写规则时才需生成并信任本地根证书。**切勿随意导入来源不明的远程重写脚本或未知配置文件**，因为开启 MitM 后恶意脚本可能读取或篡改特定域名的明文请求。
- **策略组图标与测速**：点击首页各策略组右侧的测速按钮，圈X会展示直观的毫秒延迟；建议在设置中将测速 URL 指向稳定的 `http://cp.cloudflare.com/generate_204`，避免默认测试地址被本地干扰。

---

## 四、常见报错与故障排查清单

| 报错或异常情况 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| 更新节点订阅时提示 `0 个节点` 或解析失败 | 复制了 Clash YAML 链接而非 QX 链接，或未开启资源解析器 | 返回服务商面板复制 Quantumult X 专用订阅；或启用资源解析器后再刷新 |
| 节点测速有延迟，但国内微信/视频变慢 | 运行模式误切成了“全部代理”，或缺少国内直连分流规则 | 长按右下角风车图标切回 **规则分流**；确认 `[filter_remote]` 中包含国内直连规则集 |
| 开启重写后部分 App 提示证书错误或无法登录 | MitM 覆盖了银行/金融/高频风控 App 域名，或未在 iOS 设置中信任证书 | 立即在 MitM 主机名中移除敏感域名，或直接关闭 MitM 开关恢复直通 |
| 部分标有 Hysteria2 的节点导入后消失 | Quantumult X 协议引擎未涵盖该 UDP 协议 | 改选服务商提供的 Trojan / VLESS / Shadowsocks 节点，或换用 [Shadowrocket](/clients/shadowrocket) / [Stash](/clients/stash) |

---

## 五、常见问题（FAQ）

### 新手第一次在 iPhone 上用代理，适合直接买 Quantumult X 吗？
如果你只需要稳定上网与基础国内外分流，Shadowrocket 或 Stash 上手更快、价格更低；如果你对定制分流策略、请求重写（Rewrite）、MitM 调试或精细化日志分析有明确需求，Quantumult X 会非常顺手。

### Quantumult X 为什么导入普通订阅链接后显示格式不支持？
Quantumult X 有自己专属的配置文件语法，不能直接读取未转换的 Clash YAML 订阅。你需要从服务商后台复制专用的 Quantumult X 节点订阅链接，或在圈X中配置可信的资源解析器将通用订阅转换为圈X格式。

### Quantumult X 支持 Hysteria2 或 TUIC 协议吗？
Quantumult X 主要侧重 Shadowsocks、SSR、VMess、VLESS 与 Trojan 等经典与主流协议，对 Hysteria2/TUIC 等 UDP 新协议的覆盖不如 Shadowrocket、Stash 或 sing-box 全面。购买前请先核对服务商主推协议。

---

## 六、相关推荐与站内延伸阅读

- **兼容服务商检索**：[梯子品牌档案库](/brands/) · [多维品牌筛选](/brands/filter)
- **iOS 客户端专题**：[iOS 客户端中心](/clients/ios/) · [iOS 订阅导入教程](/clients/ios/subscription-import) · [Shadowrocket 教程](/clients/shadowrocket) · [Stash 教程](/clients/stash)
- **协议与排错**：[Trojan 协议指南](/protocols/trojan) · [节点连接失败排查](/knowledge/connection-failed)

## 资料来源与更新时间

- **参考来源**：Quantumult X 官方配置语法说明、App Store 更新日志、tizir.blog iOS 端实测笔记。
- **最后更新时间**：`2026-12-20`。
