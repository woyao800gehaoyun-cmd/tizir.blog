---
title: "sing-box 全平台实战指南：SFA/SFI/SFM/Linux 部署、JSON 配置与规则集迁移"
description: "新一代全平台代理内核 sing-box 完整实操教程：Android(SFA)、iOS(SFI)、macOS(SFM) 与 Linux systemd 部署、远程订阅导入、1.11/1.12 rule-set 与 route action 配置迁移避坑及六家兼容品牌实测。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "客户端中心"
faq:
  - q: "sing-box 和 Mihomo（原 Clash.Meta）相比，普通玩家该怎么选？"
    a: "如果你看重 iOS 上能用官方免费的原生客户端 SFI、追求极低内存占用和跨全平台的统一内核，选 sing-box；如果你手里的机场以 Clash YAML 为绝对主力、希望老配置多年不改都能直接跑，选 Mihomo 生态的 Clash Verge Rev 或 Stash 更省心。"
  - q: "能不能直接把机场的 Clash YAML 订阅粘进 sing-box 官方客户端？"
    a: "不能。sing-box 只认严格的 JSON 格式和二进制 rule-set（.srs）规则集，直接导入 YAML 会立刻报语法错误。你需要从服务商后台复制专属的 sing-box 订阅链接，或者在桌面端借助 v2rayN 等工具自动转换。"
  - q: "为什么升级了新版 sing-box 客户端，原来好好的配置文件突然启动报错？"
    a: "sing-box 的版本演进非常果断，在 1.11 和 1.12 等版本中陆续移除了老式 GeoIP/GeoSite 数据库写法以及独立的 block、dns 出站，全面转向 rule-set 规则集与 route action 语法。升级客户端后同步更新服务商的新版模板就能解决。"
---

# sing-box 全平台实战指南：SFA/SFI/SFM/Linux 部署、JSON 配置与规则集迁移

在原版 Clash、Clash for Windows 和 ClashX 彻底停更退场之后，开源代理世界真正撑起半边天的底层引擎其实就两强鼎立：一边是全面接管 YAML 规则遗产的 **Mihomo（原 Clash.Meta）**，另一边就是从零用 Go 语言重新架构、这两年势头最猛的通用代理平台 **sing-box**。

跟老一辈内核打过交道的玩家，第一次上手 sing-box 最直观的感受只有两个字：**轻、快**。它把 **VLESS Reality、Hysteria2、TUIC、ShadowTLS、WireGuard、Trojan、VMess、Shadowsocks** 这些新旧协议全部收编进同一套高度模块化的底层管线里，果断砍掉了大量拖慢启动的历史包袱，运行内存经常只有传统方案的一半左右——这一点在内存限制死卡 50MB 的 iPhone 和低配软路由上简直是降维打击。更让果粉和跨平台玩家拍案叫绝的是，sing-box 官方团队自己下场做了全套原生图形客户端：**Android 叫 SFA、iOS / iPadOS / tvOS 叫 SFI、macOS 叫 SFM**。尤其是外区 App Store 上**完全免费开源**的 SFI，让不想花钱买小火箭或 Stash 的苹果用户，头一回拥有了全现代协议原生免费体验。

但 sing-box 也有鲜明的“脾气”：它对配置语法的洁癖极强，迭代节奏又极其果断，1.11 和 1.12 两个大版本接连砍掉了旧版 GeoIP / GeoSite 写法和独立 `block`/`dns` 出站，导致不少老玩家一升级客户端就满屏报错。这篇指南带你从全平台安装、订阅导入，一路打通到现代 JSON 语法迁移与 Linux systemd 生产级部署。

---

## 一、sing-box 与 Mihomo 怎么选？全平台官方客户端下载避坑

动手装软件前，先把路线选对。如果你还在犹豫到底站 Mihomo 阵营还是 sing-box 阵营，可以先结合 [Mihomo vs sing-box 深度对比](/comparison/mihomo-vs-singbox) 看清两者定位：简单说，手头机场全靠传统 Clash YAML、习惯一份配置三年不动弹，去装 [Clash Verge Rev](/clients/clash-verge-rev) 或 [Stash](/clients/stash) 最省心；如果你看重 **iPhone 免费官方客户端 SFI**、手机和软路由极致低内存、以及一套 JSON 语法打通手机/Mac/Linux，直接上 **sing-box**。

### 各平台唯一可信的官方客户端获取方式
千万不要去搜索引擎里搜“sing-box 中文版官网”下载来路不明的二次打包程序。sing-box 唯一的开源大本营是 GitHub 仓库 **`SagerNet/sing-box`**，各平台对应的正统客户端如下表所示：

| 操作系统平台 | 官方推荐客户端名称 | 获取渠道与关键避坑提醒 |
| :--- | :--- | :--- |
| **iOS / iPadOS / tvOS** | **sing-box (SFI)** | 美区 / 港区 / 台区等外区 App Store **免费下载**，开发者认准 **nekohasekai**；严禁在系统设置 iCloud 处登录共享外区账号防锁机 |
| **macOS** | **sing-box (SFM)** | 外区 Mac App Store 免费下载，或在 GitHub Releases 下独立签名版（独立版不受沙盒限制，TUN 与规则权限更完整） |
| **Android** | **sing-box (SFA)** | GitHub `SagerNet/sing-box` Releases、F-Droid 或 Google Play 下载；主流手机选 `arm64-v8a` 或通用 APK |
| **Windows** | **v2rayN（内置 sing-box 内核）** | sing-box 官方不主推 Windows 独立 GUI，Windows 用户最稳的做法是装 [v2rayN](/clients/v2rayn) 调度其内置的 sing-box 内核跑 TUN 与 Hysteria2 |
| **Linux 桌面 / 服务器 / 软路由** | **sing-box 原生命令行二进制** | 通过官方 `apt`/`rpm`/`pacman` 源或 GitHub Releases 下载对应架构二进制，配合 `systemd` 后台常驻 |

