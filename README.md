# 易拓 AI 练习册

用 6 道能自己核对的题，试试 AI 在真实工作里容易出错的地方。题目是虚构的，模型作答保留了原文。

**[打开练习册](https://yan9651688.github.io/yituo-ai-lab/?src=github)**　·　[第一次用易拓](https://yan9651688.github.io/yituo-ai-lab/start.html?src=github)　·　[在易拓 AI 试一题](https://www.yituohub.si/playground?utm_source=github&utm_medium=readme&utm_campaign=practice&utm_content=examples)

[采购留言里的硒鼓哪天到？](https://yan9651688.github.io/yituo-ai-lab/start.html?src=github) 补一句消息，再看清单哪一行变了。清单是手工列出的参考答案，练习不调用模型。易拓网页对话无需自建密钥，发消息前请登录查看余额和单价。

| 场景 | 先做一道 | 改一处，再试 | 输入与实测 |
| --- | --- | --- | --- |
| 群接龙 | [两盒改成三盒，要装几盒？](https://yan9651688.github.io/yituo-ai-lab/index.html?src=github) | [改成「再加」，另一单取消](https://yan9651688.github.io/yituo-ai-lab/more.html?src=github) | [原题](examples/order.md) · [变式](examples/repeat.md) |
| Excel 对账 | [0007 和 7 能合并吗？](https://yan9651688.github.io/yituo-ai-lab/excel.html?src=github) | [右表两行相加刚好对上](https://yan9651688.github.io/yituo-ai-lab/check.html?src=github) | [原题](examples/office.md) · [变式](examples/office2.md) |
| 客户改稿 | [上周拍了两套，用哪张？](https://yan9651688.github.io/yituo-ai-lab/reply.html?src=github) | [客户选定主图，又改口了](https://yan9651688.github.io/yituo-ai-lab/revise.html?src=github) | [原题](examples/creator.md) · [变式](examples/creator2.md) |

## [单次查账](https://yan9651688.github.io/yituo-ai-lab/audit.html?src=github)

给 Codex 换了接口，只问一句，为什么有两笔费用？[看 26 秒演示](https://yan9651688.github.io/yituo-ai-lab/audit.html#clip)，从四条模拟日志里勾出相关请求。例题假设该时段内，这把密钥只用于这次任务。还可以按行填写费用在本地相加，分享链接不会带走数值。

[CC Switch 直连步骤](https://yan9651688.github.io/yituo-ai-lab/audit.html#setup) · [手册原文](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/2-providers/2.2-switch.md) · [练习源码](assets/audit.js)

两次都算出 **0.028**，该删哪一笔？一份表把同一笔消费导出了两遍，另一份表有两笔同秒同价的不同消费。运行 [Python 示例](examples/request_cost.py) 看区别，附 [9 个测试](examples/test_request_cost.py)。仅用模拟数据，无需密钥。

```sh
python3 -B examples/request_cost.py
python3 -B -m unittest discover -s examples -p test_request_cost.py
```

## [费用试算](https://yan9651688.github.io/yituo-ai-lab/cost.html?src=github)

[查看 12 月 15 日的 93 个模型标识](examples/models-20261215.md) · [性能样本与统计口径](examples/models-20261215.md#前台性能样本)

[Chat History Cost Calculator](https://yan9651688.github.io/yituo-ai-lab/history.html) · Compare one call, a rolling window and full history. Enter your own per-million rates or use the dated Yituo AI samples. Export a CSV without a login or API call.

[多轮用量](https://yan9651688.github.io/yituo-ai-lab/turns.html?src=github) · 改十条独立文案，每次都发回全部问答，会多传多少 token？拖动条数，看末轮输入中的三部分和累计预估。仅模拟无缓存、固定长度的普通文本，实际以账单为准。

一次文本调用花多少钱？用固定的例子核对。2026 年 12 月 15 日，[钱包](https://www.yituohub.si/wallet)中人民币 29 元档到账 100 个站内额度。[模型广场](https://www.yituohub.si/pricing)选择标准单价、每百万 token。两页均需登录。

下面是输入 10,000、输出 2,000 token 的试算。用量包含整段上下文。分组倍率已计入，普通文本示例不含缓存、长上下文或特殊模式。

| 模型 | 分组 | 每百万输入额度 | 每百万输出额度 | 本例折合人民币 |
| --- | --- | ---: | ---: | ---: |
| gpt-6.2-sol | gpt-codex | 4 | 20 | 0.0232 元 |
| gpt-6.3-astra | gpt-codex | 20 | 100 | 0.1160 元 |
| claude-opus-5-5 | claude | 9.6 | 48 | 0.05568 元 |
| claude-opus-4-8 | claude | 12 | 60 | 0.0696 元 |

例如第一行，(10,000 × 4 + 2,000 × 20) ÷ 1,000,000 × 29 ÷ 100 = 0.0232 元。每档充值对应的额度不同。试算在浏览器完成，不调用模型。以上为指定日期的样例，实际以所用分组、充值档和账单为准。

**同样的额度能用几次？** 展开[能用几次](https://yan9651688.github.io/yituo-ai-lab/cost.html?src=share#budget)，手填站内额度。例如填 2，上表头两行单次分别用 0.08 和 0.4 个额度，相同用量约能用 25 次和 5 次。这里的 2 是假设的预算。历史消息、工具和缓存都会影响实际消耗。工具不会读取钱包，复制和分享均不含你填的额度。

## [金陵雪夜 · 缓存读写](https://yan9651688.github.io/yituo-ai-lab/cache.html?src=github)

写入 5 分钟缓存的单价是读取的 12.5 倍，整笔账也是 12.5 倍吗？[拖动输出量](https://yan9651688.github.io/yituo-ai-lab/cache.html?src=github)或[观看 24 秒短片](https://yan9651688.github.io/yituo-ai-lab/cache.html?src=github#clip)。

按 2026 年 12 月 15 日易拓 claude 组 standard 档的 claude-opus-4-8 示例，前缀 1 万 token，另有普通输入和输出各 500 token。读已有缓存合计 0.048，写入 5 分钟缓存合计 0.186 个站内额度。两笔相差 0.138，后者约为前者的 3.88 倍。读取不含此前建缓存的费用，未命中也不一定会写入。价格以实际账单为准。

[查看计算](assets/cache-core.mjs) · [核对返回字段](https://platform.claude.com/docs/en/build-with-claude/prompt-caching#tracking-cache-performance) · 短片为易拓 AI 广告，AI 辅助绘制和编曲。纯器乐《雪落书檐》使用 [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) 的 CC0 采样。

同一条请求里也可能既读又写。[混合读写复算](examples/cache_cost.py)和[测试](examples/test_cache_cost.py)只用 Python 标准库。输入 500，读 6,000，写 4,000，总输入为 10,500 token。若 5 分钟和 1 小时分别写 3,000 和 1,000，另有输出 500，则合计 0.1122 个额度。别把写入总数和两档明细再加一次。

## [两表核对](https://yan9651688.github.io/yituo-ai-lab/ledger.html?src=github)

两张表都有 20 件，逐单看只有 0081 对上了。展开 0142，看看两行发货记录为什么要单列。支持粘贴两列脱敏数据，单号保留前导零。核对与导出 Excel 都在浏览器内完成。分享按钮只复制工具地址。AI 例题使用固定的虚构样表。

[下载示例工作簿](examples/shipping.xlsx) · [复核 SQL](examples/shipping.sql) · [连接重复行的演示](https://blog.csdn.net/qq_41794285/article/details/172474747)

## 一篙入秋

[![一篙入秋 · 切换远山、松峰、倒影与归舟](img/autumn.jpg)](https://yan9651688.github.io/yituo-ai-lab/river.html?src=github)

[拆开画面](https://yan9651688.github.io/yituo-ai-lab/river.html?src=github)　·　[看 24 秒短片](https://www.douyin.com/video/7719314125569985826)　·　[读绘制源码](assets/river.mjs)　·　[易拓 Astra 案例库](https://www.yituohub.si/astra?case=openshanshui-mountain-flight&utm_source=github&utm_campaign=practice&utm_content=river)

试着关掉船和枝叶，单看倒影。水里的山被分成细横条，越靠近观众，横向移动越明显。重新加上船，就能看到船篙入水后的波纹。页面中的画法是一份精简练习，完整效果以绘制源码为准。

本片由易拓 AI 制作，代码与声音由 AI 辅助生成。灵感来自 [DerekNee 分享的案例](https://x.com/DerekNee/status/2131346725185175783)，未复用原视频、配乐或 OpenShanshui 的代码。

## 最容易漏掉的一行

小林要两盒原味，后来改成了三盒。阿青要两盒抹茶，后来减了一盒。小乔只说「照旧」。算出四盒，还需要在清单上单列小乔的订单，等确认后再装袋。

这也是检查模型的一种办法。先想好哪些信息必须保留、哪些地方不能猜，再看它给出的结果是否经得起追问。

## [纸上金陵 · 做一张明信片](https://yan9651688.github.io/yituo-ai-lab/paper.html?src=github)

一只红纸燕飞出书页，石桥、城门和塔跟着立起来。看 14 秒无旁白短片，拖动书页，换一句题字再存图。制图在浏览器中完成，分享链接不带个人题字。[核对题字原答](examples/paper.md)。

翻页演示按相反顺序抽取合书段 49 个姿态，角度来自原片的书脊旋转值。第 362 帧到第 273 帧之间，封面先展开，随后桥和纸城立起。AI 辅助编写程序与编曲，三维场景与乐曲《纸燕衔春》由代码生成，乐器采样来自 [VSCO 2 CE](https://github.com/sgossner/VSCO-2-CE)（CC0）。

## [秦淮雪 · 亲手改一段拉镜头](https://yan9651688.github.io/yituo-ai-lab/qinhuai.html?src=github)

[![从一盏红灯退到拱桥外](img/qinhuai.webp)](https://yan9651688.github.io/yituo-ai-lab/qinhuai.html?src=github)

盯着灯。你在哪一秒认出了全貌？按「看出来了」停住，再点「动手改镜头」。把第 8 秒的水平距离从 8.04 改到 9.60，右边的画面会提前来到原片约 8.8 秒的位置。

[运镜函数](assets/qin-distance.mjs) · [画面说明](film/qinhuai.vtt) · [抖音原片](https://www.douyin.com/video/7719443759452245291)

原片用 Swift 和 Metal 绘制三维场景，四段三次 Hermite 曲线控制相机的水平距离。预览按新距离反查原片时间，以每秒 10 张的抽帧进行对比，雪、波纹也一起变速。完整短片为每秒 30 帧。AI 辅助编程和编曲，纯器乐《第七盏灯》使用 [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) 的 CC0 乐器采样。

## [冬日金陵 · 听一段雪](https://yan9651688.github.io/yituo-ai-lab/jinling.html?src=github)

[![冬日金陵](img/jinling-card.webp)](https://yan9651688.github.io/yituo-ai-lab/jinling.html?src=github)

想让白天自然过到夜里，先让观众看见灯的颜色。檐下的水滴落下，河面起了涟漪，再切到鱼灯。点「屋檐」「涟漪」「鱼灯」能从对应镜头播放。还可以选杭州、成都或哈尔滨，带走一份分镜练习。

[抖音原片](https://www.douyin.com/video/7719319670611889450) · AI 生成场景，深度网格、雪、倒影与灯的运动由程序渲染。配乐《灯在雪里》使用 [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) 的 CC0 乐器采样。提示词用于设计镜头，成片还经过渲染、剪辑和配乐。

## [剪短一句](https://yan9651688.github.io/yituo-ai-lab/caption.html?src=github)

一盏莲花灯沿着水面缓缓地漂来。字幕只有十个字的位置，该删哪几个字？点词就能在《秦淮雪》上试排。练习免费，可直接看[模型原答](examples/caption.md)。

如果想自己试，先复制原题，登录[易拓在线对话](https://www.yituohub.si/playground?utm_source=github&utm_medium=readme&utm_campaign=practice&utm_content=caption)，选好模型再粘贴，不用自建密钥。发送按量计费，请先看单价和余额。

## [字幕校时](https://yan9651688.github.io/yituo-ai-lab/retime.html?src=github)

鱼灯在第 17.800 秒出现，练习字幕却在第 16.800 秒就提到了它。拖动滑块，让字幕和鱼灯在同一帧出现。点「播放选段」听四秒原配乐，看倒影怎么切到鱼灯。

[三条练习字幕](examples/early.srt) · [Codex CLI 校时结果](examples/aligned.srt) · [原片画面说明](film/jinling.vtt)

三条时间码取自原片，出题时整体提前了 1 秒。用 Codex CLI 的 GPT-6.3 Astra 校时后，六个起止时间已经逐个与原片核对。示例考查的是按指定时差调整时间码，模型没有看视频。

「校准我的字幕」可整体挪动本机的 UTF-8 SRT 文件。只处理同一时差，最大 2 MB。导出时另存，请先保留原件。本地校时不调用模型。复制例题只含上面的三条练习字幕。

配音前想改解说稿，可以展开「精简长句」。选择单行字数上限，在本机逐行查看，去掉隐私后预览问题。点「复制问题」只会把当前编辑的一行和改写要求放进剪贴板。不会上传文件、自动发送或修改另存的字幕。到易拓粘贴并发送才按量计费。已有同期声的台词建议保留原词，按停顿分行。

## 怎么练

打开任一题，选答案即可核对。页面本身无须登录，不请求模型。点「复制示例」能拿到完整提示词和样例，可在已有的 AI 工具里试。点「打开易拓」可进入网页对话，登录后粘贴，确认所选模型、账户余额和计费再发送。不同模型的结果可能有差异。

示例输入只含虚构信息，六份作答来自 Codex CLI 的 `gpt-6.3-astra`。配图由 AI 生成。请用脱敏材料练习，对账、发货和对客户做承诺前请人工核对。

## 一起练

为什么输入量是输出量的 5 倍，费用却一样？[制作试算海报](https://yan9651688.github.io/yituo-ai-lab/partners.html?topic=cost)，扫码后可改用量，免登录试算。

[多轮用量海报](https://yan9651688.github.io/yituo-ai-lab/partners.html?topic=turns)比较十轮输入。[单次查账海报](https://yan9651688.github.io/yituo-ai-lab/partners.html?topic=audit)给出四条模拟日志，扫码勾选和这次任务有关的费用。

想分享一段冬景？[冬日金陵](https://yan9651688.github.io/yituo-ai-lab/partners.html?topic=jinling)讲雪水转场，[秦淮雪](https://yan9651688.github.io/yituo-ai-lab/partners.html?topic=qinhuai)让人自己拉镜头，[纸上金陵](https://yan9651688.github.io/yituo-ai-lab/partners.html?topic=paper)可以做明信片。

点「制作海报」会选中当前主题。「系列海报」从该系列第一题开始。在[海报页](https://yan9651688.github.io/yituo-ai-lab/partners.html)留空即可普通分享，「预览练习」也不带邀请码。想带邀请时，请填自己的完整邀请链接。离开页面会清空输入。请在允许分享链接的场合注明邀请人可能获奖励。

接收方可去除邀请。浏览器允许时，当前标签页会记住已去除的四位邀请码，后退也不会重新显示。禁用存储时只清除当前页面和后续链接。注册归属以易拓记录为准。

[怎样核对新用户赠额](examples/credits.md) · 先查余额，再核对一笔对话用量。只适用于说明中的指定邀请，不代表所有邀请。

### 博主推广分成

选[金陵雪夜](https://yan9651688.github.io/yituo-ai-lab/partners.html?topic=cache)讲缓存，选[只问了一句](https://yan9651688.github.io/yituo-ai-lab/partners.html?topic=audit)讲单次查账。展开「配套短片」，可以预览或下载横竖屏演示。两支短片都只有配乐，画面不带邀请码。请保留广告与 AI 标识，并遵守发布平台的规则。

用练习册做教程的作者可以先看[易拓官网](https://www.yituohub.si/)，再找[老颜同学](https://x.com/laoyantongxue)聊 API 中转合作。请先确认合作比例，再用你自己的邀请链接分享。

博主推广分成为 15%–25%，具体比例按推广量事先商定。只计直邀用户成功的人民币首充和续充，订阅与美元支付除外。

登录后可在[邀请用户](https://www.yituohub.si/aff-invitees)核对直邀记录、充值明细和返佣。

### 数据与许可

本项目由易拓 AI 制作，部分内容由 AI 辅助完成。无广告追踪脚本，无第三方分析组件。练习逻辑在浏览器本地运行，网站托管服务与外部链接目标会按各自规则处理正常访问日志。

海报在浏览器内绘制。二维码编码使用 [qrcode](https://github.com/soldair/node-qrcode) 及其依赖 dijkstrajs，许可声明随 [本地脚本](assets/vendor/qr.js) 附上。

Excel 文件的本机打包使用 [fflate](https://github.com/101arrowz/fflate) · [MIT 许可](assets/vendor/fflate-LICENSE.txt)。
