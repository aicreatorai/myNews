# 2026-12-04 GitHubSkills（6条）

> 生成日期：2026-12-04｜模块 10 · GitHubSkills｜固定 6 条｜选题覆盖并行 Agent 编排、代码质量治理、多工具配置层、个人助理网关、多智能体仿真、角色库编译六个方向，标题与主题均已通过查重。

---

### 1. 【Orca拆解：用worktree把一条提示词扇出成一支编码Agent舰队】（⭐⭐⭐ 约 15.2 万 Stars）

> 📍 **导语**：并行跑编码智能体，瓶颈从来不是模型会不会写，而是人脑记不住五格终端里谁在改哪个分支。Orca 把「git worktree + 终端分屏 + diff 批注 + 手机通知」捏成一个指挥台，让一条提示词扇出给多个 Agent，最后只合并赢的那一份。

**▌ 它是什么？**

stablyai/orca 由 Stably AI 开发，这家公司 2022 年成立于旧金山，入选 Y Combinator W22 批次，团队约 25 人，两位创始人分别出自 Google Chrome 团队与 Uber。仓库 2026 年 3 月 17 日创建，TypeScript 编写，MIT 协议，截至 12 月初约 15.2 万 Stars、9,200 多 Fork、八百余名贡献者；八个月发了 1,000 多个版本，平均一天四个以上，README 干脆写明「changelog 才是真实的功能清单」。它的自我定位是 Agent IDE 与编排台：不训练模型、不转发 API、不抽成，只把你自己已经订阅的 Claude Code、Codex、Grok、Cursor、GitHub Copilot、Kimi、Qwen Code、DeepSeek Harness 等四十多款 CLI Agent 收进同一个界面，底线原则是「能在终端里跑，就能在 Orca 里跑」。

**▌ 它解决了什么问题？**

Before：三个任务要开三个终端，各自 cd 到不同分支，跑完还得人肉比对哪份 diff 能合并；笔记本一合盖，编译到一半的 Agent 就断了；人在通勤路上想知道任务成没成，只能打电话请同事帮忙瞄一眼屏幕。After：每个任务一个独立 worktree，Agent 在各自目录里改文件、跑测试、甚至把代码改坏，都污染不到主分支；所有会话在同一个侧栏里按「进行中」和「等你介入」分组；手机收到完成推送，点开就能看 diff、写批注，批注直接回传给 Agent 继续改。它真正固化的流程是「扇出—隔离—比较—收口」，而不是又一个更漂亮的聊天窗口。

**▌ 核心原理/架构拆解**

第一层是 worktree 作为枢纽。发起工作项时（手动输入、Linear 任务或 GitHub issue），Orca 为它建一棵独立的 worktree 与配套分支，仓库还是那个仓库，目录却物理隔离，多个 Agent 天然不会互相踩文件。第二层是进程与终端：桌面端基于 Electron 构建，仓库根目录能看到 electron.vite.config.ts、pnpm workspace 与 orca.yaml 运行配置，内嵌 Ghostty 级终端、WebGL 渲染、无限分屏，scrollback 重启不丢；Agent 以原始 CLI 进程启动，用自己的账号与订阅计费，Orca 不碰钱包。第三层是产出回流：diff 查看器支持按行批注，批注打包成一段聚焦反馈发回对应 Agent；Design Mode 还能在内嵌 Chromium 里点选元素，把 HTML、CSS 与裁剪截图直接塞进提示词。第四层是远程与通知：SSH worktree 把重活放到远端机器，自带自动重连与端口转发；桌面端与手机 App 通过仓库 cloud/ 目录下的 relay 服务配对；Orca CLI（`orca worktree create`、`snapshot`、`click`、`fill`）反过来让 Agent 驱动 Orca，把整套调度写成脚本。

**▌ 动手验证**

```bash
brew install --cask stablyai/orca/orca   # macOS
# Arch 用户：yay -S stably-orca-bin
```