---

## 二、SFI / SFA / SFM 订阅导入实战：避开 YAML 报错与转换泄密坑

装好 SFI（iPhone）、SFA（安卓）或 SFM（Mac）后，新手撞上的第一堵南墙几乎一模一样：把以前在 Clash 里用得好好的订阅链接往里一粘，点导入瞬间弹出一长串红色报错。

原因极其硬核：**sing-box 只认识严格合规范的 JSON 配置文件，根本不解析 Clash YAML 格式，也不原生直接读取未经转换的普通 Base64 节点列表**。想在官方客户端里稳稳跑起来，按下面两条路径操作：

### 1. 优先使用机场原生提供的 sing-box 专属订阅（最省心）
如今主流大厂和服务商后台，都已经紧跟趋势加上了 **“复制 sing-box 订阅”** 或 **“一键导入 sing-box”** 按钮。拿到专属链接后，在 SFI / SFA / SFM 里的导入步骤高度一致：
1. 打开客户端底部的 **Profiles（配置）** 标签页，点右上角 **`+`** 号新建配置。
2. **Name（名称）** 填上好记的机场名，**Type（类型）** 必须选 **`Remote`（远程配置）**。
3. 在 **URL** 栏粘贴你刚从服务商后台复制的 sing-box 专属订阅链接。
4. 往下把 **Auto Update（自动更新）** 开关打开，更新间隔设为 `1440` 分钟（每天同步一次最新节点与规则集），点击右上角 **Create（创建）**。
5. 回到首页 **Dashboard（仪表盘）**，确认新配置处于选中状态，拨开顶部的 **Enable（启用）** 开关，首次运行按系统提示允许添加 VPN 配置即可通网。

### 2. 如果手头小机场还没适配 sing-box 订阅怎么办？
千万不要为了图省事，去百度搜一个来路不明的“在线订阅转换网站”，把你花真金白银买的机场订阅链接直接贴进去转换成 sing-box JSON！任何陌生第三方转换站都会完整记录你的订阅 URL，分分钟把你的流量盗刷一空。

安全替代方案只有两种：要么在自己电脑上用开源本地客户端（如桌面端 [v2rayN](/clients/v2rayn) 本地加载通用订阅并由内置 sing-box 内核接管运行）；要么在自己的私有 VPS 上部署开源可审计的转换工具，或者直接换一家已经原生下发最新版 sing-box JSON 订阅的一线服务商。

---

## 三、硬核避坑核心：sing-box 1.11 / 1.12 破坏性升级与配置迁移指南

如果你是自己手搓配置、或者用着半年前保存的老模板，升级了新版 SFI / SFA / SFM 或 Linux 内核后，极有可能在启动时被满屏红字拦在门外，比如 `geoip/geosite database is removed`、`outbound type block is deprecated` 或 `sniff in inbound is deprecated`。

这正是 sing-box 最出名的特点：**为了彻底消除历史包袱、把内存和延迟压到极致，作者在 1.11 和 1.12 版本里大刀阔斧地重构了路由与 DNS 语法**。只要搞懂下面三大核心变化，十分钟就能把老配置平滑迁到全新现代范式。

### 变化 1：彻底砍掉笨重的 `geoip.db` 与 `geosite.db`，全面转向 `.srs` 规则集
以前的老配置动不动要下载几十兆的 `geoip.db` 和 `geosite.db` 完整数据库，客户端启动时一口气全塞进内存，iPhone 差点直接爆掉 50MB 红线。新版 sing-box 彻底移除了老式 `geoip` 和 `geosite` 路由字段，改用轻量、按需加载、编译成二进制的 **`rule_set`（`.srs` 后缀）**。

迁移对照非常直白：
- **旧版废弃写法**：在 `route.rules` 里直接写 `"geosite": ["cn"]` 或 `"geoip": ["cn"]`。
- **1.11+ 现代写法**：先在 `route.rule_set` 数组里声明你要用到的远程二进制规则集（比如国内域名 `geosite-cn.srs`、国内 IP `geoip-cn.srs`），然后直接在 `route.rules` 里用 `"rule_set": ["geosite-cn", "geoip-cn"]` 引用。客户端会自动把这几个只有几十 KB 到几百 KB 的 `.srs` 文件缓存到本地并定期静默更新，启动快如闪电，内存占用暴降。

### 变化 2：废弃独立的 `block` 与 `dns` 出站，改用路由动作 `action`
老版配置里，为了拦截广告和劫持 DNS 请求，必须在 `outbounds` 数组里硬塞两个假出站：`{"type": "block", "tag": "block"}` 和 `{"type": "dns", "tag": "dns-out"}`，写起来既啰嗦又不直观。

从 sing-box 1.11 起，这些假出站被彻底清理，全部统一成路由规则里的 **`action`（动作）**：
- 劫持 DNS 流量：直接写 `{"protocol": "dns", "action": "hijack-dns"}`；
- 屏蔽广告或拒绝连接：直接写 `{"rule_set": "geosite-category-ads-all", "action": "reject"}`；
- 常规转发则保持 `"action": "route"`（默认动作，指定 `"outbound": "proxy"` 或 `"direct"` 即可）。

