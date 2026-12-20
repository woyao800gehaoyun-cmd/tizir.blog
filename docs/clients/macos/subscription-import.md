---
title: "Mac 订阅导入教程：macOS 客户端配置、自动更新与权限排错"
description: "macOS 订阅导入全流程与权限排错手册：覆盖 Clash Verge Rev、Stash 与 sing-box（SFM）的订阅链接匹配、Gatekeeper 拦截处理、系统扩展授权及代理残留修复。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "macOS 客户端"
faq:
  - q: "Mac 上导入订阅链接时，Clash Verge Rev、Stash 和 sing-box 分别该复制哪种订阅？"
    a: "Clash Verge Rev 与 Stash 均使用 Clash / Mihomo YAML 订阅链接；sing-box（SFM）则必须使用服务商后台提供的 sing-box 专用 JSON 订阅链接。不要把 V2Ray Base64 链接直接粘贴进这三款软件。"
  - q: "为什么在 Mac 上导入订阅后点击开启 TUN，系统没有生效或报错？"
    a: "macOS 对虚拟网卡与系统网络扩展有严格的安全审批。使用 Stash 或 SFM 时需在“系统设置 → 隐私与安全性”底部允许加载网络扩展；使用 Clash Verge Rev 时需先安装 Service Mode 服务模式并输入开机密码授权。"
  - q: "如果以前在 Mac 上用过 ClashX，导入新客户端订阅前需要做什么？"
    a: "由于 ClashX、原版 Clash 与 Clash for Windows 均已停止维护，切换前务必先在 ClashX 中关闭系统代理与增强模式再彻底卸载，并检查 macOS 网络偏好设置中未残留旧端口，避免新客户端导入后出现端口冲突。"
---

# Mac 订阅导入教程：macOS 客户端配置与权限排错

**核心结论（Answer-First）：** 在 macOS 上顺利完成订阅导入并稳定上网，关键在于做好两件事：**一是严格匹配订阅格式与活跃客户端**（Clash Verge Rev / Stash 用 Clash YAML 订阅，sing-box SFM 用 JSON 订阅，坚决摒弃已停止维护的 ClashX 与 Clash for Windows）；**二是按 macOS 安全机制正确授予三类权限**（Gatekeeper 运行放行、网络代理读写权限、系统网络扩展 / 服务模式提权）。

---

## 一、macOS 三大活跃客户端订阅格式速查表

在服务商后台复制链接之前（尚未选定兼容服务商可查阅 [梯子品牌档案库](/brands/)），请先核对以下对应关系：

| macOS 客户端 | 正确订阅格式 | 导入菜单路径 | 权限放行要求 |
| :--- | :--- | :--- | :--- |
| **Clash Verge Rev** | Clash / Mihomo YAML | 左侧 `订阅 (Profiles)` → 粘贴 URL → `导入` | 首次启动需 `xattr` 放行；TUN 需安装服务模式 |
| **Stash (macOS)** | Clash / Mihomo YAML | 顶部/左侧 `配置文件` → `下载远程配置` | App Store 正版签名免 `xattr`；增强模式需允许系统扩展 |
| **sing-box (SFM)** | sing-box JSON | `Profiles` → `New Profile` → `Remote` | App Store 正版签名；开启 TUN 需允许网络扩展 |
| **v2rayN (macOS)** | V2Ray / 通用 Base64 订阅 | `订阅分组` → `订阅分组设置` → `添加` | 需 `xattr` 放行；Tun 模式需管理员权限 |

---

## 二、标准导入流程（三大主流客户端实操）

### 1. Clash Verge Rev 导入步骤
1. 从服务商后台复制纯 `https://` 开头的 **Clash / Mihomo 订阅链接**。
2. 打开 Clash Verge Rev，进入 **订阅（Profiles）**，粘贴链接并点击 **导入**。
3. 单击新卡片激活配置，右键选择 **编辑信息** 将自动更新间隔设为 `1440` 分钟。
4. 进入 **代理（Proxies）** 确认顶部为 **规则（Rule）**，测速并选中低延迟节点。

### 2. Stash Mac 版导入步骤
1. 打开 Stash，进入 **配置文件（Profiles）→ 下载远程配置**。
2. 粘贴 Clash YAML 订阅链接并命名，下载完成后将其设为当前生效配置。
3. 在配置文件详情中开启自动更新（建议 24 小时），开启规则模式并点击测速。
4. 若你同时使用 iPhone 版 Stash，可在设置中打开 **iCloud 同步**，让覆写规则跨端生效。

### 3. sing-box（SFM）导入步骤
1. 在服务商后台复制 **sing-box 专用远程订阅链接**。
2. 在 SFM 中进入 **Profiles → New Profile**，类型选择 **Remote**，填入名称与 URL 并开启 **Auto Update**。
3. 回到 **Dashboard** 启用开关，并按提示批准 macOS VPN 配置授权。

---

## 三、macOS 特有权限排错三板斧