打开后新建 worktree，选择 Agent（首次会引导登录对应 CLI），把同一条提示词分别发给 Claude Code 与 Codex。成功的标志是：侧栏出现两条独立会话、指向两个不同目录、生成两份可并排对比的 diff；在任意一行留批注，对应 Agent 的下一轮改动里能看到它被采纳。无头 Linux 服务器上可以跑 `orca serve`，再用手机 App 配对扫码接管。

**▌ 对比选型**

| 维度 | Orca | T3 Code | tmux + worktree |
|---|---|---|---|
| 核心能力 | 多 worktree 编排 | 单会话远程接管 | 手工拼装 |
| 隔离粒度 | 每个任务一棵树 | 同一工作区 | 靠自觉 |
| 移动端 | 监控、批注、追加指令 | 完整远程操作 | 无 |
| 成本结构 | 用自己的订阅 | 同左 | 同左 |

选型建议：只差「人在外面也要插手」这一步，T3 Code 更直接；已经在并发跑两个以上 Agent、痛点是状态丢失，Orca 是当前最省心的收敛点；只用一个 Agent、一天跑两三次，它就是个漂亮终端，指挥台反而是多余座位。

🔗 **信息来源：** GitHub stablyai/orca README（2026-12-02）/ 微信公众号《一个界面管一队编码 Agent：orca 把订阅变成了舰队》（2026-11）/ blog.mushroom.cv Orca 架构拆解（2026-11）

---

### 2. 【gstack上手：23个斜杠命令给Agent写的代码配齐审查、QA与破坏性命令闸门】（⭐⭐⭐ 约 14.3 万 Stars）

> 📍 **导语**：YC 总裁把自己每天用的编码流程做成 23 个斜杠命令，最狠的不是命令数量，而是它公开每个技能的对照评测，测不出增益的技能直接删掉。

**▌ 它是什么？**

garrytan/gstack 的作者是 Garry Tan，Y Combinator 的总裁兼 CEO，他自己每天在用，仓库用 TypeScript 编写、MIT 协议，约 14.3 万 Stars、2.1 万 Fork，在 11 月 30 日的月度榜上排到第二。它的比喻是「在 Claude Code 里塞进一个小型工程团队」：一位会在你动手前反驳框架的合伙人（/office-hours）、一位专读 diff 找线上 bug 的评审、一位会打开真浏览器点按钮的 QA、一位负责发版的发布工程师。全部能力是 23 个 Markdown 斜杠命令，没有额外依赖；在 Codex CLI 里则以 `$` 技能提及的方式调用。

**▌ 它解决了什么问题？**

Before：Agent 写完就说「完成了」，人要自己读几百行 diff，还未必看得出竞态条件；`rm -rf` 之类危险命令它照执行不误；PR 里没有任何验证记录，评审只能把测试重跑一遍。After：/review 用「一次通读 + 第二个模型交叉读」的双通道找 blocking bug；破坏性命令守卫在 Bash 执行前拦截，命中就问一句，硬规则直接 block；/gstack-ship 跑完评审面板、跑测试、开 PR，PR 自带一份可核查的 check record。它把「提交前的最后一道工序」制度化了，而不是寄希望于模型这一次格外小心。

**▌ 核心原理/架构拆解**

技能层：23 个命令全是 Markdown，/office-hours 先挑战你的前提并写出一份设计文档，后面的技能读这份文档；/autoplan 让 CEO、设计、工程三个视角分别评审计划，把分歧在写码前暴露。评审层：/review 先单模型通读，再让第二个模型独立读一遍，两边的结论取并集，代码里只有一处上下文被改坏时这种交叉最有效；/gstack-ship 把评审面板、测试、开 PR 串成流水线，PR 描述里附上检查记录，评审者不必信任作者的自述。防护层：破坏性命令守卫是前置匹配，不依赖模型判断，所以模型被提示注入带偏也拦得住。评测层：gstack-evals 仓库公开每个技能的预注册实验与结果，/investigate 因为测不出可测量的增益被移除，/cso 因为一句普通的「审计这个仓库的安全问题」在三轮里点出了更多真实安全公告而被砍掉——这套「用数据决定留哪把刀」的机制，比命令本身更值得抄。

