# 组件使用参考

[返回README](../../README.zh-CN.md)

## 安装到 Tistory

1. 打开[安装助手](https://pixel-visitor-village.pages.dev/install.html)，输入博客地址，选择初始主题，然后复制代码。
2. 备份当前皮肤。在 Tistory 管理页面打开 **꾸미기 → 스킨 편집 → HTML 편집**（外观 → 编辑皮肤 → 编辑 HTML）。
3. 将代码粘贴到希望显示村庄的位置并保存。在实际博客中检查访客数和手机布局。

安装助手会生成嵌入代码和博客管理页面链接。**博客所有者需要在首次安装时手动将代码粘贴到皮肤中。**

如需手动安装，可使用：

```html
<script
  type="module"
  src="https://pixel-visitor-village.pages.dev/widget/visitor-village.js"
></script>

<visitor-village
  count="[##_count_today_##]"
  illustrated
  season="christmas"
  style="display: block; width: 100%; height: 420px;"
></visitor-village>
```

`illustrated` 显示与安装预览相同的季节画面。新代码默认包含此属性，删除后使用原有场景。

默认启用季节效果和当日访问数增加时的短暂闪光。设置 `effects="off"` 可关闭；减少动态效果设置会自动隐藏这些装饰。初次显示、数值减少或日期变化不会触发闪光。

Tistory 会在**皮肤 HTML 内**将 `[##_count_today_##]` 替换为今天的访客数。不支持将其放入外部 JavaScript 文件或普通文章正文。若发布后的页面仍保留该占位符，请检查代码在皮肤中的插入位置。使用 Tistory 自动手机皮肤时，还需确认是否要单独安装。

公开部署和跨来源加载组件已验证。**在实际 Tistory 账号皮肤中的安装仍待验证。**详细步骤见[部署与安装指南（韩语）](../../docs/features/visitor-village/deployment.md)。

## 工作原理

组件使用 Tistory 生成页面时提供的访客数，无需额外的访客统计服务器或数据库。

[![带有标志和数据流的架构图](../../docs/assets/architecture/architecture-en.png)](../../docs/assets/architecture/architecture-en.svg)

<details>
<summary>架构文字版</summary>

```mermaid
flowchart TD
    T["Tistory 皮肤 HTML<br/>今天的访客数"] -->|count 属性| W["visitor-village<br/>输入校验与生命周期"]
    V["Cloudflare Pages 静态托管<br/>visitor-village.js"] -->|ES 模块| W
    W --> M["VillageModel + SocialModel<br/>角色数量与移动计算"]
    M --> R["PixiJS 渲染器<br/>通过 WebGL 绘制村庄"]
    A["季节像素画<br/>树木 PNG 与 Canvas 图像"] --> R
    R --> C["Shadow DOM 内的 Canvas<br/>博客中的指定区域"]
```

</details>

| 职责 | 技术与源码 |
| --- | --- |
| 嵌入与样式隔离 | Web Components、Shadow DOM — [visitor-village.ts](../../src/visitor-village.ts) |
| 输入校验与移动计算 | TypeScript — [model.ts](../../src/model.ts) |
| 画面渲染 | PixiJS 8、WebGL — [renderer.ts](../../src/renderer.ts) |
| 树木与Tistory纪念碑 | 五种季节PNG和Canvas备用图像 — [village-art.ts](../../src/village-art.ts)、[art.ts](../../src/art.ts) |
| 场景与布局 | 地面、房屋和道具的共享图集 — [environment.ts](../../src/environment.ts)、[environment-layout.ts](../../src/environment-layout.ts)、[pixel-art.ts](../../src/pixel-art.ts) |
| 角色与动作 | 原创 RGBA 像素帧和共享图集 — [characters.ts](../../src/characters.ts)、[character-motion.ts](../../src/character-motion.ts) |
| 安装代码生成 | 在浏览器内规范化地址并生成代码 — [install-model.ts](../../src/install-model.ts) |
| 构建与托管 | Vite、Cloudflare Pages — [vite.widget.config.ts](../../vite.widget.config.ts)、[wrangler.jsonc](../../wrangler.jsonc)、[_headers](../../public/_headers) |

<details>
<summary>仓库结构</summary>

```text
pixel-visitor-village/
├── README.md / README.en.md / README.ja.md / README.zh-CN.md
├── index.html / install.html   # 演示与安装助手
├── src/                       # 组件、模型、渲染器、图像和安装助手
├── tests/widget.spec.ts        # 浏览器集成测试
├── examples/                  # Tistory 嵌入代码
├── public/embed-example.html  # 独立页面嵌入示例
├── public/_headers / 404.html # Pages 响应头与不存在路径的处理
├── wrangler.jsonc             # Pages 项目与输出配置
├── assets/concepts/           # 树木原始方案与生成记录
└── docs/
    ├── assets/                # 实际组件截图
    └── features/visitor-village/ # 需求、设计、任务与评审记录
```

</details>

## 组件配置

| 属性 | 默认值 | 行为 |
| --- | --- | --- |
| `count` | `0` | 0 到 5,000 的整数，也接受 `1,234` 这样的规范千位分隔格式。无效或超出范围的输入会报告错误，并保留上一次有效状态。 |
| `season` | `christmas` | `christmas`、`spring`、`summer`、`autumn`、`winter`。无效值会保留当前季节。 |
| `paused` | 无 | 只要属性存在就会暂停，包括 `paused="false"`。恢复播放时需移除该属性。 |
| `glow` | 开启 | 设为 `glow="false"` 可关闭圣诞树的辉光效果，图片中原有的灯泡颜色仍会保留。 闪烁的灯泡会随今日访客数从4个增加到最多16个。 |
| `holiday` | 开启 | 使用 `christmas` 时，按韩国时间在12月26至31日显示新年倒计时，1月1日显示年份、小型烟花和生肖装饰（2027年为羊）。设为 `holiday="off"` 可关闭。 |
| `refresh-interval` | `0` | 可选检查间隔（秒）。`0` 为关闭，支持 `60` 至 `3600` 的整数。无效值会保留上一次有效设置。 |

## 访客数木牌与可选更新

小木牌会从上方落下，显示今天的访客数。增加时显示差值，例如“今日访问 13 (+3)”（组件目前使用韩语标签）。数值相同不会重复通知，韩国时间跨日后的数值也不会被当作新访客。组件内没有 GitHub 链接，点击村庄不会跳转至外部页面。在 interactive 模式下可点击角色打招呼，并保留手机滚动。

自动检查**默认关闭**。可在现有标签中添加 `refresh-interval="60"`，或在安装助手中勾选每分钟检查。使用 `refresh-interval="0"` 可关闭。组件仅在可见时读取当前博客同源的首页 HTML。首页必须包含访客数有效的组件，若有多个组件，其数值必须一致。读取的页面不会执行脚本或加载图片。同一文档中可见的组件共享一次请求；失败时保留最后有效状态，并延长重试间隔。

这是一项定期检查每日统计的功能，不会接收每位访客到达的事件。Tistory 的统计延迟以及重复读取 HTML 是否影响统计，**尚未验证**。请了解这一限制后再启用。木牌、仓库链接和更新选项已包含在公开组件中。已安装的博客可能会将旧模块缓存最多 5 分钟。


<details>
<summary>JavaScript API 与事件</summary>

`visitorCount`、`season`、`ready` 和 `motionReduced` 为只读属性。`getVisitors()` 返回 `{ id, x, y }` 数组的副本。

| 事件 | `detail` |
| --- | --- |
| `village-ready` | `{ count, season, paused }` |
| `village-change` | `{ count, season, paused }` |
| `village-error` | `{ attribute, message }` |

事件设置了 `bubbles: true` 和 `composed: true`。报告的 `paused` 状态也包含系统减少动态效果的设置。完整说明见[公开 API 约定（韩语）](../../docs/features/visitor-village/design.md#첫-버전-공개-계약)。

</details>

## 本地开发

使用 **Node.js 22.12 或更高版本**、**pnpm 10**，以及用于浏览器测试的 **Google Chrome**。

```bash
pnpm install
pnpm dev --port 5174
```

开发地址：<http://127.0.0.1:5174/>

```bash
pnpm test       # 输入、模型与安装代码的单元测试
pnpm typecheck  # TypeScript 类型检查
pnpm build     # 类型检查后构建演示与独立组件
pnpm test:e2e  # 在 Chrome 中验证构建结果
pnpm preview   # http://127.0.0.1:4178/
```

演示和安装助手输出到 `dist/`，独立 ES 模块输出到 `dist/widget/visitor-village.js`。模块包含 PixiJS、内部样式和树木图片。可在预览服务器的 `/examples/blog.html` / `/embed-example.html` 中检查独立页面嵌入效果。

浏览器测试以无头模式运行已安装的 Chrome，手机测试使用模拟环境。若未安装 Chrome，请先安装，或调整 [playwright.config.ts](../../playwright.config.ts) 中的 `channel`。

自行托管时需要使用 HTTPS，并允许跨来源加载组件模块。`public/_headers` 为 `/widget/*` 添加 CORS 和五分钟缓存及重新验证响应头。部署使用 Wrangler Direct Upload，尚未配置 GitHub 自动部署。配置和验证记录见[部署指南（韩语）](../../docs/features/visitor-village/deployment.md)。

## 当前范围

- **访客数：** 使用打开页面时传入的今日访客数，不代表同时在线人数或具体访客身份。
- **渲染：** 需要 WebGL，尚未实现 Canvas 2D 回退渲染器。
- **树木装饰：** 支持季节主题和圣诞树辉光控制。圣诞装饰位于同一张 PNG 中，不支持单独编辑。
- **验证：** 已验证公开部署与跨来源嵌入，实际 Tistory 皮肤安装和手机真机测试仍待完成。
- **许可证：** 本仓库尚未确定分发许可证。

## 文档与素材

以下详细文档为韩语。

| 文档 | 内容 |
| --- | --- |
| [需求](../../docs/features/visitor-village/spec.md) | 功能范围与验收标准 |
| [设计](../../docs/features/visitor-village/design.md) | 实现结构与公开约定 |
| [实施计划](../../docs/features/visitor-village/implementation-plan.md) / [进度](../../docs/features/visitor-village/tasks.md) | 工作顺序与待办事项 |
| [部署与安装](../../docs/features/visitor-village/deployment.md) | Cloudflare Pages 配置和安装验证记录 |
| [独立评审](../../docs/features/visitor-village/reviews/) | 代码和安装流程的评审记录 |
| [树木原案与生成记录](../../assets/concepts/README.md) | AI 生成的圣诞树方案及提示词 |
| [介绍视频制作信息](../../docs/features/visitor-village/intro-media.md) | 最新画面、HyperFrames编辑、视频信息和音乐许可证 |
| [截图说明](../../docs/assets/README.md) | README 图片来源与拍摄条件 |

五种季节树木和 Tistory 雕塑使用[src/assets/cozy](../../src/assets/cozy/)中的透明PNG。[制作记录](../../assets/concepts/cozy/README.md)保存生成原图和提示词。备用图案位于`src/art.ts`，场景和道具位于`src/environment.ts`，角色位于`src/characters.ts`。未使用外部游戏素材。

## 直角边框与圣诞访客

组件和演示页面改用直角边框。在圣诞主题中，原创像素圣诞老人或鲁道夫会偶尔出现，停留 5–8 秒后消失。同一时间只显示一个装饰角色，不会计入实际访客数。离开可视区域、标签页隐藏或手动暂停时，演出计时也会暂停。启用减少动态效果或切换到其他季节后隐藏。

相近的角色会偶尔停下，面对彼此挥手，再通过小图标气泡互动，然后继续行走。同时最多3对，小屏幕最多1对。这些是与真实访客身份无关的装饰效果。暂停时互动也会停止，启用减少动态效果后禁用互动。

这些改动已包含在公开组件中。
