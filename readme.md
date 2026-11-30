<!-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash -->

# 校园二手交易平台

- 学号：24001011020
- 姓名：徐梓轩
- 项目名称：校园二手交易平台
- 项目类别：自选
- 技术栈：原生 HTML / CSS / JavaScript + Supabase（后台与数据库）

## 目录

- [项目简介](#项目简介)
- [目录结构](#目录结构)
- [运行方式](#运行方式)
- [页面入口](#页面入口)
- [开发约定](#开发约定)

## 项目简介

面向校内学生的二手物品发布与交易平台，前端位于 frontend 目录，使用原生 HTML、CSS、JavaScript 开发；后台与数据库由 Supabase 提供，supabase-js 依赖已下载到本地。

## 目录结构

```text
24001011020-徐梓轩/
├── frontend/              # 前端代码（原生 HTML / CSS / JS）
│   ├── index.html         # 首页：项目信息与页面导航
│   ├── css/               # 样式文件
│   ├── js/                # 脚本文件
│   │   └── vendor/        # 本地化的第三方依赖（supabase-js）
│   ├── fonts/             # iconfont 图标文件（如有）
│   └── images/            # 图片资源
├── backend/               # 后台由 Supabase 提供，无本地服务代码
├── AGENTS.md              # 项目开发规则
├── xuzixuan_prompt.md     # 开发提示词记录
├── xu_database.md         # 数据库 SQL 记录
└── readme.md              # 项目说明
```

## 运行方式

直接用浏览器打开 `frontend/index.html`，或在 `frontend` 目录下启动任意静态服务器（如 `npx serve`）后访问首页。

## 页面入口

- 首页：`frontend/index.html`

## 开发约定

详见 [AGENTS.md](AGENTS.md)：命名统一以 `xu_` 开头、文件头部注释块、记录文件追加写入等。