**▌ 动手验证**

```bash
git clone https://github.com/garrytan/gstack.git
cd gstack && claude
```

先在一个已有的 diff 上跑 `/review`，看输出是否分成 blocking 与 non-blocking 两级、每条是否指到具体行为而不是「建议加注释」。再验证守卫：让 Agent 执行 `rm -rf /tmp/hf-test`，观察它是弹确认还是直接拒绝。README 给出的公开数据是：在 30 个植入 bug 的真实 PR 上，评审面板首轮抓到 78.9%，单次普通通读是 42.2%（Claude Opus 5.5，单次成本 1.60 美元对 0.66 美元）；守卫在 25 万多条真实命令回放里抓到 948 条破坏性命令中的 930 条，误问率 0.39%。

**▌ 对比选型**

| 维度 | gstack | anthropics/skills | Superpowers |
|---|---|---|---|
| 重心 | 交付前的质量闸门 | 通用能力封装 | 开发方法论 |
| 形态 | 23 个斜杠命令 | 技能包集合 | 技能 + 流程编排 |
| 是否自评测 | 全部公开、末位淘汰 | 无 | 无 |
| 代价 | 评审轮次带来成本 | 低 | 中 |

选型建议：如果你已经在用编码 Agent 提交 PR，缺的是「提交前谁来把关」，gstack 的 /review 与守卫可以直接接上；如果你缺的是让 Agent 会做某类事（处理 PDF、画图），那应该去 anthropics/skills；如果你要从需求一路走到 TDD，Superpowers 更系统。要注意 gstack 的评审面板成本约为普通通读的 2.4 倍，只在要合并的分支上开，别对每次草稿都开。

🔗 **信息来源：** GitHub garrytan/gstack README 与 evals（2026-12-03）/ repo.tinix.ai 项目档案（2026-11-30）/ MCP Skills Hub 仓库页（2026-12-02）

---

### 3. 【cc-switch上手：把12款编码工具的供应商配置收进一个SQLite】（⭐⭐⭐ 约 15.9 万 Stars）

> 📍 **导语**：换一个 API 渠道，要改三份 JSON/TOML、重启两次终端，还得祈祷插件和 hooks 别被清空——这件每天发生的小事，被一个 Rust + Tauri 2 的桌面应用收进了一个 SQLite 文件。

**▌ 它是什么？**

farion1231/cc-switch，Rust 与 Tauri 2 写的跨平台桌面应用，MIT 协议，约 15.9 万 Stars，README 提供简繁中文、英日韩德俄土等多语言版本。它不是编码工具，而是编码工具的配置层：把 Claude Code、Claude Desktop、Codex、Gemini CLI、Grok Build、OpenCode、OpenClaw、Hermes Agent、Pi、Kimi Code、MiniMax Code 等十余款工具的供应商配置、MCP 服务器、Skills 与提示词收到一个界面里。内置 50 多个供应商预设，覆盖 AWS Bedrock、NVIDIA NIM、智谱 GLM 以及各类社区中转，复制 Key 就能一键导入。项目迭代很密：v3.5 加 MCP 管理与端点测速，v3.6 加供应商复制、自定义端点、用量查询，并完成全栈架构重构。

**▌ 它解决了什么问题？**

