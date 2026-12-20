---
title: "iOS 订阅导入与小火箭添加订阅教程（Shadowrocket / Stash / 圈X / SFI）"
description: "iPhone 与 iPad 订阅导入全攻略：详解 Shadowrocket（小火箭）扫码、剪贴板与一键导入步骤，同时覆盖 Stash、Quantumult X 与 sing-box（SFI）的订阅配置与排错。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "iOS 客户端"
faq:
  - q: "小火箭（Shadowrocket）添加订阅时，类型应该选哪一项？"
    a: "点击右上角 + 号后，必须将第一行的“类型”修改为 Subscribe，再将服务商提供的订阅链接粘贴到 URL 栏中。如果保持默认的 Shadowsocks/VMess 类型直接粘贴 URL，会导致导入失败。"
  - q: "iPhone 在 Safari 点击“一键导入小火箭”没反应怎么办？"
    a: "部分国产浏览器会拦截 URL Scheme 跳转。请改用苹果自带的 Safari 浏览器打开服务商面板重试；或者直接点击“复制订阅链接”，再打开 Shadowrocket 手动通过 Subscribe 粘贴导入，成功率 100%。"
  - q: "iOS 订阅更新时一直转圈或提示超时怎么解决？"
    a: "常见原因是当前 Wi-Fi 网络阻断了服务商订阅域名。请先关闭 Wi-Fi 切换手机 5G/4G 流量尝试刷新；如果仍失败，检查套餐是否到期并向服务商索取最新防封备用订阅地址。"
---

# iOS 订阅导入与小火箭添加订阅教程（全客户端通解）

**核心结论（Answer-First）：** 在 iPhone 与 iPad 上添加代理订阅，最通用且零失误的方法是**在 Safari 复制纯订阅 URL 后，按客户端类型精确导入**：**Shadowrocket（小火箭）** 使用通用订阅并把类型选为 `Subscribe`；**Stash** 使用 Clash/Mihomo YAML 订阅；**Quantumult X** 使用专用 QX 订阅；**sing-box（SFI）** 使用 sing-box JSON 订阅。导入完成后顺手开启“打开时更新”并把路由切换为规则/配置模式，即可长期免维护运行。

---

## 一、iOS 四大客户端订阅格式匹配表

登录服务商后台复制链接之前（如需查询支持多格式订阅的品牌，请前往 [梯子品牌档案库](/brands/)），先对照下表避免贴错格式：

| iOS 客户端 | 正确订阅格式 | 手动导入路径 | 推荐导入方式 |
| :--- | :--- | :--- | :--- |
| **Shadowrocket（小火箭）** | 通用 / Shadowrocket 订阅 | 首页右上角 `+` → 类型选 `Subscribe` → 粘贴 URL | 剪贴板粘贴 / 电脑端扫码 / Safari 一键导入 |
| **Stash** | Clash / Mihomo YAML 订阅 | 首页配置文件栏 → `从 URL 下载` → 粘贴 URL | 剪贴板粘贴 / Safari 一键导入 |
| **Quantumult X（圈X）** | 专用 QX 订阅（或配资源解析器） | 右下角风车 → `节点-引用(订阅)` → `+` | 剪贴板粘贴 |
| **sing-box (SFI)** | sing-box JSON 订阅 | `Profiles` → `New Profile` → `Type: Remote` | 剪贴板粘贴 / 扫码 |

---

## 二、重点实操：Shadowrocket（小火箭）添加订阅三种方法

### 方法一：手动粘贴 URL（最稳定、不挑浏览器）
1. 登录服务商控制面板，点击 **复制 Shadowrocket / 通用订阅链接**。
2. 打开 **Shadowrocket**，点击首页右上角的 **`+`** 按钮。
3. 点击第一行 **类型**，在列表中选择 **`Subscribe`**（非常关键，切勿跳过）。
4. 将订阅链接粘贴到 **URL** 输入框，在 **备注** 栏填写品牌名，点击右上角 **完成**。
5. 返回首页等待 2–5 秒，订阅组下方会自动展开全部地区节点。

### 方法二：扫描二维码（电脑与手机配合最省事）
1. 在电脑浏览器中打开服务商后台，调出 **订阅二维码**。
2. 打开手机上的 Shadowrocket，点击首页左上角的 **扫描图标**，对准屏幕二维码扫描即可自动识别并拉取全部节点。

### 方法三：Safari 一键导入
在 iPhone 自带的 **Safari 浏览器** 登录服务商后台，找到“一键导入 Shadowrocket”按钮并点击，在系统弹出的“在 Shadowrocket 中打开吗？”提示框点 **打开**，软件会自动完成添加与更新。

