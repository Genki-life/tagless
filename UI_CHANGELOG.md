# UI 增量更新日志（UI Changelog）

> 本文档面向开发人员，记录自上次构建基线以来每次 UI、素材、动效与交互 Bug 修复的精确增量。  
> **在线预览**：https://genki-life.github.io/tagless/ ｜ **仓库地址**：https://github.com/Genki-life/tagless

---

## 增量批次 #2：全屏弧形发布选择器升级（2026-12-09）

- **对比基线 Commit**：`bce0ed8`
- **涉及文件**：`src/components/PublishArcPicker.tsx`、`src/App.tsx`、`src/components/PanoramaView.tsx`、`public/stickers/pub-wish.png`、`public/stickers/pub-pk.png`、`public/stickers/pub-receipt.png`、`public/stickers/pub-party.png`
- **改动摘要**：
  1. **全屏模糊蒙层 + 全屏弧形轨道**：将原右下角 1/4 小扇形升级为全屏 `bg-[#F7F7FA]/54 backdrop-blur-[14px]` 模糊蒙层 + 贯穿全屏高度的左侧大弧线轨道（`R = 455`），大幅提升拇指上下滑动的操作空间。
  2. **当前选中项居中水平高亮**：当前聚焦的发布类型（`求拆 / 准`、`选哪个 PK`、`离谱旧账单`、`拔草炸弹房`）始终停留在屏幕垂直正中（`y = 50%`、`0deg` 水平），配 `78px` 白色悬浮胶囊、`104×104px` 大屏占比定制 3D 圆形图标（未选中态保持 `0.92` 大比例且柔和降饱和，居中聚焦态全彩高亮，紧凑 `15.8°` 弧线间距）与无底色线条箭头；**去除循环重复展示**，仅展示 4 个独立选项并带边缘橡皮筋回弹，支持非居中项点击自动回正、居中项二次点击进入及 `320ms` 滑动防误触。
  3. **关闭 `×` 按钮移至屏幕中间右侧**：放大至 `54×54px` 固定在 `right-3.5 top-1/2 -translate-y-1/2`，单手拇指触达更顺手。
  4. **底部导航栏选中态改黑色系**：底部液态玻璃导航栏选中态文字与图标由蓝紫色 `#5358D6` 调整为纯黑 `#0D0E12`（未选中态同步调整为 `#646A78` 以拉开层次）。

---

## 增量批次 #1：`70a81a2` → `bce0ed8`（2026-12-09）

- **对比基线 Commit**：`70a81a2`（开发已构建版本）
- **当前最新 Commit**：`bce0ed8`（共 9 个增量提交）
- **GitHub 一键看全量 Diff**：https://github.com/Genki-life/tagless/compare/70a81a2...bce0ed8
- **本地增量命令**：
  ```bash
  git pull origin main
  git diff 70a81a2..bce0ed8 --stat
  ```
- **合入风险评估**：**低风险（纯 UI / 素材 / 动效 / 局部交互修复）** — 无新增第三方依赖，无 `types.ts` 数据结构破坏性变更，无业务逻辑回调签名变更。

---

### 一、本次涉及文件清单（共 10 个文件）

#### 1. 新增 / 替换静态图片素材（3 个 PNG，均已做透明背景处理）
| 文件路径 | 变更类型 | 说明 |
| :--- | :--- | :--- |
| `public/stickers/headphones.png` | **新增** | 02 心愿单头戴降噪耳机透明实拍图（替换原 SVG 耳机，头梁镂空可透出背景字） |
| `public/stickers/appliances.png` | **替换** | 01 每日深潜商品图替换为薄荷绿复古烤面包机透明实拍图 |
| `public/stickers/party.png` | **新增** | 05 拔草炸弹房透明抠图插画（替换原 SVG 炸弹，顶部火花边缘已做透明柔化） |