Before：每家工具有自己的配置格式与目录，Claude Code 读 JSON、Codex 读 TOML、Gemini CLI 读 .env；切一次供应商就要打开编辑器找字段，写错一个逗号排查半小时；更烦的是切换时整份配置被覆盖，插件、hooks、MCP 全没了，得重新装一遍。多设备办公时，三台机器的配置靠手工抄。月底想算花了多少钱，只能翻各家后台。After：主界面选中供应商点 Enable，或从系统托盘直接点名字；只替换 endpoint、key、模型名这几个字段，共用配置保留；MCP、Prompts、Skills 在一个面板里增删改；用量页给出花费、请求数、Token 趋势；配置可以走 WebDAV、S3 或网盘同步。

**▌ 核心原理/架构拆解**

数据层是单一事实源：`~/.cc-switch/cc-switch.db` 一个 SQLite 存供应商、MCP、Prompts、Skills，`settings.json` 只放设备级偏好。写入用「临时文件 + 重命名」的原子操作，配互斥锁防止并发写坏，自动备份保留最近 10 份，Skills 备份 20 份——这是它敢做批量替换的底气。渲染层负责格式翻译：把内部统一模型渲染成各工具的原生配置，切换时只重写目标字段，其余原样保留。Shared Config Snippet 是其中一个关键设计：从当前供应商里提取 API Key 与端点之外的公共数据，新建供应商时默认勾选写入，这正是「切完供应商插件消失」的解法。代理层提供本地代理，支持热切换、请求格式转换、自动故障转移、熔断与健康监控，可以按应用与供应商粒度接管。资产层做三件事：MCP 双向同步并支持 `ccswitch://` DeepLink 导入；Prompts 从 Markdown 编辑器同步到 CLAUDE.md、AGENTS.md、GEMINI.md，带回填保护；Skills 支持从 GitHub 仓库或 ZIP 一键安装，落到磁盘时选符号链接或文件复制。

**▌ 动手验证**

```bash
brew install --cask cc-switch          # macOS 12+
# Arch：paru -S cc-switch-bin
```

首次启动先把现有 CLI 配置导入为默认供应商（Key、端点、插件都不丢），再新增一个自定义供应商，点 Enable。成功标志有三个：终端里 `echo $ANTHROPIC_BASE_URL` 之类的环境变量或配置文件里的 base_url 已变；原本装好的插件、hooks 仍在；用量页开始出现第一条请求曲线。注意除 Claude Code 支持热切换外，Codex、Gemini CLI 等大多要重启终端才生效。

**▌ 对比选型**

| 维度 | cc-switch | 手改配置文件 | LiteLLM 网关 |
|---|---|---|---|
| 管什么 | 配置、MCP、Skills、用量 | 单点字段 | 请求路由与计费 |
| 切换成本 | 点一下 | 找文件、改、重启 | 改网关配置 |
| 多工具一致性 | 一个面板 | 各改各的 | 不涉及 |
| 适用环境 | 需要桌面 GUI | 服务器/无 GUI | 团队级统一出口 |

选型建议：只用一款工具、一个固定渠道，装它是负担；同时用两款以上工具、又在官方渠道与中转之间来回切，它几乎是最省事的答案。若你要的是团队级统一出口与审计，LiteLLM 这类网关更合适，两者可以叠着用——网关管请求，cc-switch 管本机配置。

🔗 **信息来源：** GitHub farion1231/cc-switch README_ZH（2026-11）/ 腾讯云开发者社区《CC Switch：把配置收进一个桌面应用》（2026-10）/ SegmentFault 工具评测（2026-11）/ 开源软件社知识库（2026-09-10）

---

### 4. 【OpenClaw拆解：一个Gateway把十几个聊天软件接成同一个私人助理】（⭐⭐⭐ 约 39.6 万 Stars）

> 📍 **导语**：它起步于 2025 年 11 月一个周末拼出来的 WhatsApp 中转脚本，后来改名两次、被 Anthropic 的律师函推着换名，最终长成近 40 万星的个人助理平台。它的野心不是做一个更好的聊天框，而是把助理当成操作系统来搭。

**▌ 它是什么？**