### 小火箭导入后的三项必做设置
1. **开启自动更新**：进入底部 **设置 → 订阅**，打开 **打开时更新** 与 **自动后台更新**。
2. **修正测速方式**：进入 **设置 → 延迟测试方法**，选择 **`CONNECT`**（真连接测速）。
3. **切换规则模式并连接**：返回首页将 **全局路由** 设为 **`配置`**，点击 **连通性测试**，挑选延迟较低的节点，最后打开顶部连接开关并验证面容 ID。

---

## 三、Stash、Quantumult X 与 sing-box（SFI）导入要点

### 1. Stash 导入流程
1. 从服务商后台复制 **Clash / Mihomo 订阅链接**。
2. 打开 Stash → 点击当前配置名 → **从 URL 下载** → 粘贴链接并命名。
3. 勾选生效后开启 **自动更新（24 小时）**，确认模式为 **规则模式**，测试延迟并开启主开关。详见 [Stash 完整教程](/clients/stash)。

### 2. Quantumult X 导入流程
1. 从服务商后台复制 **Quantumult X 专用订阅链接**。
2. 点击右下角风车图标 → **节点 → 引用（订阅）→ 右上角 `+`** → 填入标签与资源路径并保存。
3. 长按右下角风车图标确认运行模式为 **规则分流**，开启右上角开关即可。详见 [Quantumult X 指南](/clients/quantumult-x)。

### 3. sing-box（SFI）导入流程
1. 复制服务商后台的 **sing-box 专用远程链接**。
2. 在 SFI 的 **Profiles** 页面新建 **Remote** 配置，粘贴 URL 并开启 **Auto Update**。
3. 回到 **Dashboard** 启用开关即可，免费且内存占用极低。详见 [sing-box 跨平台指南](/clients/sing-box)。

---

## 四、iOS 订阅导入常见报错与排查清单

| 报错或异常情况 | 常见原因 | 对应解决方案 |
| :--- | :--- | :--- |
| 小火箭提示 `Invalid URL` 或导入后没有节点 | 类型未改成 `Subscribe`、复制时带入了多余空格、或贴了 Clash YAML 链接 | 核对类型为 `Subscribe`；只复制纯 `https://` 通用订阅地址 |
| 刷新订阅一直转圈或报 `NSURLErrorTimedOut` | 当前 Wi-Fi/宽带阻断了订阅域名 | 关闭 Wi-Fi 改用 5G 流量刷新；或向服务商获取最新备用域名 → [订阅失效处理](/knowledge/subscription-expired) |
| Stash 导入提示 `YAML parse error` | 复制了 V2Ray Base64 订阅而非 Clash YAML 订阅 | 回到服务商后台改复制 Clash / Mihomo / Stash 专用链接 |
| 导入成功但所有节点测速超时 | 套餐流量已用完/过期、手机时间不准或本地 DNS 异常 | 检查服务商账户余额与到期日；在 iOS“设置 → 通用 → 日期与时间”开启自动设置 → [连接失败排查](/knowledge/connection-failed) |

---

## 五、常见问题（FAQ）

### 小火箭（Shadowrocket）添加订阅时，类型应该选哪一项？
点击右上角 + 号后，必须将第一行的“类型”修改为 Subscribe，再将服务商提供的订阅链接粘贴到 URL 栏中。如果保持默认的 Shadowsocks/VMess 类型直接粘贴 URL，会导致导入失败。

### iPhone 在 Safari 点击“一键导入小火箭”没反应怎么办？
部分国产浏览器会拦截 URL Scheme 跳转。请改用苹果自带的 Safari 浏览器打开服务商面板重试；或者直接点击“复制订阅链接”，再打开 Shadowrocket 手动通过 Subscribe 粘贴导入，成功率 100%。

### iOS 订阅更新时一直转圈或提示超时怎么解决？
常见原因是当前 Wi-Fi 网络阻断了服务商订阅域名。请先关闭 Wi-Fi 切换手机 5G/4G 流量尝试刷新；如果仍失败，检查套餐是否到期并向服务商索取最新防封备用订阅地址。

---

## 六、相关推荐与站内延伸阅读

- **兼容 iOS 订阅的品牌查询**：[梯子品牌档案库](/brands/) · [多维品牌筛选](/brands/filter)
- **iOS 专栏延伸**：[iOS 苹果客户端中心](/clients/ios/) · [Shadowrocket 完整教程](/clients/shadowrocket) · [Stash 教程](/clients/stash) · [Shadowrocket vs 圈X vs Stash](/comparison/shadowrocket-vs-qx-stash)
- **通用教程**：[全平台订阅导入通用指南](/guides/subscription-import) · [流量倍率详解](/guides/traffic-multiplier)

## 资料来源与更新时间

- **参考来源**：Shadowrocket、Stash、Quantumult X、sing-box(SFI) 官方导入规范及 iOS 18/19 实测记录。
- **最后更新时间**：`2026-12-20`。
