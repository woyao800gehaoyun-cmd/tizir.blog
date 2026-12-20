---
title: "Clash Verge Rev Mac 使用教程：M1–M4 安装、已损坏放行与终端代理"
description: "macOS（Apple Silicon M1–M4 与 Intel）安装配置 Clash Verge Rev 全流程排雷：解决应用已损坏弹窗、ClashX 停更无损迁移、订阅导入、全局覆写、TUN 服务模式、zsh 终端代理与 Git 443 接管。"
datePublished: "2026-12-20"
dateUpdated: "2026-12-20"
category: "macOS 客户端"
faq:
  - q: "Mac 上双击 Clash Verge Rev 提示“已损坏，无法打开，你应该将它移到废纸篓”怎么彻底解决？"
    a: "这不是安装包损坏，而是 macOS Gatekeeper 对未缴纳苹果商业签名的开源应用打了隔离标签。把应用拖入 Applications 文件夹后，在终端执行 sudo xattr -r -d com.apple.quarantine \"/Applications/Clash Verge.app\" 并输入开机密码即可正常启动。"
  - q: "为什么 Mac 开了 Clash Verge Rev 系统代理，终端里的 brew、git 和 curl 还是连不上？"
    a: "macOS 终端默认不继承系统图形界面的代理设置。想彻底省心就在 Clash Verge Rev 里安装服务模式并开启 TUN 虚拟网卡；不想开 TUN 则在 ~/.zshrc 里配置 proxyon/proxyoff 快捷别名，把 http_proxy 和 https_proxy 指向本地 7897 混合端口。"
  - q: "从早已停更的 ClashX 迁移到 Clash Verge Rev Mac 版，旧配置怎么清理才不冲突？"
    a: "迁移前务必先在 ClashX 里关闭“设置为系统代理”与“增强模式”，退出软件再卸载，并到“系统设置 → 网络 → 当前 Wi-Fi → 详细信息 → 代理”确认没有残留 127.0.0.1:7890。清理干净后，直接把服务商的 Clash/Mihomo 订阅导入 Clash Verge Rev 即可。"
---

# Clash Verge Rev Mac 使用教程：M1–M4 放行、TUN 与终端代理实战

**一句话结论：** 无论你手里是搭载 Apple Silicon（M1 / M2 / M3 / M4）的新款 MacBook / Mac mini，还是早年的 Intel 芯片 Mac，免费开源的 **Clash Verge Rev** 都是 2026—2027 年彻底接棒已停更 **ClashX、ClashX Pro** 与 **Clash for Windows** 的最佳全能主力。照着这篇实操手册走完“核对芯片下对 DMG 并清退 ClashX 残留 → 拖入应用程序并敲 `xattr` 破除已损坏弹窗 → 导入订阅与全局覆写 → 按需启用 Service Mode TUN 或 `~/.zshrc` 终端代理”四大阶段，浏览器、Homebrew、Git、Docker、AI CLI 与办公内网就能彻底畅通无阻。

---

## 一、装机前置清场：核对芯片架构与旧版 ClashX 无损退场

很多 Mac 用户装 Clash Verge Rev 踩的第一个坑，其实在双击安装之前就已经埋下了——要么下错了芯片架构白白浪费续航，要么电脑里还残留着早已停更的 ClashX 代理设置和后台守护服务，导致新软件一启动就端口冲突或者全机断网。开工前花两分钟把这两件事收拾利索。

### 1. 核对 Mac 芯片架构，认准官方 GitHub Releases 原生包

点击屏幕左上角的 **苹果图标 → 关于本机**，看一眼“芯片”或“处理器”那一行，再去 Clash Verge Rev 官方 GitHub Releases 页面挑选对应后缀的 `.dmg` 安装镜像：

| Mac 处理器型号 | 必须下载的镜像后缀 | 下错版本的直接后果 |
| :--- | :--- | :--- |
| **Apple Silicon（M1 / M2 / M3 / M4 全系）** | `Clash.Verge_x.x.x_aarch64.dmg` | 误装 `x64.dmg` 会强制走 Rosetta 2 转译，常驻发热、待机掉电快 |
| **Intel 芯片（旧款 MacBook / iMac）** | `Clash.Verge_x.x.x_x64.dmg` | 误装 `aarch64.dmg` 会直接弹窗提示架构不支持、拒绝运行 |

下载来源务必死守官方 GitHub Releases，千万不要从百度搜索结果、第三方 Mac 破解软件站或陌生网盘下载号称“免签名已修复版”的二次封装包。开源代理软件掌控着整台电脑的明文域名解析与网络出入口，任何第三方重打包的 DMG 都可能暗藏窃取钥匙串和浏览器会话的恶意代码。

### 2. 从停更的 ClashX / ClashX Pro / CFW Mac 版干净清场

如果你的 Mac 以前装过 **ClashX、ClashX Pro** 或 **Clash for Windows（Mac 版）**，绝对不要直接进应用程序文件夹把旧图标拖进废纸篓了事！按下面四步彻底清场，才能保证新客户端零冲突：