openclaw/openclaw，MIT 协议，TypeScript 编写，要求 Node 22 以上，pnpm monorepo 结构。约 39.6 万 Stars、2.2 万 Fork、377 位以上贡献者、8,700 多次提交、36 个发布版本。名字有一段曲折：最初叫 Clawdbot，2026 年 1 月因与 Claude 太像收到 Anthropic 商标投诉，改名 Moltbot（取龙虾蜕壳之意），同月 30 日社区投票定名 OpenClaw。作者 Peter Steinberger 的初始动机很朴素——在 WhatsApp 里跟自己电脑上的 Agent 说话。它的自我描述是「Your assistant. Your machine. Your rules.」：不做 SaaS，数据、密钥、会话历史都留在你的笔记本、家用服务器或 VPS 上，由一个非营利基金会托管，没有付费档，也不存在把用户数据喂给谁的问题。

**▌ 它解决了什么问题？**

Before：SaaS 助理把对话存在别人的服务器，绑定一家模型，只能在一个 App 里用；想在 WhatsApp 回消息、在 Slack 处理工单、在 iMessage 记事情，等于养三个互不相识的机器人；真要自己拼一个多平台 bot，又要处理各家的协议差异、会话隔离、工具权限与提示注入。After：一个常驻 Gateway 把所有渠道归一成同一套消息结构，同一个 session、同一份记忆、同一套工具，从任何入口进来都是同一个助理；网关跑在服务器上，手机只作为「节点」提供相机、定位、截屏；工具执行按会话分级，非主会话默认进 Docker 沙箱，危险动作要走审批。

**▌ 核心原理/架构拆解**

星型架构，Gateway 是唯一控制平面：一个 Node 守护进程监听 `ws://127.0.0.1:18789`，帧格式分 req、res、event 三类，负责会话管理、渠道路由、cron、webhook 与配置热重载，配置写在 `~/.openclaw/openclaw.json`（JSON5）。渠道层把各平台 SDK 包成统一适配：WhatsApp 走 Baileys、Telegram 走 grammY、Slack 走 Bolt、Discord 走 discord.js、iMessage 走 BlueBubbles、Signal 走 signal-cli；私聊策略分 pairing、allowlist、open、disabled 四档，陌生人先拿配对码等审批。路由层按「Agent + 工作区 + 发送者」切隔离会话，群聊可设 @ 触发或 always-on。运行时那段链路很长：解析模型与供应商、轮换鉴权配置、抢并发 lane 防止同一会话重复跑、修复孤儿工具调用、按沙箱与白名单裁剪工具、拼 system prompt（把 SOUL.md、技能摘要、记忆检索说明、工作区路径塞进去）、触发插件钩子、流式调用模型并就地执行工具、最后归一化错误与媒体指令。上下文有三层护栏：按四字符一 token 估算并在 75% 余量处截断旧工具结果、40 万字符硬上限按比例分配、实在压不下才压缩历史。记忆是「Markdown 为源、SQLite 为索引」：源文件是 MEMORY.md 与按日期命名的日志，索引用 sqlite-vec 走向量、FTS5 走 BM25，按 0.7 与 0.3 融合，可选时间衰减与 MMR 去重；检索不被动注入，而是暴露成 memory_search、memory_get 两个工具让模型自己查。技能是纯 Markdown 加 YAML 的 SKILL.md，每轮只把名字与描述注入（上限 150 个、3 万字符），模型觉得相关再读全文，这是典型的渐进披露；ClawHub 是它的技能注册表，chokidar 250 毫秒热加载。另有独立进程的 Canvas（18793 端口）承载 Agent 可编辑的画布，设备节点通过同一 WebSocket 暴露相机、录屏、定位；cron 心跳默认 30 分钟一次，先用廉价检查筛一遍，发现异常才调模型。

**▌ 动手验证**