### 变化 3：域名嗅探（Sniff）从 `inbounds` 迁移进 `route.rules`
老版本里开启域名嗅探，需要在每个 `inbound`（比如 `tun` 或 `mixed`）里面分别写 `"sniff": true`。新版把嗅探统一收归到路由层处理：直接在 `route.rules` 的最顶上放一条 `{"action": "sniff"}`，就能对所有入站流量自动执行 TLS/HTTP/QUIC 域名嗅探，既避免重复配置，又能按条件精准控制哪些端口需要嗅探。

### 一份符合 1.11 / 1.12+ 现代规范的精简 JSON 配置骨架
下面这份极简骨架完整展示了现代 `rule_set`、`route action` 与 `tun` 的标准写法（注意 JSON 语法极其严格，**绝对不能在最后一个元素后面多留逗号，也不允许写注释**）：

```json
{
  "log": {
    "level": "info",
    "timestamp": true
  },
  "dns": {
    "servers": [
      { "tag": "dns_remote", "address": "https://1.1.1.1/dns-query", "detour": "proxy" },
      { "tag": "dns_direct", "address": "223.5.5.5", "detour": "direct" }
    ],
    "rules": [
      { "outbound": "any", "server": "dns_direct" },
      { "rule_set": "geosite-cn", "server": "dns_direct" }
    ],
    "final": "dns_remote"
  },
  "inbounds": [
    {
      "type": "tun",
      "tag": "tun-in",
      "address": ["172.19.0.1/30"],
      "auto_route": true,
      "strict_route": true,
      "stack": "mixed"
    }
  ],
  "outbounds": [
    { "type": "selector", "tag": "proxy", "outbounds": ["auto", "direct"] },
    { "type": "urltest", "tag": "auto", "outbounds": ["your-node-tag"] },
    { "type": "direct", "tag": "direct" }
  ],
  "route": {
    "auto_detect_interface": true,
    "final": "proxy",
    "rules": [
      { "action": "sniff" },
      { "protocol": "dns", "action": "hijack-dns" },
      { "ip_is_private": true, "outbound": "direct" },
      { "rule_set": ["geosite-cn", "geoip-cn"], "outbound": "direct" }
    ],
    "rule_set": [
      {
        "tag": "geosite-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-cn.srs",
        "download_detour": "proxy"
      },
      {
        "tag": "geoip-cn",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geoip/rule-set/geoip-cn.srs",
        "download_detour": "proxy"
      }
    ]
  }
}
```

每次手改完 JSON 配置，千万别直接盲重启服务，在命令行跑一遍官方体检命令 `sing-box check -c /etc/sing-box/config.json`，它会精准报出第几行少了引号、多了逗号或用了哪个已废弃字段，改到零警告再上线，稳得滴水不漏。

---

## 四、Linux systemd 生产级部署与 Web 可视化面板联动

对于 Ubuntu、Debian、Arch 桌面用户以及跑着旁路由的 Linux 玩家来说，把 sing-box 交给 `systemd` 守护运行是最干净优雅的方案。

### 1. 安装、校验并托管给 systemd
从官方软件源或 GitHub Releases 装好 `sing-box` 二进制文件后，把你的现代 JSON 配置文件放到 `/etc/sing-box/config.json`，按下面三步跑通：
```bash
# 1. 先做配置文件语法与字段严格体检
sudo sing-box check -c /etc/sing-box/config.json

# 2. 开启开机自启并立即拉起后台服务
sudo systemctl enable --now sing-box

# 3. 实时查看启动日志，确认无报错且规则集下载成功
sudo journalctl -u sing-box -f
```
如果你用的是纯 Linux 桌面且更习惯传统 Mihomo 生态，也可以对照 [Linux Mihomo 部署指南](/clients/linux/mihomo) 和 [Ubuntu 桌面端教程](/clients/linux/ubuntu-guide) 做一下对比再选型。

### 2. 挂载 Clash API，直接在浏览器里点鼠标切节点、测延迟
sing-box 在 Linux 上默认没有图形界面，但别傻傻每次换节点都去改 JSON 文件！它原生兼容 **Clash External Controller API**。你只需在配置文件的 `experimental.clash_api` 里加上 `"external_controller": "127.0.0.1:9090"`，并指定一套开源前端面板（如 **Zashboard** 或 **Metacubexd**），打开浏览器访问 `http://127.0.0.1:9090/ui`，就能像用桌面软件一样，点鼠标批量测延迟、切换香港/日本/美国策略组、实时看连接日志和流量曲线，爽感丝毫不输图形客户端。

---

## 五、SFI / SFA / SFM 移动端与 Mac 实战调优细节

把订阅导进官方图形客户端只是第一步，下面四条平台专属调优能让你的日常体验瞬间拉满：

1. **iPhone（SFI）享受极低内存红利**：因为 sing-box 全面拥抱 `.srs` 二进制规则集，SFI 在 iPhone 后台运行时的内存占用经常压在 15MB—25MB 左右，离 iOS 的 50MB 强杀红线还有一半以上的富余空间，比挂载庞大规则集的老式客户端稳得多。首次使用如果发现 Safari 加载转圈，记得去 iPhone 设置里关掉 iCloud 专用代理（Private Relay）。
2. **Android（SFA）做好分应用绕过与防杀后台**：在安卓端 SFA 里，点进编辑配置或全局设置里的 **Per-App Proxy（分应用代理）**，把微信、支付宝、手机银行和国内手游放进排除绕过列表，让它们直连不碰 VPN 通道；同时务必去国产手机的电池设置里把 SFA 设为“无限制”、开启允许后台自启动并在多任务卡片上锁，彻底根治锁屏断流（各国产手机品牌具体路径可参考 [v2rayNG 安卓保活章节](/clients/v2rayng)）。
3. **macOS（SFM）解决终端代理与内网直连**：SFM 开启 TUN 后会自动接管 Mac 上的终端命令行、Git、Homebrew 和桌面 App；如果连公司内网或局域网 NAS 打不开，核对配置里的 `ip_is_private: true` 已经指向 `direct`，且不要让公司内网域名落进远端 DNS 解析。
4. **切记看清节点倍率与落地 IP**：在 Dashboard 的 **Groups（分组）** 里切节点时，同样要盯着节点名字后的倍率标注（如 `1x`、`2x`，避免误挂高倍率节点白扣流量，详见 [流量倍率详解](/guides/traffic-multiplier)），重度使用 AI 工具或流媒体解锁时优先挑原生 IP 地区节点（参考 [原生 IP 与住宅 IP 区别](/routes/ip-types)）。