1. **先关开关再退出**：点顶部菜单栏里的旧版 ClashX 图标，手动把 **设置为系统代理（Set as system proxy）** 和 **增强模式（Enhanced Mode）** 全部取消勾选；如果是旧版 CFW Mac 版，进设置里把 System Proxy、TUN Mode 关闭，再点进 Service Mode 卸载旧的提权服务。然后点击 **退出（Quit）** 彻底结束主程序。
2. **检查活动监视器杀掉僵尸内核**：按 `Command + Space` 搜“活动监视器”打开，搜索 `clash`，确认没有任何残留的 `clash` 或 `ClashX` 内核进程在后台偷跑；如果有，选中并强制退出。
3. **核对系统网络偏好设置**：打开 **系统设置 → 网络**，点进当前连接的 **Wi-Fi**（如果你平时插雷雳扩展坞走网线，也要一并检查有线网口），点击 **详细信息 → 代理**，确认网页代理（HTTP）、安全网页代理（HTTPS）和 SOCKS 代理三个开关全部处于关闭状态，没有死留着 `127.0.0.1:7890`。
4. **卸载旧程序与清理旧启动项**：把旧软件本体从 `Applications` 拖进废纸篓清空；如果你以前装过 ClashX Pro 的辅助提权工具，顺手打开访达按 `Command + Shift + G` 检查 `/Library/PrivilegedHelperTools` 和 `/Library/LaunchDaemons` 目录下是否有带 `com.west2online` 或 `clash` 字样的陈年残骸，一并清理干净。

---

## 二、规范安装与破除 macOS“已损坏”双重拦截

清完场之后，正式进入安装与放行环节。这一步几乎所有 Mac 开源软件新手都会被苹果的弹窗吓一跳，其实摸清规律后十秒就能搞定。

### 第 1 步：务必先把应用拖进 `/Applications` 文件夹

双击下载好的 `.dmg` 镜像文件，屏幕会弹出一个经典窗口，左边是 **Clash Verge** 应用图标，右边是 `Applications` 文件夹快捷方式。**用鼠标把 Clash Verge 图标完整拖进右侧的 Applications 文件夹里**，等拷贝进度条走完，右键点击桌面上的 DMG 磁盘图标选择“推出”，把挂载磁盘卸载掉。

这里有个新手极易犯的错误：**千万不要偷懒直接在弹出的 DMG 窗口里双击 Clash Verge 图标运行！** 挂载的 DMG 卷在 macOS 里属于只读临时镜像，直接从里面运行不仅会导致应用路径随机化（App Translocation），还会让后续注册 Service Mode 提权服务、升级内核以及保存开机自启项全部报错失败。

### 第 2 步：终端一行 `xattr` 命令剥离 Gatekeeper 隔离标签

因为官方开源包没有缴纳苹果每年的商业开发者公证费，当你从访达的“应用程序”里首次双击 Clash Verge 时，macOS Sequoia / Sonoma 会直接弹出一句吓人的警告：“**Clash Verge 已损坏，无法打开，你应该将它移到废纸篓**”。

别真的点移到废纸篓！点“取消”关闭弹窗，按下 `Command + Space` 输入 `Terminal`（终端）回车打开黑框，把下面这条命令原封不动复制粘贴进去，敲回车：
```bash
sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"
```
这条命令的含义极其透明且安全：`xattr` 是苹果自带的扩展属性管理工具，`-r` 表示递归应用包内部目录，`-d com.apple.quarantine` 表示只删除浏览器下载时自动贴上去的“网络隔离标签”，引号里精准指向刚装好的这一个应用，绝不影响整台 Mac 的其他任何安全防护。

敲完回车后，终端会提示 `Password:` 让你输入当前 Mac 的开机登录密码。**新手必看提示：在 macOS 终端里输入密码时，屏幕上不会显示任何星号、圆点，光标也一动不动！** 这不是键盘坏了，而是 Unix 终端的防偷窥设计，直接盲打输完你的开机密码然后敲回车即可。如果没有任何红字报错、光标直接换行回到命令提示符，就说明隔离标签已经彻底撕掉了。

### 第 3 步：处理偶尔追击的“无法验证开发者”弹窗

部分新版 macOS 在你清完 `quarantine` 标签后，第一次双击打开 Clash Verge 时可能还会弹出一次较温和的提示“无法打开 Clash Verge，因为 Apple 无法检查其是否包含恶意软件”。遇到这个提示，点“完成”关闭弹窗，打开 **系统设置 → 隐私与安全性**，一直往下滚到“安全性”区域，你会看到一行提示“已阻止使用 Clash Verge，因为来自身份不明的开发者”，直接点击右侧的 **仍要打开（Open Anyway）**，按一下触控 ID 或输入开机密码确认，以后每次启动就再也不会弹任何拦截框了。

顺手提醒一条安全底线：**绝对不要照搬网上某些不负责任的旧帖子去执行 `sudo spctl --master-disable` 强行关闭整机 Gatekeeper，更严禁进恢复模式关闭 SIP（系统完整性保护）**。针对单个应用精准敲一行 `xattr` 既干净又不留全局安全漏洞。

---

## 三、首次启动、订阅导入与全局覆写防覆盖实战

Clash Verge Rev 顺利打开后，界面布局非常清爽，左侧是一排核心功能导航栏。下面按标准顺序完成初始化配置：

### 第 1 步：复制干净的 Clash / Mihomo 订阅链接并导入激活

登录你所用的服务商后台，点击复制 **Clash / Mihomo 订阅链接**。粘进客户端前，建议先在备忘录或地址栏确认开头是干干净净的 `https://`，前后没有多余空格、换行符或中文推广文案。

切回 Clash Verge Rev，点左侧 **订阅（Profiles）**，把链接粘贴到顶部的输入框中，点击右侧 **导入（Import）**。等待两三秒钟，界面下方生成一张带已用流量、总流量和到期时间的卡片。**紧接着务必用鼠标左键单击这张卡片！** 直到卡片边缘高亮选中，Mihomo 内核才算真正把这份订阅加载进内存。