```bash
curl -fsSL https://openclaw.ai/install.sh | bash
# 或从 GitHub Releases 下载 .dmg / .exe / .deb
openclaw gateway status
```

启动后 dashboard 会出二维码，用手机 WhatsApp 或 Telegram 扫码，发一句 Hello。成功标志：`~/.openclaw/agents/<id>/sessions/*.jsonl` 出现会话记录；换一个渠道再发消息，上下文仍然接得上；杀掉进程重启，昨天说过的事它还记着，因为已经写进 memory/YYYY-MM-DD.md。想验证沙箱，把非主会话的 `sandbox.mode` 设为 non-main，再让群里的机器人执行 `ls /`，它应该在容器里跑而不是在宿主机。

**▌ 对比选型**

| 维度 | OpenClaw | SaaS 助理 | 自拼 bot 框架 |
|---|---|---|---|
| 数据位置 | 本机 / 自建服务器 | 厂商云 | 自建 |
| 渠道覆盖 | 十余个统一网关 | 单一 App | 逐个对接 |
| 记忆机制 | Markdown + 混合检索 | 厂商黑箱 | 需自建 |
| 运维成本 | 要自己养进程 | 零 | 高 |

选型建议：想要一个「在哪个聊天软件里都能找到、且记得住事」的私人助理，它是目前最完整的开源答案；要在同一网关上做敌对多租户隔离、要企业级 SLA 与合规背书，它不是为这个设计的——CNBC 与 Guardian 都报道过安全专家对它快速普及的担忧，默认的 pairing 与沙箱别关。只想要编码能力，Orca 那类工具更对口，不必上这么重的一套。

🔗 **信息来源：** OpenClaw 官方文档《What is OpenClaw?》（2026-12）/ 微信公众号《解读 OpenClaw：一个开源的个人 AI 助手平台》（2026-12）/ Awesome-OpenClaw 开发者指南（2026-12）/ OpenClaw 参考架构文档（2026-11）

---

### 5. 【MiroFish拆解：把舆情推演做成几千个Agent的平行世界沙盘】（⭐⭐⭐ 约 8.7 万 Stars）

> 📍 **导语**：预测舆情走向的传统做法是找专家开一天会。MiroFish 换个思路：把种子材料喂进去，生成几千个有独立人格与长期记忆的 Agent，让它们在一个平行社交平台里吵上几十轮，再把涌现出来的结果写成报告。

**▌ 它是什么？**

666ghj/MiroFish，版本 v0.1.0，约 8.7 万 Stars，获得盛大集团的战略支持与孵化，仿真引擎基于 CAMEL-AI 的 OASIS（Open Agent Social Interaction Simulations）。中文 README 把它定位成「简洁通用的群体智能引擎，预测万物」：宏观上做决策者的预演实验室，让政策与公关在零风险环境里试错；微观上做个人用户的创意沙盘，推演小说结局或者单纯探索脑洞。两个公开演示很有代表性：一是拿微舆 BettaFish 生成的《武大舆情报告》做热点舆情推演，二是基于《红楼梦》前八十回数十万字预测失传结局。

**▌ 它解决了什么问题？**

Before：舆情与政策推演依赖专家德尔菲法，样本少、过程不可复现、变量一改就要全部重来；想知道「如果平台封了这三个账号会怎样」，只能靠经验猜；小说结局、金融信号这类开放问题更是拍脑袋。After：上传一份报告或一段文本，用自然语言描述预测需求，系统返回一份详尽报告加一个可交互的数字世界；你可以在上帝视角注入变量——删帖、辟谣、头部账号发声——再跑一遍，两条时间线对比着看；还能直接点开世界里任意一个 Agent，问它「你为什么转发这条」，把黑箱结论变成可追问的证词。

**▌ 核心原理/架构拆解**