---

## 六、DNS 防泄露、FakeIP 调优与新一代协议（Reality / Hysteria2 / TUIC）实战细节

把配置文件迁移到 1.11 / 1.12 现代语法并跑通之后，想让 sing-box 真正发挥出碾压传统旧内核的实力，下面这三块底层调优才是老手和普通玩家拉开差距的分水岭。

### 1. 吃透 sing-box 的 DNS 分流与防死锁铁律
不少玩家手搓 sing-box 配置时，最常遇到的灵异故障就是“节点本身明明活着，但一启动 sing-box 全网断连，日志里疯狂刷 DNS 解析超时”。这九成是因为踩了 **节点域名解析死锁** 的坑：你的机场节点地址是一个域名（比如 `hk01.example.com`），如果 DNS 规则没给节点自身的连接留出直连解析通道，sing-box 就会试图通过还没连上的代理去解析机场节点的域名，直接陷入鸡生蛋、蛋生鸡的无限死锁。

一份健康且零泄露的 sing-box DNS 架构必须同时守住三条底线：
- **给节点自身解析留出直连兜底**：在 `dns.rules` 最靠前的位置明确指定节点连接本身的域名走国内直连 DNS（例如 `223.5.5.5` 或 `119.29.29.29`），确保哪怕代理还没建立，内核也能瞬间拿到机场入口服务器的真实 IP。
- **国内域名直连解析保 CDN 速度，海外域名远端加密解析防泄露**：把匹配 `geosite-cn` 的域名交给阿里或腾讯公共 DNS，确保你打开淘宝、B 站、微信和网盘时，拿到的是离你所在省市最近的本地高速机房；其余未命中的海外域名全部交由走 `proxy` 出站的加密 DoH（如 `https://1.1.1.1/dns-query` 或 `https://8.8.8.8/dns-query`）解析，本地运营商连你查了什么海外域名都看不到。配完强烈建议跑一遍 [IP 与 DNS 泄露检测](/knowledge/ip-check) 做体检。
- **巧用 `strategy: "ipv4_only"` 治好双栈断流**：如今国内家庭宽带和手机 5G 普遍分配了 IPv6 地址，但很多机场落地机或部分海外网站对 IPv6 路由优化极差，甚至压根没配通 IPv6 转发。如果发现开着 sing-box 打开某些网页要卡顿五六秒才突然刷出来，往往是浏览器先傻等 IPv6 超时再回退到 IPv4。在 DNS 配置里明确设为 `ipv4_only`，首屏响应速度经常能肉眼可见地快上一大截。

### 2. 新一代协议调优：Hysteria2 带宽避坑与游戏 NAT 打洞
sing-box 对新一代协议的原生支持极其彻底，但在实战配置里有两个参数新手非常容易填错：
- **Hysteria2 的 `up_mbps` 与 `down_mbps` 千万别瞎填 1000**：[Hysteria2](/protocols/hysteria2) 基于 QUIC 协议，依靠极其激进的 Brutal 拥塞控制算法在晚高峰丢包环境下强行抢带宽。如果你家宽带实际上传只有 30Mbps、下载只有 200Mbps，却在配置里胡乱填个 `up_mbps: 500`、`down_mbps: 1000`，内核会按你吹的牛皮疯狂发包，结果瞬间把家用路由器的弱鸡队列打爆，甚至触发运营商针对 UDP 突发流量的限速 QoS，速度反而断崖暴跌。老老实实按你本地宽带真实测速的 80%—90% 填写，或者直接留空交由服务商下发与自适应 BBR，跑起来反而又稳又快。
- **联机游戏玩家的秘密参数 `endpoint_independent_nat`**：在 `tun` 入站配置里，除了推荐把协议栈 `stack` 设为兼顾速度与稳定的 `mixed` 之外，如果你用 sing-box 配合 [TUIC](/protocols/tuic) 或支持全锥形转发的专线节点打主机/PC 联机游戏，可以在 TUN 或相关路由设置里留意 `endpoint_independent_nat: true`，配合 UDP 完整转发能让游戏 NAT 类型保持在更友好的状态，大幅减少联机大厅掉线和语音卡顿。

### 3. 开发与排错三板斧：`check`、`format` 与二进制规则集编译
和纯图形客户端不一样，sing-box 配套的命令行工具链极其好用，哪怕你是通过 SFI / SFM 导配置，电脑上留一个 `sing-box` 二进制用来做配置体检也能省下大量排错时间：
- **语法与废弃字段体检**：每次改完 JSON 配置，先跑 `sing-box check -c config.json`。它不仅会精确指出第几行漏了花括号或多了尾逗号，还会直接列出哪些字段已经被 1.11 / 1.12 标记为弃用，避免把坏配置导进手机导致闪断。
- **一键美化混乱的 JSON**：网上复制下来的配置挤成一团没法读？跑一行 `sing-box format -w -c config.json`，瞬间把整份文件自动排成标准缩进格式。
- **把个人自定义规则编译成极速 `.srs` 文件**：如果你维护了一份包含几百条公司内网域名、AI 域名或自定义屏蔽列表的纯文本规则源（`.json` 源码格式），可以用 `sing-box rule-set compile my-rules.json` 把它直接编译成体积缩小十倍的二进制 `my-rules.srs`，挂进手机 SFI 或软路由里几乎不占任何内存，匹配耗时压缩到微秒级。

