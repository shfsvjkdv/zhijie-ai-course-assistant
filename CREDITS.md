# 第三方依赖与素材说明

## 运行时依赖

- React 与 React DOM：MIT License，用于界面组件与状态渲染。
- Lucide React：ISC License（Lucide 图标同时包含 Feather 的 MIT 许可说明），用于界面图标。
- IBM Plex Sans（通过 `@fontsource/ibm-plex-sans` 分发）：SIL Open Font License 1.1，用于本地拉丁字体子集。

## 开发与测试依赖

- Vite：MIT License。
- TypeScript：Apache License 2.0。
- Vitest：MIT License。
- Playwright：Apache License 2.0。
- ESLint 及相关插件：MIT License（各包以自身许可文件为准）。

完整版本与间接依赖见 `package.json` 和 `package-lock.json`；再分发时应保留相应许可文本。

## 字体与中文排版

项目仅打包 IBM Plex Sans 的拉丁字符子集。中文使用操作系统中文字体栈，不声称打包或再分发商业中文字体。不同操作系统的实际中文字形可能不同。

## 课程知识与文献

知识条目为课程学习用概括性整理，条目内保留来源字段。报告引用的论文与图书应按参考文献格式标注；本项目不复制论文全文，不将第三方文献作为可随意再分发的素材。

## 图片与界面素材

应用图标和界面图形由项目代码生成或绘制；网站截图来自本项目真实运行页面。未使用需要额外授权的网络照片。报告中的架构图和流程图依据本项目实现绘制。

## 许可边界

本文件是素材与依赖摘要，不替代各第三方包自带的正式许可文件。学生上传到本人 GitHub 仓库前，应检查依赖许可、课程内容使用要求及学校学术诚信规范。项目未附加新的开源许可证，不代表第三方素材放弃原有权利。