### 第 2 步：配好 24 小时自动更新，躲开死循环陷阱

右键点击刚才高亮激活的卡片，选 **编辑信息（Edit Info）**：
- **名称**：改个一目了然的备注，比如“光年梯-主力年付”或“极连云-大流量”；
- **更新间隔（分钟）**：填入 `1440`（每 24 小时自动同步一次，既能及时跟进服务商更换中转入口，又不会过于频繁请求触发风控）；
- **通过自身代理更新**：**初次导入未连通节点前千万不要勾**；等后面测试节点全部跑顺了，如果你所在的宽带偶尔屏蔽服务商订阅域名，再回来勾上，以后定时更新就能借道已连通的海外节点静默拉取。

### 第 3 步：规则模式测速与倍率排查

点左侧 **代理（Proxies）**，先盯一眼页面顶部的分流模式开关，确认稳稳停在 **规则（Rule）** 模式（国内网站和网银自动走本地宽带直连，海外流量走节点；切忌手滑点成“全局”把国内视频和网盘流量全绕道海外白白烧光）。

展开主节点策略组，点右上角的测速按钮跑一遍延迟。挑一个延迟呈绿色低毫秒数（通常 30ms—180ms）且节点名里**没有标注 `2x`/`3x`/`5x` 高倍率**的香港、台湾、新加坡或日本节点。如果你日常重度使用 ChatGPT、Claude、Gemini 等海外 AI 工具，记得顺手看看列表里有没有独立的 `AI` / `OpenAI` 分组，把它单独固定在美国、新加坡或日本节点上，避开容易被 AI 平台拦截的地区。

接着点左侧 **设置（Settings）**，先打开 **系统代理（System Proxy）**。打开 Safari 或 Chrome，同时访问一个国内站（如 B 站或国内 IP 查询页确认显示本地宽带 IP）和一个海外站（确认显示所选海外节点 IP），确认基础通路已经 100% 跑通。

### 第 4 步：进阶必学——全局扩展覆写实战（保住内网、锁死 AI 节点、屏蔽高倍率）

只要你用 Mac 办公和写代码，迟早会遇到三大高频定制需求：把公司内网和本地 NAS 设为直连、把海外 AI 工具锁死在指定合规地区节点、以及把订阅里那些 `3x`/`5x` 高倍率节点从自动测速组里踢出去。千万不要直接右键订阅卡片点“编辑文件”去改原始 YAML，因为 24 小时自动更新一跑，远端新订阅会把你的手动修改全部抹平。

Clash Verge Rev 在左侧 **订阅（Profiles）** 页面下方提供了两个独立的本地覆写层：**全局扩展配置（Merge，YAML 增量合并）** 和 **全局扩展脚本（Script，JavaScript 动态改写）**。它们像透明保护膜一样盖在远程订阅最上层，无论远程订阅每天怎么更新，你的定制逻辑永远稳稳生效。

**实战场景 1：保护公司内网 OA、内网 Git 仓库与家庭 NAS 永不掉线**
很多公司内网用 `.local`、`.lan` 或内部私有后缀（比如 `git.corp.internal`），开启 TUN 之后容易被 Mihomo 默认的 Fake-IP 机制分配一个 `198.18.x.x` 假地址，导致内网认证和 SSH 连接全部失效。右键点击 **全局扩展配置（Merge）** 编辑，做两处精准声明：一是在 `prepend-rules`（前置规则，优先级高于远端订阅里的所有规则）里把公司域名后缀和私有网段（`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`）全部指向 `DIRECT`；二是在 `dns.fake-ip-filter` 列表里追加你的内网域名后缀（例如 `+.corp.internal`、`+.local`、`+.lan`），告诉内核解析这些域名时必须直接向局域网路由器查询真实内网 IP，严禁返回 Fake-IP。保存生效后，哪怕开着全系统 TUN，公司内网与家庭 NAS 也照样秒开。

**实战场景 2：把 ChatGPT / Claude / Gemini 永久锁定到指定合规地区节点**
如果你主策略组喜欢挂着低延迟香港节点刷网页看 YouTube，可一旦切到浏览器或终端跑 Claude、OpenAI、Gemini 接口，香港出口经常直接返回地区不可用或触发账号风控封号。在全局 Merge 覆写里的 `prepend-rules` 中，把 `DOMAIN-SUFFIX,openai.com`、`DOMAIN-SUFFIX,anthropic.com`、`DOMAIN-SUFFIX,claude.ai`、`DOMAIN-SUFFIX,googleapis.com` 等关键域名显式指向你在订阅里对应的美国、新加坡或日本策略组名称。配置好之后，你日常主节点随便切香港享受 30ms 低延迟，一打开 AI 工具流量自动静默分流到合规地区，彻底告别手动来回切节点的麻烦。

**实战场景 3：用全局脚本自动剔除伪节点和高倍率“流量刺客”**
不少机场订阅为了提示余额，会在列表开头混入“剩余流量：120GB”“套餐到期：2027-06-30”这类不可用占位节点，或者把 `3x`/`5x` 稀有专线和普通 `1x` 节点混在同一个自动测速组里。右键编辑 **全局扩展脚本（Script）**，利用几行简单的 JavaScript 数组过滤逻辑，在 Mihomo 加载节点列表前按正则过滤掉名称含“剩余”“到期”“官网”“3x”“5x”的条目。这样卡片外面的流量进度条照常显示，里面参与测速和故障转移的节点池则干干净净全是 `1x` 实用主力。