### 4. 读懂实时日志，三十秒定性四类高频故障
不管是打开 SFI / SFA / SFM 的 **Logs** 页面，还是在 Linux 终端敲 `journalctl -u sing-box -f`，遇到网页打不开时别盲目重启，盯着日志里最新刷出来的几行报错就能直接拍板：
- 看到 **`invalid character` 或 `unknown field`**：100% 是配置语法问题（导错了 Clash YAML、JSON 多了逗号、或旧模板没按 1.11/1.12 迁移），不要怪机场线路。
- 看到 **`download rule-set` 报 `timeout` 或 `EOF`**：首次启动拉取 GitHub 上的 `.srs` 规则集被本地墙挡住了，把 `rule_set` 的 `download_detour` 改成走代理出站，或者切手机热点先缓存一次即可。
- 看到 **`outbound/xxx: dial tcp ... i/o timeout`**：规则和本地软件完全没毛病，单纯是当前选的那条代理节点线路波动或者入口 IP 被阻断，在 Groups 里切一条同地区其他节点立刻恢复。
- 看到 **`tls: bad certificate` 或 `rejected`**：优先检查本机系统时间是不是偏差超过 1 分钟，以及机场套餐流量是不是已经用光。

---

## 七、家庭软路由透明代理与 Windows 调度 sing-box 实战路线

很多玩家认识 sing-box，是从 iPhone 免费的 SFI 开始的，但真正把它用到出神入化的场景，往往延伸到了客厅的 **Linux / OpenWrt 旁路由** 和办公桌上的 **Windows 主力电脑**。这两类环境的部署思路完全不同，把坑提前踩明白能省下整整一个周末的折腾时间。

### 1. 家庭 Linux / OpenWrt 旁路由：TUN 模式 vs TProxy 怎么选？
在树莓派、N100 迷你主机或者 OpenWrt 软路由上跑 sing-box 给全屋手机、电脑、电视、游戏机提供无感分流，主流就两条技术路线：
- **TUN 虚拟网卡透明代理（绝大多数家庭和新手的最优解）**：开启 `tun` 入站并设好 `auto_route: true` 与 `auto_detect_interface: true`，sing-box 会自动帮你接管系统路由表，完全不需要你自己去手敲晦涩难懂、错一个字符就断全屋网的 `iptables` 或 `nftables` 防火墙规则。搭配 `stack: "mixed"`，在 N100 或主流 ARM 软路由上跑满 500Mbps—1000Mbps 家庭宽带绰绰有余，维护起来干净利落。
- **TProxy 透明代理（硬核折腾党的极限吞吐路线）**：省去了虚拟网卡封包解包的那一层拷贝开销，在千兆以上极限跑分时 CPU 占用能再低一点，而且支持非常细腻的端口/网段策略路由；但代价是你必须自己维护一套严谨的 `nftables` / `ip rule` 规则集，一旦软路由重启顺序不对或者固件升级改了防火墙后端，全屋断网排查起来非常头疼。除非你是老牌 Linux 网络工程师，否则家庭旁路由安心用 TUN 混合栈就是最稳的选择。

### 2. Windows 桌面端怎么优雅地用上 sing-box？
sing-box 官方团队把图形界面的精力全部倾注在了 Apple 生态（SFI / SFM）和 Android（SFA）上，并没有维护一个面向小白的 Windows 独立安装包。很多 Windows 新手去 GitHub 下回来一个黑框框 `sing-box.exe`，双击一闪而过直接懵掉。

Windows 用户想享受 sing-box 的全现代协议（Hysteria2、TUIC、WireGuard）和超稳 TUN 虚拟网卡，最省心高效的办法根本不是自己写 Windows 计划任务和手敲 JSON，而是直接装桌面老牌神器 [v2rayN](/clients/v2rayn)！v2rayN 已经把 `sing-box.exe` 深度集成进了后台引擎池——你只需要像平时一样在图形界面里粘贴通用订阅链接、按 `Ctrl + R` 测真连接延迟，当你点选 Hysteria2 / TUIC 节点或者打开底部的 **开启 Tun** 开关时，v2rayN 会自动在后台帮你生成符合最新版语法规范的临时 JSON 并拉起 `sing-box` 内核运行，既不用自己跟 1.11 / 1.12 破坏性升级斗智斗勇，又能把 sing-box 的性能红利吃干抹净。

---

## 八、实测适配 sing-box 生态的六家高口碑订阅品牌

用 sing-box 最怕两件事：一是机场死抱着老旧协议不更新，浪费了 sing-box 原生 Hysteria2 / TUIC / VLESS Reality 的极速引擎；二是机场不维护新版 sing-box 规则模板，导致升级 SFI / SFA 后直接报错。下面六家是我们实测线路扎实、对现代协议支持好、综合排名稳居前六的真实核实品牌（完整横向测评档案见 [全站品牌档案库](/brands/) 与 [2026—2027 梯子综合排行榜](/ranking/)）：