流程分五段。第一段图谱构建：从种子材料抽取现实实体，注入个体与群体记忆，建 GraphRAG 作为世界的知识底座。第二段环境搭建：做实体关系抽取、生成人设、把仿真参数注入每个 Agent 的配置，这一步决定了几千个 Agent 是「一群复读机」还是「一群有立场的路人」。第三段开始模拟：双平台并行跑两套信息流（对应不同社交产品的传播机制），自动解析预测需求，并动态更新时序记忆，让 Agent 记得住昨天谁骂过它。第四段报告生成：ReportAgent 带一套工具集，能对模拟后的环境做检索、统计与追问，而不是把日志贴进提示词。第五段深度互动：与任意 Agent 对话，或与 ReportAgent 对话。记忆层用 Zep Cloud，官方说免费月度额度够简单场景使用。工程上是典型前后端分离：backend 用 Python，frontend 用 Node，`npm run setup:all` 一次装完根目录、前端与后端依赖，`npm run dev` 同时起 5001 的后端与 3000 的前端；模型走 OpenAI SDK 兼容格式，README 推荐阿里百炼的 qwen-plus。

**▌ 动手验证**

```bash
cp .env.example .env      # 填 LLM_API_KEY、LLM_BASE_URL、LLM_MODEL_NAME、ZEP_API_KEY
npm run setup:all
npm run dev               # 前端 3000，后端 5001
```

打开 localhost:3000，先喂一份短报告。成功标志：图谱页出现实体节点与关系边；模拟页两套信息流开始滚动，Agent 之间出现转发与反驳；跑完后报告里能引用具体某条模拟发言作为证据。README 特意警告消耗很大，第一次把轮次控制在 40 以内，否则一个下午能把额度烧穿。

**▌ 对比选型**

| 维度 | MiroFish | 原生 OASIS | Stanford Generative Agents |
|---|---|---|---|
| 开箱程度 | 端到端，带 UI 与报告 | 库，要自己写场景 | 研究代码，小镇 25 人 |
| 规模 | 数千 Agent | 取决于配置 | 数十人 |
| 记忆 | Zep + GraphRAG | 需自建 | 向量检索 |
| 输出 | 报告 + 可交互世界 | 原始日志 | 观察日记 |

选型建议：要做严肃预测，先接受它的输出是「情景」而非「概率」，没有校准曲线也没有置信区间，适合当压力测试而不是算命；要做创意推演或教学演示，它的交互性是同类里最好的。若你只需要舆情采集与分析、不需要推演，BettaFish 那一层就够，不必上整套仿真。

🔗 **信息来源：** GitHub 666ghj/MiroFish README（2026-12）/ Gitee 镜像仓库结构（2026-12）/ Hugging Face 镜像页（2026-11）/ B 站武大舆情推演演示视频（2026-11）

---

### 6. 【agency-agents拆解：232个Markdown角色编译成12种宿主的AI公司编制】（⭐⭐⭐ 约 17.2 万 Stars）

> 📍 **导语**：232 个 Markdown 文件、17 个部门、两个脚本编译成十几种宿主格式——这不是框架，是把「一家公司的人事编制」变成可以用 git 管理的提示词资产。

**▌ 它是什么？**

msitarzewski/agency-agents，Shell 为主，MIT 协议，约 17.2 万 Stars、2.8 万 Fork，2025 年 10 月 13 日创建，起点是一个 Reddit 帖子，迭代几个月后长成了现在这个样子。核心资产不是代码，而是 16 个目录下的 Markdown：每个文件定义一个 AI 角色的完整人设——身份、性格、使命、硬规则、工作流、交付模板、成功指标、沟通风格，文件头带 YAML frontmatter。角色按部门分：Marketing 约 36 个（含 TikTok、小红书、直播电商等渠道专才），Engineering 约 33 个（Backend Architect、Solidity 工程师之类），Specialized 是约 53 个跨域角色的兜底部门，2026 年 6 月还新增了 GIS 部门，说明这个库仍在长。

**▌ 它解决了什么问题？**