**覆写排雷提醒：** 编辑 YAML 格式的 Merge 文件时，对**空格缩进**极其敏感，绝不能混用 Tab 制表符和空格，也不能把不存在的策略组名写进规则里（例如你的订阅里主策略组叫“节点选择”，你却在规则里写了 `PROXY`，内核校验就会直接报错拒绝加载）。如果改完覆写点击保存后发现右下角弹出红字语法错误、节点全失灵，立刻打开全局扩展配置点撤销，或者先右键把全局覆写临时禁用，内核一秒钟就能恢复正常。

---

## 四、开发者核心实战：TUN 虚拟网卡 vs `~/.zshrc` 终端代理双路线

Mac 程序员上手代理最经典的困惑就是：“Safari 和 Chrome 上 Google 飞快，可我打开自带终端或 iTerm2，敲 `brew install`、`git clone`、`pip install`、`npm install` 或跑 Claude/Codex CLI，全卡死在 `Connecting...` 直到超时。”原因很简单：**macOS 的命令行进程默认根本不读取图形界面里的系统代理设置**。下面给出两套经过长期实战打磨的方案，按你的工作环境二选一即可。

### 路线 A：安装 Service Mode + 开启 TUN 虚拟网卡（省心全接管）

如果你希望电脑里所有软件——包括 Terminal、iTerm2、Xcode、Homebrew、OrbStack/Docker、Discord、Telegram 以及各类 AI CLI——全部零配置自动走分流，且你的 Mac 拥有管理员密码、没有强制要求全天挂公司 SSL VPN，直接走这条省心路线：

1. 点击 Clash Verge Rev 左侧 **设置（Settings）**，在 **Clash 设置** 一栏找到 **服务模式（Service Mode）**；
2. 点击右侧的盾牌图标，在弹窗中点击 **安装（Install）**；
3. 系统弹出 macOS 授权框，输入你的开机管理员密码确认，完成本地提权守护服务注册；
4. 等待两三秒，内核自动重启后看到服务模式旁边的小图标变绿，返回 **设置** 打开 **虚拟网卡模式（TUN Mode）**；
5. **关键防冲突动作**：TUN 稳定运行之后，**顺手把同一页面里的“系统代理（System Proxy）”开关关掉**！TUN 已经在 macOS 底层挂起一张 `utun` 虚拟网卡统一接管包括浏览器在内的全部 TCP/UDP 流量，同时开着系统代理反而容易让部分软件多走一层端口转发、偶发二次代理重置或强退残留代理。

验收极其直白：打开终端敲一句 `curl -I https://www.google.com`，只要一秒内干脆返回 `HTTP/2 200`，再敲 `ifconfig | grep -A 2 utun` 能看到活跃的虚拟网卡接口，说明全系统流量已经稳稳被 TUN 接管下来了。

### 路线 B：不开 TUN，在 `~/.zshrc` 配置快捷代理别名（公司电脑 / 轻量控首选）

如果你用的是公司 MDM 受管 Mac（无管理员密码装不了服务模式），或者白天必须连着公司的 GlobalProtect / OpenVPN / EasyConnect 内网 VPN 不能再挂第二张虚拟网卡，保持 Clash Verge Rev 只开 **系统代理**，然后在 zsh 终端里配一套随开随关的快捷别名是最优雅的工程实践。

打开终端执行 `nano ~/.zshrc`（或用 VS Code 打开 `~/.zshrc`），在文件最底部追加下面这几行（Clash Verge Rev 默认混合端口是 `7897`，如果你在设置里改过端口请同步修改）：
```bash
# Clash Verge Rev 终端快捷代理开关
alias proxyon='export http_proxy="http://127.0.0.1:7897" https_proxy="http://127.0.0.1:7897" all_proxy="socks5://127.0.0.1:7897" no_proxy="localhost,127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,.local" && echo "终端代理已开启 (7897)"'
alias proxyoff='unset http_proxy https_proxy all_proxy no_proxy && echo "终端代理已关闭"'
alias proxycheck='env | grep -i proxy'
```
按 `Ctrl + O` 回车保存、`Ctrl + X` 退出，再敲一次 `source ~/.zshrc` 让配置立刻生效。

以后在任何终端标签页里，需要跑 `brew update`、`git clone`、`pip install`、`npm install` 或启动海外 AI CLI 前，先敲一下 `proxyon` 回车，当前终端瞬间打通高速通道；干完活敲一下 `proxyoff`，环境变量清得干干净净，绝不干扰同一台电脑上其他连接公司内网数据库的终端窗口。里面的 `no_proxy` 参数尤其重要，它保证了你本地启动的前端开发服务器（`localhost:3000`）和内网 IP 绝不会傻傻地绕道代理端口报错 `502`。

### 附：Git SSH 改走 443 端口，彻底消灭 `port 22` 拉代码超时

不管你走路线 A 还是路线 B，只要你平时用 `git clone git@github.com:...` 这种 SSH 协议拉推代码，大概率会撞上机场封禁 22 端口导致的 `Connection timed out`。在 Mac 终端编辑 `~/.ssh/config`（没有就新建），加上下面这段让 GitHub SSH 改走永不被封的 443 端口：
```text
Host github.com
  Hostname ssh.github.com
  Port 443
  User git
  ServerAliveInterval 60
```
保存后敲 `ssh -T git@github.com` 验证，看到认证成功提示后，以后拉推代码无论切哪家服务商的节点都稳如磐石。

### 附：Mac 开发工具链专项排雷（Homebrew / Python / Node / Go / OrbStack）