### 第 1 名：光年梯 —— 全平台稳健度、晚高峰速度与客服处理综合第一
不管是 iPhone 免费装 SFI、Mac 跑 SFM 还是 Linux 旁路由挂 sing-box，最核心的诉求永远是晚高峰不炸线、低延迟稳如直线、遇到订阅格式或新版本兼容问题找客服秒回复。[**光年梯**](https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu)（优惠码 `GNT80`）在这几项硬指标上综合排第一，节点维护勤快且协议规范。常规月付折前为 18 元/120G、34 元/220G、68 元/450G 及至尊版 130 元/月；对于打算用免费 SFI / SFA 长期轻中度上网的省钱玩家，它家主推的 **89 元/年（每月 50G）限时年付小包**和 **89 元 200G 不限时（用完为止）** 简直是绝配，软件零花销加超高性价比年付，全年上网成本压到极致。

### 第 2 名：极连云 —— 高速扎实、全档位通吃的硬核生产力主力
[**极连云**](https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW)（优惠码 `JLY888`）同样以高速稳定、线路扎实和客服响应极快赢得极高评价。在 sing-box 的低开销引擎加持下，晚高峰跑 4K 视频、拉取大型开源仓库或者全屋 Linux 软路由分流都能把宽带跑得很透。套餐梯度非常全：首推 **96 元/年（每月 60G）限时年付**，个人主力闭眼入；月付从 18 元/100G、32 元/200G、60 元/500G 一路覆盖到 122 元/1T，重度开发者和家庭透明代理毫无压力；需要长期大流量池的还可以直接看 **399 元/600G 不限时**。

### 第 3 名：快狸 —— 15 元低门槛起步，多梯度月付随心试
刚在 iPhone 上免费下好 SFI 或在 Linux 上跑通 systemd，想先花十几块钱低成本验证一下现代规则集和 Hysteria2 速度，[**快狸**](https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY)（优惠码 `kl888`）的入场门槛非常轻快。起步只要 **15 元/50G**，往上依次是小狸 22 元/100G、灵狸 35 元/250G、夜狸 95 元/500G 以及天狸 180 元/1T，方便按每月的真实用量精准卡预算。

### 第 4 名：速界 —— 中段大流量慷慨，跨平台备用优选
[**速界**](https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w)（优惠码 `sujie888`）同样以 **15 元/50G** 作为尝鲜起点，中段的极速版 25 元/130G 和超速版 50 元/260G 流量非常大方，高阶还有光速版 99 元/550G 和跃迁版 200 元/1T。放进 SFI / SFA 的 Profiles 列表里作为第二条远程备份订阅，遇到突发网络抖动点一下就能切线，实用性极高。

