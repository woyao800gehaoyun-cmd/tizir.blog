---
title: "Clash Verge Rev Mac 使用教程：Apple Silicon 安装、系统代理与 TUN 设置"
description: "macOS（M1–M4 Apple Silicon 与 Intel）安装配置 Clash Verge Rev 完整教程：解决已损坏弹窗、导入 Clash 订阅、开启系统代理、服务模式 TUN 及终端命令行接管。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "macOS 客户端"
faq:
  - q: "Mac 上打开 Clash Verge Rev 提示“已损坏，无法打开”怎么彻底解决？"
    a: "这是 macOS Gatekeeper 对未签名开源应用的隔离拦截，并非文件损坏。将其拖入应用程序文件夹后，在终端运行 sudo xattr -r -d com.apple.quarantine \"/Applications/Clash Verge.app\" 并输入开机密码即可正常启动。"
  - q: "为什么 Mac 开启了 Clash Verge Rev 的系统代理，但终端里的 brew 和 git 还是连不上？"
    a: "macOS 命令行终端默认不会自动读取系统代理设置。最省心的办法是在 Clash Verge Rev 中安装服务模式并开启 TUN 虚拟网卡模式；或者在终端中临时导出 http_proxy/https_proxy 环境变量指向本地混合端口（如 127.0.0.1:7897）。"
  - q: "从旧版 ClashX 迁移到 Clash Verge Rev Mac 版需要注意什么？"
    a: "由于 ClashX 与原版 Clash 已停止维护，迁移前请先在 ClashX 中关闭系统代理与增强模式再彻底退出卸载，确认系统网络设置里没有残留的 7890 端口，然后直接把原有服务商订阅导入 Clash Verge Rev 即可。"
---

# Clash Verge Rev Mac 使用教程：Apple Silicon 与系统代理设置

**核心结论（Answer-First）：** 在搭载 Apple Silicon（M1 / M2 / M3 / M4）或 Intel 芯片的 Mac 上，**Clash Verge Rev** 是免费开源且持续迭代的最佳 Clash 规则客户端，全面接棒已停止维护的 **ClashX / ClashX Pro / Clash for Windows**。只需完成“下载对应芯片 DMG → 移除 Gatekeeper 隔离属性 → 导入 Mihomo 订阅 → 开启系统代理或 TUN 虚拟网卡”四步，即可让浏览器与开发终端全面稳定运行。

---

## 一、核对 Mac 芯片架构与安装包选择

下载前先点击屏幕左上角 **苹果图标 → 关于本机** 确认处理器类型，然后前往 Clash Verge Rev 官方 GitHub Releases 下载对应镜像：

| Mac 机型芯片 | 正确安装包后缀 | 错误选择的后果 |
| :--- | :--- | :--- |
| **Apple Silicon（M1 / M2 / M3 / M4 全系）** | `Clash.Verge_x.x.x_aarch64.dmg` | 若误装 `x64.dmg` 会强制经 Rosetta 2 转译，发热与耗电增加 |
| **Intel 芯片（旧款 MacBook / iMac）** | `Clash.Verge_x.x.x_x64.dmg` | 若误装 `aarch64.dmg` 将直接提示此 Mac 不支持该应用 |

---

## 二、安装与绕过 Gatekeeper 拦截（实操步骤）

### 第 1 步：拖入应用程序文件夹
双击下载好的 `.dmg` 镜像，将 **Clash Verge** 图标拖动到右侧的 `Applications（应用程序）` 文件夹中，完成后弹出镜像磁盘。

### 第 2 步：移除 macOS 隔离属性（解决“已损坏”弹窗）
首次点击图标如果提示“Clash Verge 已损坏，无法打开”或“无法验证开发者”，打开 macOS 自带的 **终端（Terminal）**，复制并执行以下命令：
```bash
sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
```
按回车后输入你的 Mac 开机密码（输入过程屏幕上不会显示星号或字符，输完直接按回车即可）。随后再次从“应用程序”中启动 Clash Verge Rev 即可顺利进入主界面。

---

## 三、导入订阅、规则测速与开启系统代理

### 第 1 步：导入服务商 Clash / Mihomo 订阅
1. 登录你所使用的服务商后台（如需筛选兼容 Mihomo 协议的品牌，可查阅 [梯子品牌档案库](/brands/)），复制 **Clash / Mihomo 订阅链接**。
2. 在 Clash Verge Rev 左侧点击 **订阅（Profiles）**，粘贴链接到顶部输入框并点击 **导入（Import）**。
3. 单击新生成的订阅卡片使其边框高亮激活；右键该卡片选择 **编辑信息**，将自动更新间隔设为 `1440` 分钟（24 小时）。

### 第 2 步：规则模式与真连接测速
1. 进入左侧 **代理（Proxies）**，确保顶部处于 **规则（Rule）** 模式。
2. 点击主策略组右侧的测速按钮，等待节点显示绿色延迟毫秒数，点选低延迟、合理倍率的节点。