在 macOS 终端里跑开发任务时，不同语言的包管理器对代理环境变量和旧配置的敏感度完全不同，遇到“明明敲了 `proxyon` 还是连不上”的情况，直接按下面四条逐个清障：

- **Homebrew 卡死与自动更新慢**：敲完 `proxyon` 后，Homebrew 底层调用的 `curl` 和 `git` 都会立刻继承 `https_proxy` 走代理。如果你以前为了不挂梯子强行把 Homebrew 换成了国内镜像源（在 `~/.zshrc` 里写了 `HOMEBREW_API_DOMAIN` 和 `HOMEBREW_BOTTLE_DOMAIN`），开着海外节点再去连国内镜像源反而会绕路变慢。决定长期用 Clash Verge Rev 之后，干脆把那些老旧的国内镜像环境变量注释掉，恢复官方源直走代理，更新速度又快又不会遇到镜像同步延迟。
- **Python（`pip` / `uv` / `conda`）与 `all_proxy` 冲突坑**：部分老版本 Python `pip` 依赖的 `requests` 库，在检测到终端里同时导出了 `all_proxy=socks5://127.0.0.1:7897` 时，如果本地虚拟环境里没装 `PySocks` 扩展，会直接抛出 `Missing dependencies for SOCKS support` 报错！解决方式极其简单：只保留 `http_proxy` 和 `https_proxy` 指向 `http://127.0.0.1:7897`，或者在 `pip` 命令前临时加 `ALL_PROXY=""`，现代高速包管理器 `uv` 则原生完美支持 HTTP 与 SOCKS5 混合代理。
- **Node.js（`npm` / `pnpm` / `yarn`）与 Git 残留配置**：检查一下你的 `~/.npmrc` 和 `~/.gitconfig` 里有没有几年前遗留的写死代理（比如 `http.proxy = http://127.0.0.1:7890`，旧版 ClashX 的端口！）。执行 `git config --global --unset http.proxy` 与 `git config --global --unset https.proxy` 把旧端口彻底清干净，让 Git 和 npm 统一听从当前 TUN 虚拟网卡或 `~/.zshrc` 里的 `proxyon` 调遣，免得每次拉包都傻傻去撞早就不存在的 `7890` 端口。
- **OrbStack 与 Docker Desktop**：在 Apple Silicon Mac 上跑容器，OrbStack 能自动读取 macOS 系统代理并透传到内部 Linux 虚拟机和 Docker 引擎里，几乎零配置即可满速拉取 Docker Hub 和 GHCR 镜像；如果你用的是 Docker Desktop 且没开 TUN，去设置里的 `Resources → Proxies` 手动填上 `http://127.0.0.1:7897` 并重启引擎即可。

### 附：一秒核验你的 M1–M4 Mac 跑的是真原生 ARM64 而非 Rosetta 2

最后送给 Apple Silicon（M1 / M2 / M3 / M4）用户一个 10 秒钟的硬核自检技巧。很多时候你以为自己下对了包，或者从旧 Intel Mac 用迁移助理搬过来后没注意，代理内核其实一直在后台偷偷走 Rosetta 2 转译运行。打开 macOS 自带的 **活动监视器（Activity Monitor）**，在右上角搜索框输入 `verge` 或 `mihomo`，切到“CPU”标签页往右看 **种类（Kind）** 这一列：如果清清楚楚写着 **Apple**，恭喜你，无论是前端 Tauri 界面还是底层 Mihomo 转发内核都在满血吃苹果自研芯片的原生能效红利；如果里面任何一行出现了 **Intel**，说明你误装了 `x64` 安装包或者内核版本下错了架构，请立刻按本文第一章重新下载 `aarch64.dmg` 覆盖安装，并在设置里把内核切回原生 ARM64 版本，笔记本合盖待机的掉电速度和满载温度立马会有肉眼可见的改善。

---

## 五、日常高频进阶调优：菜单栏、跨机同步与抓包共存

把基础和终端全部打通之后，花两分钟把下面四个实用功能调顺手，Clash Verge Rev 在 Mac 上的体验会直接跃升一个档次：

1. **开机静默自启与顶部菜单栏调优**：进 **设置 → 系统设置**，打开 **开机自启（Auto Launch）** 与 **静默启动（Silent Start）**。以后每次重启 Mac，Clash Verge Rev 会静悄悄缩进顶部菜单栏，不弹主窗口打扰视线。日常切节点、切换规则/直连模式、或者合盖唤醒后重启内核，直接点顶部菜单栏小图标就能一秒完成，完全不用把主窗口拉出来。
2. **Win / Mac 双持玩家的 WebDAV 云端同步**：很多工程师公司用 Windows、回家用 MacBook。点进 **设置 → Verge 设置 → WebDAV 配置**，填上免费国内网盘（如坚果云）生成的 WebDAV 地址、账号和应用密码，点击备份。回到另一台电脑的 Clash Verge Rev 里点一下恢复，你的所有订阅链接、全局 Merge 覆写脚本和偏好设置瞬间同步到位，彻底免去两边重复折腾。
3. **内核在线升级与安全覆盖升级习惯**：Clash Verge Rev 的 **设置 → Clash 设置 → 内核版本** 里可以直接查看当前 Mihomo 版本并在线一键升级内核。如果客户端主程序本身发布了新版本 DMG，覆盖安装前记得养成好习惯：先点顶部菜单栏彻底退出正在运行的旧版本，再把新版拖进 `/Applications` 点替换，最后视系统提示再敲一次 `xattr` 放行，既保住全部原有配置又不会出现进程占用报错。
4. **与 Charles / Proxyman 抓包软件和平共处**：Mac 开发者开 Charles 或 Proxyman 抓包时，记得先把 Clash Verge Rev 的 **TUN 模式和系统代理全部关掉**（只留客户端后台监听 `7897` 端口），然后在 Charles 的 `External Proxy Settings`（或 Proxyman 的 `External Proxy`）里把上游 HTTP/HTTPS 代理指向 `127.0.0.1:7897`。这样流量先经过抓包软件解密记录、再交给 Clash Verge Rev 按规则出海分流，抓包与科学上网完美兼得。
5. **多网卡切换与雷雳扩展坞防掉线细节**：很多 MacBook Pro 用户在工位插着雷雳扩展坞走千兆有线网口，离开工位拔掉扩展坞自动切回 Wi-Fi。在只开“系统代理”模式下，Clash Verge Rev 会监听网络服务变更并同步代理配置，但偶尔遇到拔插过快或者电脑刚从休眠唤醒，可能出现 Wi-Fi 代理没及时挂上的情况。最省心的做法是在 **设置 → 系统代理设置** 里确认“自动绕过列表”已包含局域网网段，且遇到换网后浏览器没走代理时，点一下顶部菜单栏把“系统代理”关掉再重开即可；如果常驻走的是 **TUN 虚拟网卡模式**，由于 TUN 接管的是系统全局路由表而非单一网卡代理开关，拔插雷雳扩展坞切换有线/无线的衔接体验会比普通系统代理顺滑得多。