Before：每次想让 AI 扮演「资深前端」，都要重写几百字约束，团队五个人写出五套，输出风格自然漂移；好不容易调好的一段提示词留在聊天记录里，既没法 review 也没法回滚，换个人接手就失传。After：把 frontend-developer.md 装进 `~/.claude/agents/`，一句「activate Frontend Developer mode」就固定了行为；角色文件进 git，改人设走 PR，谁把「不要用 any」删了在 diff 里一目了然；换宿主不用重写，跑一遍 convert.sh 重新编译即可。

**▌ 核心原理/架构拆解**

它是一条「一源多目标」的编译流水线，分三层。源层是唯一事实：各部门目录下的 Markdown，加上 divisions.json（部门集合、图标、品牌色）与 tools.json（工具集合、安装契约、渲染格式）。编译层是 `scripts/convert.sh`，按 format 把同一份人设渲染成不同宿主认的形状——identity 原文、codex-toml、gemini-md、cursor-mdc、aider-conventions、windsurf-rules、skill-md、hermes-router-plugin，产物落在 integrations/ 下；这个目录被 `check-divisions.sh` 通过 NON_DIVISION_DIRS 排除，不会被误当成一个新部门。投递层是 `scripts/install.sh`：自动探测机器上装了哪些工具，确认目的地与作用域（user 级还是 project 级），并拒绝覆盖用户自有文件。宿主层各读各的原生格式：Claude Code 读 `~/.claude/agents/{slug}.md`，Cursor 读 .mdc 规则，Aider 把全部角色编译成单个 CONVENTIONS.md，Codex 用 TOML。这套设计的价值在于「人设是源码，格式是构建产物」，跟前端把 TS 编译成 JS 是同一个思路。

**▌ 动手验证**

```bash
git clone https://github.com/msitarzewski/agency-agents.git
cd agency-agents
./scripts/install.sh                                  # 交互式，选工具与部门
./scripts/install.sh --tool cursor --division engineering,security
cp engineering/*.md ~/.claude/agents/                 # 或手工只装一个部门
```

成功标志：宿主里能看到新角色（Claude Code 用 `/agents` 查看）；激活后同一个问题，回答会带上该角色文件里定义的交付模板与成功指标，而不是泛泛而谈；改一行角色文件里的硬规则，重新安装后行为随之改变。

**▌ 对比选型**

| 维度 | agency-agents | anthropics/skills | agentic-awesome-skills |
|---|---|---|---|
| 资产类型 | 角色人设与交付标准 | 能力与工具封装 | 技能目录与发现 |
| 解决 | 「谁来做、按什么标准交」 | 「会不会做这件事」 | 「去哪找工具」 |
| 形态 | Markdown + 编译脚本 | Skill 包 | 索引 + 本地发现 |
| 风险 | 人设质量参差 | 依赖模型能力 | 技能良莠不齐 |

选型建议：缺的是「专业岗位的行为规范」，选它；缺的是「让 Agent 会处理 PDF、会画图」，选 anthropics/skills；缺的是「在几千个技能里找到对的那个」，选 agentic-awesome-skills。要清醒的是它只是角色库不是运行时，装上不会自动变强，232 个角色里真正能用的可能只有十几个，得按自己的业务挑，别一口气全装——上下文里塞 200 个人设，只会让 Agent 谁都不像。另外它的人设是「一次性写就、长期复用」的资产，上游更新不会自动进你的仓库，建议 fork 之后按季度对齐一次，把官方新增的角色挑进来，自己改过的部分用分支维护，否则半年后你会发现本地版本和上游已经完全说不到一起。

🔗 **信息来源：** GhTrends 项目拆解（2026-12）/ 智码视界《282 个专业角色编译成 17 种格式》工程化拆解（2026-11）/ 腾讯云开发者社区转载（2026-11）/ gitofanton.com 仓库数据页（2026-11-27）