### 第 5 名：边缘节点 —— 聚焦 25 元/100G 极简实用档
不喜欢研究五花八门的流量阶梯、只想配一个干脆踏实的百 G 月付塞进 sing-box 默默干活，可以直接留意 [**边缘节点**](https://wep.edgenovaaff.com/#/?code=4wmwcLDL)（优惠码 `xk808`），主打 **基础套餐 25 元/100G**，简单直接，适合极简主义技术玩家。

### 第 6 名：可信云 —— 60G 起步直达 1.2T，软路由与大流量下载利器
如果你在 Linux 旁路由或主力工作站上部署 sing-box，全屋多台设备加起来每月流量动辄大几百 GB，[**可信云**](https://everett7623.kosingaff.com//#/?code=4PQnpXx6)（优惠码 `kxy80`）提供了跨度极大的流量池：从 **15 元/60G** 起步，往上涵盖基础版 25 元/150G、标准版 50 元/300G、专业版 100 元/600G，顶配直达 **旗舰版 200 元/1.2T**，搭配 sing-box 极低 CPU 占用的混合栈转发，大流量任务游刃有余。

---

## 九、sing-box 高频报错与急救排错表

折腾 JSON 和新版本迭代时碰到启动失败或断网，别瞎删配置，先看报错关键词对照下表秒修：

| 报错关键词或异常表现 | 背后病根 | 一招搞定 |
| :--- | :--- | :--- |
| `invalid character` / `JSON parse error` | 直接粘贴了 Clash YAML 订阅，或手改 JSON 时多了尾逗号/注释 | 改用 sing-box 专属 JSON 订阅；手改文件用 `sing-box check -c config.json` 精准定位语法错行 |
| `geoip/geosite is removed` 或 `legacy outbound block/dns` | 客户端升级到了 1.11 / 1.12+，但配置文件还在用旧版废弃语法 | 刷新获取服务商新版模板，或按本文第三节迁移为 `.srs` 规则集与 `action: reject / hijack-dns` |
| 首次启动卡在 `download rule-set timeout` | `.srs` 远程规则集托管在 GitHub，初次拉取时 `download_detour` 走了直连被墙 | 把 `rule_set` 里的 `download_detour` 指向代理出站（如 `proxy`），或改用国内可直连的镜像源 |
| 导入远程订阅提示网络超时或无法解析 | 机场订阅域名被本地宽带污染，或套餐已过期 | 切手机 5G 热点拉取一次，或去机场官网换备用订阅链接 → [订阅失效排查](/knowledge/subscription-expired) |
| 所有节点连接超时，日志报 TLS handshake 失败 | 设备系统时间误差超 1 分钟，或防火墙拦了本地入站 | 立刻校准系统自动时间同步；排查本地端口冲突 → [节点连接失败排查](/knowledge/connection-failed) |
| 安卓 SFA 锁屏几分钟后断网、顶部钥匙消失 | 国产安卓系统激进省电策略强杀了后台 VpnService 进程 | 给 SFA 开电池无限制 + 允许后台自启 + 多任务卡片加锁 |

### 跨平台版本升级、多端同步与 AI 固定出口实战习惯
sing-box 迭代速度极快，想在 iPhone、Mac、安卓和 Linux 之间长年稳跑不翻车，养成下面三条老手习惯至关重要：

- **大版本升级前先备份、再看 Release Notes**：不像某些几年不动配置语法的老软件，sing-box 每次跨小版本（如 1.10 → 1.11 → 1.12）都可能清理已标记废弃的旧字段。如果你是手维护 JSON 配置的 Linux 或软路由玩家，升级二进制前务必先 `cp /etc/sing-box/config.json /etc/sing-box/config.json.bak` 留好退路，升级完先跑一遍 `sing-box check` 确认零红字再重启 `systemd` 服务；手机端用机场远程订阅的用户，则在更新 SFI / SFA 客户端后立刻手动刷新一次远程订阅，拉取服务商适配好的新版模板。
- **用私有 Git 仓库或 iCloud 打通全平台模板同步**：在苹果全家桶（iPhone SFI + iPad + Mac SFM）之间，可以直接借助 iCloud 同步本地修改好的配置；如果你同时横跨 Linux 服务器、Mac 和安卓机，把脱敏后的规则骨架和自定义 `.srs` 编译源文件放进自己的私有 GitHub/Gitee 仓库，任何一台新设备拉下来填上订阅节点就能三分钟复刻一模一样的分流环境。
- **把 `selector` 与 `urltest` 分层搭配，兼顾 AI 稳定与日常自动优选**：千万别把整套配置的所有海外流量都塞进同一个 `urltest` 自动测速出站里，否则晚高峰延迟轻微波动就会导致出口 IP 在香港、新加坡、日本之间反复横跳，ChatGPT 和 Claude 分分钟弹风控验证。优雅的写法是在 `outbounds` 里设一个专门给 AI 和银行使用的 `selector` 手动固定分组，死锁一条纯净的美国或日本落地节点；而日常刷网页和 YouTube 的兜底出站则交给 `urltest` 自动挑最快线路，稳健与速度两全其美。

### 生产级运维与安全红线：版本锁定、UDP 限速应对与定期体检
不管你是在 iPhone 上用免费 SFI，还是在客厅软路由和 Ubuntu 服务器上长年跑 `systemd` 守护进程，把下面四条运维红线记牢，就能彻底告别“半夜突然断网找不到原因”的狼狈：
- **生产环境锁定正式稳定版，远离测试版 `beta` / `alpha`**：sing-box 的测试分支经常包含尚未定型的新配置语法或实验性路由改动。家里给全家供网的旁路由、日常干活的主力手机和 Mac，一律只装带正式版本号的稳定发布包（Stable Release），别为了尝鲜把全家人的网络稳定性搭进去；每次跨大版本升级前，先在本地用 `sing-box check` 跑完配置校验再切换。
- **碰到晚高峰 UDP 限速（QoS）时，秒切 TCP 协议栈保底**：Hysteria2 和 TUIC 这类基于 UDP 的高速协议在多数宽带下跑得飞快，但国内个别地区宽带运营商在晚高峰八点到十一点会对高吞吐 UDP 流量实施激进限速甚至随机丢包。如果你在 sing-box 里发现某条 Hysteria2 节点白天满速、晚上却疯狂卡顿，不用怀疑人生，直接在同一家机场的节点列表里切到基于 TCP 的 **VLESS Reality** 或 **Trojan** 专线节点，往往瞬间恢复丝滑流畅——这就是把多协议统一收编进 sing-box 的最大红利。
- **审计远程 `.srs` 规则集来源，严防配置投毒与订阅泄露**：在 `route.rule_set` 里挂载远程二进制规则集时，只认准 `SagerNet/sing-geosite`、`SagerNet/sing-geoip` 等官方或高星透明开源仓库，不要把陌生博客里不知底细的第三方二进制链接直接挂进生产配置；同时坚决守住底线，绝不把付费机场订阅链接粘贴到任何陌生在线转换网站上做格式转换。
- **建立月度极简体检习惯**：每个月花两分钟做三件小事——看一眼 SFI / SFA 远程订阅的自动更新时间戳是否正常刷新、跑一遍 [IP 与 DNS 泄露检测](/knowledge/ip-check) 确认国内 CDN 没绕路且海外解析无泄露、核对一下 Linux 软路由磁盘空间别被长期开启的 `debug` 级别日志写满（日常生产环境日志级别务必设回 `warn` 或 `error`）。做好这几步，sing-box 就能在你的全平台设备里静默稳跑一整年。
- **iOS 免费 SFI 用户的换机与外区更新实操提醒**：在 iPhone 上免费用到官方 SFI 确实爽，但别忘了它和所有外区软件一样，后续在 App Store 收到大版本升级推送时，同样需要切回当初下载它时的那个外区 Apple ID 验证密码。建议自己注册专属美区账号下载 SFI，哪怕一分钱不充、不买礼品卡也能直接免费领走并长年接收更新，既零成本又彻底免疫共享账号失效和远程锁机风险。
- **在混合生态里优雅切换：sing-box 不是孤岛，而是你的全能底座**：现实中很少有玩家一辈子只守着单一工具。你可以放心地在 iPhone 上装免费的 SFI 享受极致低内存和全协议、在客厅 Linux 软路由上跑 `sing-box` 透明代理接管全屋电视与游戏机、在 Windows 电脑上通过 [v2rayN](/clients/v2rayn) 调度内置 sing-box 内核跑 TUN，而在习惯图形化 YAML 策略组的同事或家人电脑上装 [Clash Verge Rev](/clients/clash-verge-rev)。只要背后的主力机场线路扎实、同时提供干净规范的 Mihomo 与 sing-box 订阅，你就能把每台设备都配成各自平台上的最优形态。
- **看懂官方迁移文档，告别“升级恐惧症”**：很多新手一听说 sing-box 1.11 和 1.12 改了语法就吓得不敢点更新。其实只要记住两条最核心的演进脉络——**所有旧式 `geoip`/`geosite` 统统换成 `rule_set` 二进制 `.srs`，所有旧式 `block`/`dns` 假出站统统换成 `route.rules` 里的 `action` 动作**——以后哪怕官方继续推出 1.13 甚至更高版本，你用 `sing-box check` 扫一眼提示就能在两分钟内完成平滑迁移，始终站在开源代理技术栈的最前沿。
- **在手机与电脑上善用 `clash_api` 缓存记忆，重启不丢上次选中的节点**：很多自己手搓 Linux 或软路由 sing-box 配置的玩家吐槽，每次重启完路由器，策略组里选好的日本解锁节点又自动跳回默认第一条香港节点了。解决方法只需一行参数：在配置文件的 `experimental.cache_file` 里开启 `"enabled": true` 并指定一个可写路径（如 `cache.db`）。开启本地缓存文件后，sing-box 不仅会把你上次手动挑好的策略组节点牢牢记住，还会把下载过的远程 `.srs` 二进制规则集持久化存进磁盘里，下次重启秒级加载、断网环境下照样能靠本地缓存正常拉起分流引擎。
- **给多台设备共用同一份机场订阅时，注意遵守同时在线设备数与公平使用原则**：sing-box 装机门槛低、官方客户端跨平台又免费，很多玩家忍不住一口气在 iPhone、iPad、Mac、安卓备用机和客厅软路由上同时挂满同一条账号。动手前顺手确认一下所购套餐对同时在线设备数或并发连接数的说明（可延伸参考 [多设备共享与连接数限制说明](/guides/device-limit)）。客厅已经开了 sing-box 透明代理旁路由时，连在家里 Wi-Fi 下的手机和电视直接关掉本地客户端蹭软路由即可，既不重复占用设备并发名额，也避免手机和路由器两层代理套娃拖慢网速。
- **做好离线应急预案，遇到极端网络波动从容不迫**：对于把 sing-box 当成主力工作底座的开发者和重度用户，建议平时在本地电脑和手机“文件”目录里各存一份最近一次通过 `sing-box check` 校验的完整 JSON 备份，同时在客户端里额外保留一家不限时流量包作为第二条备用远程配置。哪怕某天深夜主力机场临时维护、或者 GitHub 远程 `.srs` 规则集暂时抽风拉取超时，切一下备用配置就能瞬间恢复海外文档检索、代码拉取和工作沟通，把断网焦虑彻底扼杀在摇篮里。
- **合理利用 Clash API 与移动端 Dashboard，把排错时间压到十秒内**：无论是 iPhone 的 SFI、安卓的 SFA、Mac 的 SFM，还是 Linux 上配合 Zashboard 面板跑的守护进程，碰到网页加载慢时别再盲目重启设备。第一时间点开实时连接（Connections）界面看清当前域名命中的究竟是直连规则还是哪个代理出站，如果是国内网站误走了代理就在规则里补直连，如果是单条节点超时就直接换组内延迟最低的绿色线路，养成用数据说话的排错习惯，你用 sing-box 的顺滑度会远超九成盲调玩家。

---

## 十、常见问题（FAQ）

### sing-box 和 Mihomo（原 Clash.Meta）相比，普通玩家该怎么选？
如果你看重 iOS 上能用官方免费的原生客户端 SFI、追求极低内存占用和跨全平台的统一内核，选 sing-box；如果你手里的机场以 Clash YAML 为绝对主力、希望老配置多年不改都能直接跑，选 Mihomo 生态的 Clash Verge Rev 或 Stash 更省心。

### 能不能直接把机场的 Clash YAML 订阅粘进 sing-box 官方客户端？
不能。sing-box 只认严格的 JSON 格式和二进制 rule-set（.srs）规则集，直接导入 YAML 会立刻报语法错误。你需要从服务商后台复制专属的 sing-box 订阅链接，或者在桌面端借助 v2rayN 等工具自动转换。

### 为什么升级了新版 sing-box 客户端，原来好好的配置文件突然启动报错？
sing-box 的版本演进非常果断，在 1.11 和 1.12 等版本中陆续移除了老式 GeoIP/GeoSite 数据库写法以及独立的 block、dns 出站，全面转向 rule-set 规则集与 route action 语法。升级客户端后同步更新服务商的新版模板就能解决。

---

## 十一、站内延伸阅读

- **内核对比与桌面联动**：[Mihomo vs sing-box 深度对比](/comparison/mihomo-vs-singbox) · [v2rayN 桌面双内核教程](/clients/v2rayn) · [Linux Mihomo 部署指南](/clients/linux/mihomo)
- **新一代协议与防泄露**：[Hysteria2 协议原理](/protocols/hysteria2) · [TUIC 协议解析](/protocols/tuic) · [VLESS vs VMess 对比](/protocols/vless-vs-vmess) · [IP 与 DNS 泄露检测](/knowledge/ip-check)
- **选品参考**：[全站品牌档案库](/brands/) · [2026—2027 梯子综合排行榜](/ranking/)

## 资料来源与更新时间

- **参考来源**：SagerNet/sing-box 官方文档与 1.11/1.12 迁移说明（Migration Guide）、sing-geosite/sing-geoip 规则集规范、tizir.blog iOS(SFI) / Android(SFA) / macOS(SFM) / Linux 实测记录。
- **最后更新时间**：`2026-12-20`。