### 用好左侧“连接”与“规则”面板：像资深网络工程师一样秒查分流异常

九成用户装完 Clash Verge Rev 后，每天只点“代理”和“设置”两个标签页，把左侧极其强大的 **连接（Connections）** 和 **规则（Rules）** 面板完全闲置了。其实只要你遇到“国内某个网站突然变慢”“某个海外 AI 网页打不开”“套餐流量莫名其妙一天少了十几个 G”这三类疑难杂症，点开这两个面板三十秒就能破案：

- **查分流有没有串线（连接面板按域名搜索）**：点左侧 **连接（Connections）**，顶部的搜索框直接输入你正在访问的网站关键词（例如 `openai`、`github`、`bilibili` 或公司内网域名）。下方会实时滚动显示每一条 TCP/UDP 连接的目标域名、匹配到的**分流规则**、最终走的**策略链（比如 `AI -> 美国 01` 还是 `DIRECT`）** 以及实时下载速度。如果发现国内某网盘或视频站竟然命中了海外代理节点正在狂飙 50MB/s，立刻就能抓出偷跑流量的元凶，转身把该域名加进全局 Merge 覆写的 `DIRECT` 规则里，再点连接面板右上角的“关闭全部连接（Close All）”强制断开旧会话，新请求立刻切回本地宽带直连。
- **查谁在后台疯狂偷跑流量（按下载量排序）**：如果某天你明明没看 4K 视频，流量进度条却掉得飞快，切到 **连接（Connections）** 把视图切到活跃连接并按下载流量倒序排一眼。Mac 上常见的“隐形流量刺客”包括：系统自动在后台下载十几 GB 的 macOS 更新包、Xcode 静默拉取模拟器镜像、iCloud 照片库全量同步或者某个海外网盘客户端卡在重传循环里。抓到真凶后，要么暂时把它加进直连规则，要么切到 `1x` 普通节点，防止白白烧光高倍率或小流量年付包。
- **查自写覆写规则到底生效没生效（规则面板验证）**：写完 Merge 前置规则不确定 Mihomo 有没有加载进去，直接点左侧 **规则（Rules）**，在顶部搜索框敲入你刚写的公司内网域名或 AI 域名。如果它稳稳排在列表最靠前的位置并且右侧清晰标着 `DIRECT` 或你指定的地区策略组，就证明覆写语法 100% 生效；如果搜不到，说明 Merge 文件里有语法缩进错误或忘记点保存激活。

### 额外排雷：原生 IPv6 干扰与 DNS 泄露核验（校园网与千兆宽带必看）

在国内三大运营商宽带和高校校园网全面普及原生 IPv6 的当下，不少 Mac 用户会遇到一种非常隐蔽的怪现象：节点延迟明明只有 35ms，打开 Google 和 YouTube 却总要先卡顿三五秒才开始加载，甚至偶尔直连报错；或者某些海外风控极严的站点依然识别出你的真实国内解析记录。

背后的核心原因有两条：一是部分机场的中转节点或落地机并没有完整开通 IPv6 出站通路，如果你的 macOS 网卡和 Clash Verge Rev 同时开着 IPv6 转发，系统会优先尝试用 IPv6 去握手海外目标站点，等 IPv6 超时失败后才慢吞吞回退到 IPv4，白白浪费好几秒钟的加载时间；二是开启了浏览器自带的安全 DNS（DoH）或 iCloud 专用代理，导致域名解析绕过了 Mihomo 内核的本地 DNS 模块。

在 Clash Verge Rev Mac 版里的标准根治动作非常明确：第一，进入左侧 **设置 → Clash 设置**，如果你的机场没有明确宣传全节点原生支持 IPv6，直接把 **IPv6** 开关保持在关闭状态（让 Mihomo 在内核层直接屏蔽无意义的 AAAA 记录等待，网页秒开体感立刻提升一大截）；第二，进入 **系统设置 → Apple ID → iCloud** 确认已关闭“专用代理”，并关掉 Chrome 或 Firefox 隐私设置里的自定义安全 DNS；第三，打开浏览器访问 `ipleak.net` 或 `browserleaks.com/dns`，确认海外出口 IP 和 DNS 服务器地区均与你当前选中的代理节点保持一致，且没有夹杂你本地宽带运营商的国内 DNS 节点。做完这三步，你在 Mac 上无论是日常开发、跨境办公还是使用海外 AI 工具，网络通路都算真正做到了干净、快速、无暗伤。