### 第 3 步：开启系统代理（日常网页办公）
1. 进入左侧 **设置（Settings）**，打开 **系统代理（System Proxy）** 开关。
2. 此时顶部 macOS 菜单栏会出现 Clash Verge 托盘图标，Safari、Chrome、Edge 等浏览器立即按规则分流生效。

---

## 四、进阶：开启 TUN 虚拟网卡与终端命令行接管

如果你在 Mac 上进行编程开发（使用 Homebrew、Git、npm、pip、Docker 或 AI CLI 工具），仅靠系统代理无法接管终端，你有两种优雅的解决方案：

### 方案 A：开启 TUN 虚拟网卡模式（推荐，全自动接管）
1. 在 **设置 → Clash 设置** 中找到 **服务模式（Service Mode）**，点击安装并输入 Mac 管理员密码完成提权服务注册。
2. 服务模式变为绿色运行后，打开 **虚拟网卡模式（TUN Mode）** 开关。
3. 开启 TUN 后建议关闭“系统代理”，由虚拟网卡统一接管浏览器与命令行流量，避免重复转发。

### 方案 B：不开启 TUN，为终端配置快捷代理别名
如果你只想临时让当前终端窗口走代理，可以在 `~/.zshrc` 中加入两行快捷函数（假设 Clash Verge Rev 混合端口为默认的 `7897`）：
```bash
alias proxyon='export http_proxy=http://127.0.0.1:7897 https_proxy=http://127.0.0.1:7897 all_proxy=socks5://127.0.0.1:7897'
alias proxyoff='unset http_proxy https_proxy all_proxy'
```
保存后执行 `source ~/.zshrc`，日后在终端输入 `proxyon` 即可开启命令行代理，输入 `proxyoff` 立即还原。

---

## 五、macOS 常见报错与排查清单

| 常见故障 | 诱因分析 | 解决办法 |
| :--- | :--- | :--- |
| 安装服务模式后 TUN 开关仍无法打开 | 缺少授权或旧版残留核心进程占用 `7897` 端口 | 彻底退出客户端，卸载已停更的旧版 ClashX，重新启动 Clash Verge Rev 并重新安装服务模式 |
| 退出软件后 Safari/Chrome 提示无法连接互联网 | 强制退出导致 macOS 网络偏好中的代理勾选未清除 | 打开“系统设置 → 网络 → 当前 Wi-Fi → 详细信息 → 代理”，关闭 HTTP/HTTPS/SOCKS 手动代理勾选 |
| 订阅导入报超时或解析失败 | 本地网络阻断订阅域名或复制了非 Clash 链接 | 参考 [Mac 订阅导入与权限排错](/clients/macos/subscription-import) 与 [订阅失效处理](/knowledge/subscription-expired) |
| Mac 合盖休眠唤醒后网页打不开 | Wi-Fi 重新握手后内核连接未重置 | 点击菜单栏 Clash Verge 图标执行重启内核，或切换一次节点 |

---

## 六、常见问题（FAQ）

### Mac 上打开 Clash Verge Rev 提示“已损坏，无法打开”怎么彻底解决？
这是 macOS Gatekeeper 对未签名开源应用的隔离拦截，并非文件损坏。将其拖入应用程序文件夹后，在终端运行 `sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"` 并输入开机密码即可正常启动。

### 为什么 Mac 开启了 Clash Verge Rev 的系统代理，但终端里的 brew 和 git 还是连不上？
macOS 命令行终端默认不会自动读取系统代理设置。最省心的办法是在 Clash Verge Rev 中安装服务模式并开启 TUN 虚拟网卡模式；或者在终端中临时导出 `http_proxy`/`https_proxy` 环境变量指向本地混合端口（如 `127.0.0.1:7897`）。

### 从旧版 ClashX 迁移到 Clash Verge Rev Mac 版需要注意什么？
由于 ClashX 与原版 Clash 已停止维护，迁移前请先在 ClashX 中关闭系统代理与增强模式再彻底退出卸载，确认系统网络设置里没有残留的 `7890` 端口，然后直接把原有服务商订阅导入 Clash Verge Rev 即可。

---

## 七、相关推荐与站内延伸阅读

- **兼容服务商筛选**：[梯子品牌档案库](/brands/) · [2026—2027 梯子综合排行榜](/ranking/)
- **macOS 专题延伸**：[macOS 客户端中心](/clients/macos/) · [Mac 客户端怎么选](/clients/macos/client-choice) · [Mac 订阅导入与权限排错](/clients/macos/subscription-import)
- **跨平台主教程**：[Clash Verge Rev 通用教程](/clients/clash-verge-rev) · [Stash 教程](/clients/stash)

## 资料来源与更新时间

- **参考来源**：Clash Verge Rev macOS 官方发布文档、Mihomo 内核配置参考、macOS Sequoia/Sonoma 实测记录。
- **最后更新时间**：`2026-12-20`。