macOS 的权限管控远严于 Windows，绝大多数“导入后连不上”或“打不开客户端”都源于以下三个权限点：

### 权限点 1：Gatekeeper 拦截（“文件已损坏” / “无法验证开发者”）
仅针对从 GitHub 下载的开源软件（如 Clash Verge Rev、v2rayN）。确认下载来源为官方仓库后，在终端执行：
```bash
sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
```
若仍提示无法打开，进入 **系统设置 → 隐私与安全性**，向下滚动在“安全性”一栏点击 **仍要打开**。

### 权限点 2：系统网络扩展（System Extension）未批准
开启 Stash 增强模式或 SFM 的 TUN 模式时，macOS 会拦截第三方网络扩展加载：
1. 打开 **系统设置 → 隐私与安全性**。
2. 滑到底部找到“系统软件来自应用程序 xxx 已被阻止加载”，点击 **允许** 并输入开机密码（或使用触控 ID）。
3. 回到客户端重新开关一次增强模式/TUN 即可生效。

### 权限点 3：清理旧版代理残留（解决断网与冲突）
如果你之前安装过已停更的 **ClashX** 或其他代理软件，卸载不当会导致 macOS 网络代理残留，使所有浏览器都报连接失败。可在终端运行以下两条命令快速检查并清空 Wi-Fi 代理残留：
```bash
# 查看当前 Wi-Fi 代理状态
networksetup -getwebproxy "Wi-Fi"
networksetup -getsecurewebproxy "Wi-Fi"

# 如存在残留且当前未运行客户端，可手动一键关闭
networksetup -setwebproxystate "Wi-Fi" off
networksetup -setsecurewebproxystate "Wi-Fi" off
networksetup -setsocksfirewallproxystate "Wi-Fi" off
```

---

## 四、常见导入报错与速查表

| 报错现象 | 高概率原因 | 处理步骤 |
| :--- | :--- | :--- |
| 导入时提示 `TLS handshake error` 或 `timeout` | 订阅域名被本地宽带阻断，或 macOS 日期时间未同步 | 开启 macOS 自动校时；连手机个人热点导入一次；向服务商索取备用订阅域名 → [订阅失效排查](/knowledge/subscription-expired) |
| 订阅卡片导入成功但节点数量为 0 | 套餐流量已用完/到期，或复制了不兼容格式 | 登录服务商后台核对套餐状态；重新核对 Clash YAML vs sing-box JSON 格式 |
| Safari 走代理正常，但 Chrome / Firefox 打不开 | 浏览器安装了冲突的代理插件，或开启了独立安全 DNS | 禁用 Chrome 中的 SwitchyOmega 等旧扩展，关闭浏览器自定义 DoH 测试 |
| 无法写入系统代理（弹窗反复要求输入密码） | macOS 网络偏好设置锁死或用户非管理员账户 | 使用管理员账户登录，或在客户端内优先改用 TUN 虚拟网卡模式 |

---

## 五、常见问题（FAQ）

### Mac 上导入订阅链接时，Clash Verge Rev、Stash 和 sing-box 分别该复制哪种订阅？
Clash Verge Rev 与 Stash 均使用 Clash / Mihomo YAML 订阅链接；sing-box（SFM）则必须使用服务商后台提供的 sing-box 专用 JSON 订阅链接。不要把 V2Ray Base64 链接直接粘贴进这三款软件。

### 为什么在 Mac 上导入订阅后点击开启 TUN，系统没有生效或报错？
macOS 对虚拟网卡与系统网络扩展有严格的安全审批。使用 Stash 或 SFM 时需在“系统设置 → 隐私与安全性”底部允许加载网络扩展；使用 Clash Verge Rev 时需先安装 Service Mode 服务模式并输入开机密码授权。

### 如果以前在 Mac 上用过 ClashX，导入新客户端订阅前需要做什么？
由于 ClashX、原版 Clash 与 Clash for Windows 均已停止维护，切换前务必先在 ClashX 中关闭系统代理与增强模式再彻底卸载，并检查 macOS 网络偏好设置中未残留旧端口，避免新客户端导入后出现端口冲突。

---

## 六、相关推荐与站内延伸阅读

- **兼容 macOS 的品牌数据库**：[梯子品牌档案库](/brands/) · [2026—2027 排行榜](/ranking/)
- **macOS 专栏**：[macOS 客户端中心](/clients/macos/) · [Mac 客户端怎么选](/clients/macos/client-choice) · [Clash Verge Rev Mac 教程](/clients/macos/clash-verge-rev-mac)
- **通用排查指南**：[订阅导入通用指南](/guides/subscription-import) · [节点连接失败排查](/knowledge/connection-failed)

## 资料来源与更新时间

- **参考来源**：Apple macOS `networksetup` 与 Gatekeeper 文档、Clash Verge Rev / Stash / SFM 官方配置说明。
- **最后更新时间**：`2026-12-20`。