---

## 六、终端三秒自救与 Clash Verge Rev Mac 版八大高频排雷

当你遇到强退软件后 Safari 断网、端口被神秘占用，或者分不清到底是系统代理没生效还是节点本身挂了，别急着重启 Mac，打开终端记住下面三条“外科手术级”诊断命令，三秒就能看透底层真相：

- **第一条：用 `scutil --proxy` 一眼看穿 macOS 当前真实代理状态**。终端敲入 `scutil --proxy` 回车，它会直接打印出系统底层当前的 HTTP、HTTPS、SOCKS 代理是否开启（`HTTPEnable : 1` 代表开启，`0` 代表关闭）、指向哪个端口（如 `7897` 或旧版残留 `7890`）以及完整的绕过列表（`ExceptionsList`）。如果你已经退出客户端，这里却还显示 `HTTPEnable : 1`，百分百就是系统代理残留导致的断网。
- **第二条：用 `lsof -i :7897` 抓出抢占端口的罪魁祸首**。如果 Clash Verge Rev 启动时红字报错无法绑定混合端口，终端敲 `lsof -i :7897` 就能立刻看到是哪个进程名和 PID 霸占了这个端口（通常是上次异常卡死没退干净的僵尸 `mihomo` 进程，或者另一款同时开着的代理软件），顺手 `kill -9 <PID>` 清场，或者在设置里换一个高位混合端口（比如 `17897`）立刻解决。
- **第三条：用 `networksetup` 一键清零残留代理恢复上网**。确认没有任何代理客户端在运行却连国内网页都打不开时，直接在终端执行 `networksetup -setwebproxystate "Wi-Fi" off`、`networksetup -setsecurewebproxystate "Wi-Fi" off` 和 `networksetup -setsocksfirewallproxystate "Wi-Fi" off`（有线网口可先用 `networksetup -listallnetworkservices` 查出准确接口名替换 `"Wi-Fi"`），敲完回车 Safari 一秒复活。

### 附：彻底卸载或推倒重装 Clash Verge Rev Mac 版的干净步骤

如果你以前瞎改配置把整个客户端搞崩了、或者打算彻底换阵营卸载干净，记住别只把应用图标拖进废纸篓，按下面四步清场绝不留任何系统垃圾：
1. 打开 Clash Verge Rev，把 **系统代理** 和 **TUN 模式** 全部关闭；如果装过 **服务模式（Service Mode）**，点进服务管理弹窗先点击 **卸载（Uninstall）** 并输入开机密码移除后台提权守护进程；
2. 点击顶部菜单栏图标选择 **退出（Quit）**，确认活动监视器里没有任何 `Clash Verge` 或 `verge-mihomo` 进程残留；
3. 把 `/Applications/Clash Verge.app` 拖进废纸篓清空；
4. 如果需要彻底重置所有损坏的本地配置文件准备全新重装，在访达按 `Command + Shift + G` 前往 `~/Library/Application Support/io.github.clash-verge-rev.clash-verge-rev`，先把里面重要的订阅 URL 或覆写脚本备份出来，然后删除整个配置目录即可。重新装上新版 DMG 后，就是一张干干净净的白纸。

把上面这些排雷技巧连同常见故障汇总成一张速查表，随时对照定位。日常只要记住一条排查铁律——先看顶部菜单栏内核是否存活、再看 `scutil --proxy` 判断是否代理残留、最后测单节点与备用卡片，绝大多数 macOS 网络突发状况都能在两分钟内自己亲手搞定，彻底告别遇事就重装软件的无效折腾。

| 真实报错或卡死现象 | 背后根源 | 对应修复手段 |
| :--- | :--- | :--- |
| 双击打开报“已损坏，你应该将它移到废纸篓” | macOS Gatekeeper 拦截未公证的开源安装包 | 拖入 `/Applications` 后终端执行 `sudo xattr -r -d com.apple.quarantine "/Applications/Clash Verge.app"` |
| 装完服务模式后 TUN 开关点不动或秒弹回 | 旧版 ClashX 残骸占用了端口，或服务模式注册异常 | 确认旧版 ClashX 进程与守护项已清净；点服务模式先卸载再重装，并重启客户端 |
| 强杀或强制退出软件后 Safari 彻底断网 | macOS 网络偏好中的手动代理勾选没来得及自动清掉 | 进“系统设置 → 网络 → 当前接口 → 详细信息 → 代理”关掉所有手动代理，或用 `networksetup` 终端命令一键关闭 → [Mac 权限排错](/clients/macos/subscription-import) |
| MacBook 合盖休眠唤醒后网页和终端全卡死 | Wi-Fi 重新握手后 Mihomo 内核连接池或 `utun` 路由僵死 | 点顶部菜单栏 Clash Verge 图标执行 **重启内核（Restart Core）**，两秒即恢复 |
| 客户端启动报错提示端口 `7897` 被占用 | 其他代理软件同时在跑，或上次异常退出残留僵尸内核 | 终端执行 `lsof -i :7897` 找出占用 PID 并结束进程，或在设置中改用其他混合端口（如 `17897`） |
| 订阅拉取超时、报 `EOF` 或节点列表空白 | 宽带阻断订阅域名、误勾代理更新，或复制了 V2Ray 格式链接 | 连手机热点导入一次；核对是否为 Clash YAML 订阅 → [订阅失效处理](/knowledge/subscription-expired) |
| Safari 正常上网，但 Chrome 打不开或分流乱套 | Chrome 装了旧代理扩展（如 SwitchyOmega）或开了独立安全 DNS | 停用浏览器代理扩展，关闭 Chrome 隐私设置中的“使用安全 DNS”，同时关闭 iCloud 专用代理 |
| 开了 TUN 后公司内网 OA、本地 NAS 打不开 | Fake-IP 接管了私有域名解析，或与公司 SSL VPN 抢默认路由 | 在全局 Merge 覆写里给内网加 `fake-ip-filter` 与 `DIRECT`；连公司 VPN 时关 TUN 切回系统代理 |