#### 2. 代码文件改动（7 个文件）
| 文件路径 | 改动性质 | 核心变更摘要 |
| :--- | :--- | :--- |
| `index.html` | 文案 | `<title>` 由 `潜流 DeepChoice` 改为 `拆签 Tagless` |
| `src/App.tsx` | 标题 + Bug 修复 | ① 桌面顶栏品牌名改为 `拆签 Tagless`；② `<FeedView>` 改为 `absolute inset-0` 常驻挂载，切换 Tab 时仅切换 `visible/invisible`，彻底解决切回探索页首卡抖动与自动滑屏问题 |
| `src/components/FeedView.tsx` | 布局 + PK 重构 + Bug 修复 | ① 卡片上半区重构为 **3 层 Z-axis 绝对定位叠层**（`z-0` 渐变背景字 / `z-10` 80–85% 放大商品压字 / `z-20` 悬浮胶囊）；② 03 PK 卡片改为单张富士相机大图 + 相机与绿浪之间的**横向一体化 A/B 对比条**，底部按钮顺序修正为 **左 `选 A` / 右 `选 B`**；③ 移除滚动容器静态 `scroll-smooth` 并用 `useLayoutEffect` 同步还原滚动位置 |
| `src/components/StickerArt.tsx` | 素材 + 尺寸 | 接入 `headphones.png`、`appliances.png`、`party.png`，主卡商品放大至 `280px–296px`（卡片宽度的 80%–85%），底部保持柔和椭圆形接触投影 `FloorShadow` |
| `src/utils/cardTheme.ts` | 配色与水印词 | 占位水印英文词替换为品类匹配词：`Living`（98px）/ `Audio`（100px）/ `Optics`（94px）/ `Bills`（106px）/ `Party`（100px），纵向淡出渐变调整为 `0.28 → 0.04` |
| `src/data/seedData.ts` | 种子数据 | 同步各卡片 `watermark` 字段为 `Living / Audio / Optics / Bills / Party` |
| `src/components/DetailModal.tsx` | 动效 + 标题 | ① 顶部居中字标改为 `拆签.`；② 退出二级页时为背景、水印、商品、左右参数/仪表盘与底部波浪绑定镜像反向退出动画（`330ms` 后卸载） |
| `src/index.css` | CSS 关键帧 | 新增 6 组二级页镜像反向退出关键帧：`.animate-lumo-backdrop-out`、`.animate-lumo-hero-out`、`.animate-lumo-watermark-out`、`.animate-lumo-side-left-out`、`.animate-lumo-side-right-out`、`.animate-lumo-wave-out` |

*(注：同期还在仓库根目录新增了产品需求说明文档 `PRD.md`，不影响前端构建。)*

---

### 二、功能与视觉变更明细

1. **商品图实拍化与透明抠图（`b584d99`、`d29e2bf`）**
   - 01 小家电、02 降噪耳机、05 拔草炸弹房均已替换为高清透明 PNG，并统一在 `StickerArt.tsx` 中渲染。
2. **卡片上半区 3 层绝对定位叠层与视觉重心微调（`fb6157f`、`62391c8`）**
   - 取消上半区 `flex-col` 顺序堆叠，改为相对定位容器内 `z-0` 出血渐变字（`top: 25%`）→ `z-10` 放大至 80%–85% 宽度的商品贴底对齐（距波浪 `16px`，实打实压住背景字母 50%+）→ `z-20` 左上/右上绝对悬浮胶囊；底部波浪色块内边距增至 `pt-5 pb-6`。
3. **背景水印英文词替换为品类词（`82ae861`）**
   - `Indigo / Rhubarb / Fresh / Passion` → `Living / Audio / Optics / Bills`，并按字符宽度微调了字号保证视觉宽度一致。
4. **03「选哪个 PK」卡片重构（`4c1d3e8`、`714bcf8`）**
   - 移除右侧白卡与黑底 `VS` 徽章，回归单张富士相机居中大图；
   - 在相机与绿色波浪之间（`bottom: 14px`，宽 `90%`）新增横向一体化毛玻璃对比条（左 `A · 买二手 ¥3,299` ｜ 右 `B · 租周末 ¥479`，单行截断防溢出）；
   - 底部波浪副标精简为 `29人正在PK`；
   - 底部等权按钮修正为 **左 `选 A` / 右 `选 B`**（对应 `buy` / `skip` 立场）。
5. **二级页镜像反向退出转场动效 + 品牌标题更新（`252ed76`）**
   - 退出 `DetailModal` 时播放与进入完全对称的反向编排动效；
   - 网页 `<title>`、桌面顶栏及二级页字标统一更新为 `拆签 Tagless` / `拆签.`。
6. **修复切回探索页自动滑屏与首卡抖动 Bug（`252ed76`、`bce0ed8`）**
   - `<FeedView>` 改为全屏尺寸常驻挂载（不卸载、不改变高度），移除静态 `scroll-smooth`，从「消息 / 我的」切回「探索」零重排、零抖动。

---

### 三、按 Commit 逐条索引（方便 `git cherry-pick`）

| Commit | 类型 | 说明 |
| :--- | :--- | :--- |
| `b584d99` | feat | 替换耳机与小家电透明实拍 PNG（并新增 `PRD.md`） |
| `fb6157f` | feat | 卡片上半区重构为 3 层 Z-axis 绝对定位叠层 |
| `62391c8` | feat | 商品放大至 82% 贴底对齐、水印下移至 25%、微调波浪高度 |
| `82ae861` | feat | 背景水印词替换为 `Living / Audio / Optics / Bills` |
| `252ed76` | fix | 修复探索页返回滑屏 + 新增二级页反向退出动画 + 标题改为 `拆签 Tagless` |
| `4c1d3e8` | feat | 03 PK 重构为单图 + 修正底部按钮为左 `选 A` / 右 `选 B` |
| `714bcf8` | feat | PK A/B 选项合并为相机与波浪之间的横向一体化对比条 |
| `d29e2bf` | feat | 替换拔草炸弹房透明抠图插画 |
| `bce0ed8` | fix | `<FeedView>` 常驻挂载消除切回探索页时的首卡抖动 |
