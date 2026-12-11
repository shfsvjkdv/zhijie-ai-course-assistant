# 知阶：面向《人工智能导论》的可解释学习助手

“知阶”是一个纯前端、可离线复现的 AI 课程学习网站。它围绕《人工智能导论》的 18 个知识条目，把证据检索、学习路径规划、自测反馈、知识图谱和日历导出串成一条学习闭环。项目不依赖外部大模型 API，不上传学习记录，适合课程演示、算法复现和二次开发。

> 本系统的问答采用 BM25 可解释检索、证据呈现与低相关度拒答，不是生成式 RAG，也不会把检索得分解释为答案正确概率。

## 功能概览

- **学习台**：展示学习目标、最近提问、复习进度和知识图谱入口。
- **智能问答**：返回前三名候选、匹配强度、命中术语、证据片段和来源；无关问题明确拒答。
- **学习路径**：按目标、基础、每周分钟数和周数生成计划，递归补齐先修知识，结合错题加权和难度适配，并导出 ICS 日历。
- **自测复习**：提交答案后展示解析、错题与掌握度；错题会影响后续路径排序。
- **知识库**：支持分类与关键词筛选，查看摘要、讲解、实例、常见误区、来源和自测题。
- **知识图谱**：Canvas 绘制分类、节点与先修关系，支持点选、拖动、键盘替代选择和减少动态效果适配。
- **本地持久化**：学习记录、勾选状态和自测反馈保存在浏览器 localStorage。
- **PWA**：提供应用清单、图标和 Service Worker；受控页面缓存完成后可离线重开首页。

## 技术栈

- Node.js 20、React 19、TypeScript 5.9、Vite 7
- 原生响应式 CSS、OKLCH 设计令牌、Lucide 图标
- Vitest 单元测试、Playwright Chromium 端到端测试
- 本地 IBM Plex Sans 拉丁子集字体与系统中文字体栈

## 快速开始

```bash
npm install
npm run dev
```

开发服务器启动后，按终端提示打开本地地址。生产构建与预览：

```bash
npm run build
npm run preview
```

`dist/` 为静态构建产物，可部署到支持 SPA 回退的静态网站服务。若部署在子路径，需同步调整 Vite `base`、PWA 清单与 Service Worker 路径。

## 质量检查

```bash
npm run lint
npm test
npm run test:e2e
npm audit
```

端到端测试会构建并启动本地静态服务。配置优先使用 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`，其次检测 `/usr/bin/chromium`；也可按 Playwright 官方方式安装浏览器。

当前冻结版本的实测结果：

- ESLint：通过；
- Vitest：2 个文件、27 项测试全部通过；
- Playwright：12 项测试全部通过；
- 学习路径额外覆盖 144 组输入组合；
- 依赖审计：0 个已知漏洞。

详细范围、环境和限制见 [`docs/TESTING.md`](docs/TESTING.md)，原始测量见 [`docs/verification.json`](docs/verification.json)。

## 核心算法

### 1. 可解释检索

`src/lib/retrieval.ts` 使用 BM25（`k1 = 1.5`，`b = 0.72`）。中文课程术语与二元字符片段共同建索引，并进行同义词扩展；标题、别名、关键词、摘要和正文采用分字段加权，标题与别名直接命中另行加权。

答案接受条件同时包括最短查询长度、最高分阈值和强匹配约束。页面展示的是相对排序分数、命中术语与原文证据，不生成脱离知识库的新答案。

### 2. 学习路径

`src/lib/studyPath.ts` 的主要步骤为：

1. 由目标知识池、错题权重和学习基础形成候选集合；
2. 递归补齐先修依赖；
3. 对先修关系做拓扑排序；
4. 同时检查总容量与逐周容量；
5. 采用 next-fit 将不可拆分任务分配到各周；
6. 生成每项任务的选择理由和 ICS 日历。

若某项任务自身超过单周容量，则不会强行排入；算法不通过超出用户约束来制造“完整计划”。

### 3. 本地数据与隐私

知识库是项目内的静态 TypeScript 数据。学习记录仅保存在当前浏览器的 localStorage，不包含账号系统、远程数据库或学习行为上报。清除浏览器站点数据会删除这些记录。

## 目录结构

```text
src/
  components/       通用组件与知识图谱
  data/             18 个课程知识条目
  lib/              检索、路径、存储与测试
  pages/            五个主要页面
  App.tsx           页面状态与导航
  index.css         设计令牌和响应式样式
public/
  sw.js             Service Worker
  manifest.webmanifest
  icon-192.png / icon-512.png
tests/              Playwright 端到端测试
docs/
  AI_COLLABORATION.md
  TESTING.md
  verification.json
  screenshots/
```

## PWA 与离线边界

导航采用 network-first，静态资源采用运行时缓存。首次访问时 Service Worker 的安装与控制需要时间，因此不能承诺“首次打开后任意时刻断网都可用”。当前自动化验证的是：首次访问并完成 Worker 安装，受控在线重载填充缓存后，断网重开首页仍可使用。缓存版本更新或浏览器存储被清理后，需要重新建立缓存。

## 已知局限

- 18 条知识属于小型课程语料，不能代表开放域问答能力；18/18 仅是预设主题的小样本 Top-1 命中结果。
- 中文检索以课程术语、二元字符片段和同义词为主，复杂语义改写、跨句推理与生成式总结能力有限。
- 路径规划是透明规则系统，不是经过大规模学习行为训练的推荐模型。
- localStorage 不提供跨设备同步，清除站点数据会丢失记录。
- 本地回环环境的加载与检索耗时不能推广为公网性能。
- 保存预览版本不等于已公开上线。

## GitHub 提交步骤

请由学生本人创建并管理仓库，不要在文档或代码中提交访问令牌。

```bash
git init
git add .
git commit -m "完成知阶可解释学习助手"
git branch -M main
git remote add origin https://github.com/你的用户名/你的仓库名.git
git push -u origin main
```

建议仓库保留完整源代码、本 README、测试、截图、真实 AI 协作记录和提示词记录；不要提交 `node_modules/`、`dist/`、测试缓存或个人信息。报告摘要中的 GitHub 地址必须替换为本人实际仓库链接，并在提交前点击核验。

## 学术使用说明

本项目是在单次复杂任务指令下，由 Kimi 辅助拆解、生成并根据工具反馈迭代形成。不能把它描述为学生亲自进行了未发生的多轮对话或测试。学生提交前应亲自安装、运行、复现测试，核验报告内容，并独立完成课程要求的个人分析、结论与反思。真实过程见 [`docs/AI_COLLABORATION.md`](docs/AI_COLLABORATION.md)。

第三方依赖与素材说明见 [`CREDITS.md`](CREDITS.md)。