---

## 七、搭配 Clash Verge Rev Mac 版的六家核实服务商实测参考

Clash Verge Rev 底层驱动的是新版 Mihomo 内核，对现代低延迟协议（Hysteria2 / VLESS Reality / Trojan）和 `.mrs` 规则集支持极佳。结合 2026—2027 年在 Apple Silicon 与 Intel Mac 上的长期实测，以下六家核实服务商均原生提供开箱即用的 Clash / Mihomo 订阅，按预算和流量需求直接选配即可（完整横评与筛选见 [梯子品牌档案库](/brands/) 与 [2026—2027 梯子综合排行榜](/ranking/)）：

- **第1名 [光年梯](/brands/brand-01)**（[官网直达](https://gnt001.gntvipaff.cc/#/?code=3Nq3FpHu)，优惠码 `GNT80`）：综合稳态、线路扎实度、晚高峰速度和客服工单处理效率均排在第一梯队，跨 Wi-Fi 重连极快。常规月付折前为 **18元/120G**、**34元/220G**、**68元/450G** 与 **至尊版 130元/月**；MacBook 日常办公与开发主力首选限时年付小包 **89元/年（每月 50G）**，出差高频或需要永不过期救援备用线的闭眼加购 **89元 200G 不限时（用完为止）**，在 Clash Verge Rev 里当第二张订阅卡片放着极其安心。
- **第2名 [极连云](/brands/brand-02)**（[官网直达](https://haozevpn02.jlyvipaff.com/#/?code=6aTAi9bW)，优惠码 `JLY888`）：主打稳定高速、线路扎实与极快客服响应，在 Mac 上跑 4K 流媒体、拉取 Xcode 模拟器或大型 Docker 镜像时速度起量很干脆。长期个人用户首推 **96元/年（每月 60G）** 限时年付；大流量重度用户月付从 **18元/100G**、**32元/200G**、**60元/500G** 一直覆盖到 **122元/1T**，长周期大流量备用还有 **399元/600G 不限时** 可选。
- **第3名 [快狸](/brands/brand-03)**（[官网直达](https://aolaiyun01.kuailiaff.com/#/?code=AFR8PsiY)，优惠码 `kl888`）：**15元/50G** 低门槛起步，非常适合刚装好 Clash Verge Rev Mac 版想低成本练手的新手；往上依次有 **小狸 22元/100G**、**灵狸 35元/250G**、**夜狸 95元/500G** 与 **天狸 180元/1T**，主力追剧刷视频选 **灵狸 35元/250G** 非常划算。
- **第4名 [速界](/brands/brand-04)**（[官网直达](https://pygllc.speedworldaff.cc/#/?code=7s0EsI7w)，优惠码 `sujie888`）：同样 **15元/50G** 起步，再往上依次覆盖 **极速版 25元/130G**、**超速版 50元/260G**、**光速版 99元/550G** 和 **跃迁版 200元/1T**，学生党和轻度 Mac 办公选 **极速版 25元/130G** 性价比很稳。
- **第5名 [边缘节点](/brands/brand-05)**（[官网直达](https://wep.edgenovaaff.com/#/?code=4wmwcLDL)，优惠码 `xk808`）：**基础套餐 25元/100G**，定价简洁透明，适合用来和主力服务商在 Clash Verge Rev 里组成双卡片容灾备份。
- **第6名 [可信云](/brands/brand-06)**（[官网直达](https://everett7623.kosingaff.com//#/?code=4PQnpXx6)，优惠码 `kxy80`）：大流量池优势突出，从 **15元/60G** 起步，涵盖 **基础版 25元/150G**、**标准版 50元/300G**、**专业版 100元/600G** 直到 **旗舰版 200元/1.2T**，适合在 Mac 上高频同步超大海外素材库或云盘数据的重度吞吐用户。

---

## 八、站内延伸阅读

- **兼容服务商数据库**：[梯子品牌档案库](/brands/) · [套餐横向对比](/brands/packages) · [多维品牌筛选](/brands/filter) · [2026—2027 梯子综合排行榜](/ranking/)
- **macOS 专题套文**：[macOS 客户端中心](/clients/macos/) · [Mac 客户端怎么选](/clients/macos/client-choice) · [Mac 订阅导入与权限排错](/clients/macos/subscription-import)
- **跨平台主文档**：[Clash Verge Rev 通用教程](/clients/clash-verge-rev) · [Stash 教程](/clients/stash) · [Windows 新手与 TUN 教程](/clients/windows/beginner-guide)

## 资料来源与更新时间

- **参考来源**：Clash Verge Rev macOS 官方发布文档、Mihomo 内核配置与覆写参考、Apple Gatekeeper 与 zsh 环境变量技术文档、macOS Sequoia/Sonoma 实测排错记录。
- **最后更新时间**：`2026-12-20`。
