<!-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash -->

# 校园物品互助平台（PC 端）

- 姓名：徐梓轩
- 学号：24001011020
- 项目名称：校园物品互助平台
- 项目题目：校园互助平台网站的模仿与制作
- 项目类别：模仿（PC 端，参考闲鱼的信息架构与视觉风格）
- 项目定位：面向校内学生的 PC 端物品互助与闲置流转平台
- 技术栈：原生 HTML / CSS / JavaScript + Node.js / Express + MySQL

## 目录

- [项目概况](#项目概况)
- [技术架构](#技术架构)
- [页面清单](#页面清单)
- [目录结构](#目录结构)
- [运行步骤](#运行步骤)
- [测试账号](#测试账号)
- [接口与数据库文档](#接口与数据库文档)
- [开发约定](#开发约定)
- [Git 仓库](#git-仓库)

## 项目概况

面向校内学生的 PC 端物品互助平台：学生可以发布闲置物品或互助需求，按分类浏览与搜索，收藏感兴趣的物品，通过六特征加权算法获得匹配候选，并由大模型生成互助解读。前台采用统一的 PC 端桌面布局（内容区最大宽度 1200px、顶部固定导航）与分区栅格排版；后台提供物品、分类、用户、匹配记录四个实体的管理与真实数据驱动的仪表盘。

主要功能：

- 前台 12 个页面：首页、闲置列表、浏览历史、物品对比、搜索、物品详情、发布闲置、智能匹配、登录、注册、我的、关于与互助公约。
- 六特征加权匹配（类别 / 交易方式 / 距离 / 成色 / 可用时间 / 标签），返回 Top-5 与匹配 / 不匹配特征。
- 大模型解读：后端代理 SiliconFlow（`deepseek-ai/DeepSeek-V4-Flash`），密钥仅存于 `backend/.env`，带超时、缓存与降级提示。
- 扩展互动：物品评论区（登录后留言、评论计数）、浏览量统计与“最多浏览 / 最多想要”排序、最近浏览历史、物品对比（最多 3 件横向比较）、关于页 AI 客服（大模型答疑 + 本地知识库兜底）。
- 后台管理：仪表盘 + 物品 / 分类 / 用户 / 匹配记录的列表、搜索、分页、新增、编辑、删除。
- 登录注册与 JWT 鉴权，密码使用 bcrypt 加密存储。

## 技术架构

| 层次 | 技术 | 说明 |
|---|---|---|
| 前端 | 原生 HTML / CSS / JavaScript | 不使用 Vue / React / jQuery / Bootstrap 等框架 |
| 后端 | Node.js + Express | 静态资源服务、统一响应、JWT 鉴权、业务接口 |
| 数据库 | MySQL 127.0.0.1:3306 | 数据库 `xu_campus_help`，表名统一 `xu_` 前缀，每表不少于 20 条模拟数据 |
| 智能匹配 | 加权算法 + 大模型 | 算法负责筛选候选，大模型负责解读，密钥仅存于后端 |
| 本地资源 | Material Icons、ECharts、SVG 图片 | 全部本地化，运行时不引用任何 CDN |

## 页面清单

前台（12 个页面）：

| 序号 | 页面 | 路径 | 说明 |
|---|---|---|---|
| 1 | 首页 | `frontend/index.html` | 项目信息、轮播推荐、分类入口、猜你喜欢 |
| 2 | 闲置列表 | `frontend/list.html` | 分类 / 成色 / 交易方式 / 距离筛选与分页 |
| 3 | 搜索 | `frontend/search.html` | 关键词搜索与结果过滤 |
| 4 | 物品详情 | `frontend/detail.html?id=` | URL 传参加载完整详情、收藏、相关推荐 |
| 5 | 发布闲置 | `frontend/publish.html` | 发布物品或互助需求，表单校验 |
| 6 | 智能匹配 | `frontend/match.html` | 算法候选 + 分数条 + AI 解读与追问 |
| 7 | 登录 | `frontend/login.html` | 登录与 token 保持 |
| 8 | 注册 | `frontend/register.html` | 账号注册与字段校验 |
| 9 | 我的 | `frontend/profile.html` | 我的发布、匹配记录、收藏与管理端入口 |
| 10 | 关于与公约 | `frontend/about.html` | 平台说明、安全互助公约、常见问题、AI 客服对话 |
| 11 | 浏览历史 | `frontend/history.html` | 本机最近浏览的 6 件物品，支持单条移除与清空 |
| 12 | 物品对比 | `frontend/compare.html` | 详情页“加入对比”后横向比较分类、交易方式、成色、距离与热度（最多 3 件） |

其他页面：

| 页面 | 路径 | 说明 |
|---|---|---|
| 数据库连接测试 | `frontend/database.html` | 输入 MySQL 账号密码测试连接（保留的课程测试页） |
| 后台仪表盘 | `frontend/admin/index.html` | 统计卡片 + 本地 ECharts 分类饼图、分类物品柱状图与近 7 天匹配趋势 |
| 后台物品管理 | `frontend/admin/items.html` | 列表、搜索、分页、新增、编辑、删除 |
| 后台分类管理 | `frontend/admin/categories.html` | 列表、新增、编辑、删除 |
| 后台用户管理 | `frontend/admin/users.html` | 列表、搜索、分页、编辑、删除 |
| 后台匹配记录 | `frontend/admin/matches.html` | 列表、搜索、分页、删除 |

管理端地址：`http://127.0.0.1:8080/admin/index.html`（需管理员账号登录）。

## 目录结构

```text
24001011020-徐梓轩/
├── frontend/                      # 前端（原生 HTML / CSS / JS，PC 端）
│   ├── index.html                 # 首页
│   ├── list.html                  # 闲置列表
│   ├── search.html                # 搜索结果
│   ├── detail.html                # 物品详情（?id= 传参）
│   ├── publish.html               # 发布闲置
│   ├── match.html                 # 智能匹配
│   ├── login.html                 # 登录
│   ├── register.html              # 注册
│   ├── profile.html               # 我的
│   ├── about.html                 # 关于与互助公约
│   ├── database.html              # MySQL 连接测试页
│   ├── admin/                     # 后台管理页面
│   │   ├── index.html             # 仪表盘
│   │   ├── items.html             # 物品管理
│   │   ├── categories.html        # 分类管理
│   │   ├── users.html             # 用户管理
│   │   └── matches.html           # 匹配记录管理
│   ├── css/                       # 公共样式与各页面样式（xu_ 前缀）
│   │   ├── xu_common.css          # 变量、页头、卡片、表单、按钮、提示
│   │   ├── xu_pc.css              # PC 端统一桌面布局（1200px 内容区）
│   │   ├── xu_admin.css           # 后台管理样式
│   │   └── xu_index / xu_list / xu_detail / xu_publish / xu_match /
│   │       xu_auth / xu_profile / xu_about / xu_database .css
│   ├── js/                        # 公共脚本与各页面脚本（xu_ 前缀）
│   │   ├── xu_common.js           # 请求封装、token、提示、格式化
│   │   ├── xu_pc_nav.js           # 顶部导航注入与登录态展示
│   │   ├── xu_admin_common.js     # 后台公共脚本（管理员鉴权）
│   │   ├── xu_admin_dashboard.js  # 后台仪表盘
│   │   ├── xu_admin_items.js      # 后台物品管理
│   │   ├── xu_admin_categories.js # 后台分类管理
│   │   ├── xu_admin_users.js      # 后台用户管理
│   │   ├── xu_admin_matches.js    # 后台匹配记录管理
│   │   ├── xu_index / xu_list / xu_search / xu_detail / xu_publish /
│   │   │   xu_match / xu_login / xu_register / xu_profile / xu_about /
│   │   │   xu_database .js
│   │   └── vendor/echarts.min.js  # 本地 ECharts
│   ├── fonts/material-icons.woff2 # 本地 Material Icons 字体
│   └── images/                    # 物品占位图、默认头像等本地图片
├── backend/                       # Node.js 后台（Express + MySQL + JWT + LLM 代理）
│   ├── server.js                  # 服务入口（端口 8080，静态资源 + 接口挂载）
│   ├── db.js                      # MySQL 连接池与查询封装
│   ├── package.json               # 后端依赖与脚本（start / init-db）
│   ├── .env.example               # 环境变量示例（复制为 .env 使用）
│   ├── middleware/auth.js         # JWT 解析、登录校验、管理员校验
│   ├── routes/                    # auth / items / categories / user / match / admin
│   ├── services/match.js          # 六特征加权匹配算法
│   ├── services/llm.js            # SiliconFlow 代理（超时、缓存、降级）
│   ├── utils/                     # response / mapper / xu_route
│   ├── scripts/init-db.js         # 初始化数据库与种子数据
│   ├── seed/xu_seed_data.js       # 各表模拟数据（不少于 20 条/表）
│   └── sql/schema.sql             # 建库建表 SQL
├── AGENTS.md                      # 项目开发规则
├── README.md                      # 项目说明（本文件）
├── xu_interface.md                # 接口文档
├── xu_database.md                 # 数据库 SQL 记录
├── xu_database.sql                # 数据库导出 SQL
├── xuzixuan_prompt.md             # 开发提示词记录
├── xu_start.bat                   # 一键启动服务并打开首页
└── .gitignore
```

## 运行步骤

### 1. 环境要求

- Node.js 18 及以上（后端使用全局 `fetch`）
- MySQL 8.0，默认地址 `127.0.0.1:3306`，需提前启动 MySQL 服务

### 2. 配置 MySQL

1. 确认 MySQL 服务已运行，并准备一个有建库权限的账号（本地开发默认 `root` / `0830`）。
2. 初始化数据库与测试数据：

   ```bash
   cd backend
   npm install
   npm run init-db
   ```

   脚本会创建数据库 `xu_campus_help`、5 张 `xu_` 前缀数据表，并写入用户 20 条、分类 6 条、物品 40 条、匹配记录 20 条、收藏 20 条。

3. 复制 `backend/.env.example` 为 `backend/.env`，按本机情况填写：

   | 变量 | 说明 | 示例 |
   |---|---|---|
   | DB_HOST | MySQL 地址 | `127.0.0.1` |
   | DB_PORT | MySQL 端口 | `3306` |
   | DB_USER | 数据库用户名 | `root` |
   | DB_PASSWORD | 数据库密码 | `0830` |
   | DB_NAME | 数据库名 | `xu_campus_help` |
   | JWT_SECRET | JWT 签名密钥 | 随机长字符串 |
   | SILICONFLOW_API_KEY | 大模型密钥（仅后端保存） | 在 `.env` 中填写，禁止提交仓库 |
   | SILICONFLOW_MODEL | 大模型名称 | `deepseek-ai/DeepSeek-V4-Flash` |
   | PORT | 服务端口 | `8080` |

### 3. 启动服务（二选一）

- 一键启动：双击项目根目录的 `xu_start.bat`。脚本会检查 Node.js，首次运行自动安装后端依赖，在端口 `8080` 启动服务并自动打开首页；关闭“本地服务”窗口即可停止。
- 命令行启动：

  ```bash
  cd backend
  npm install
  npm start        # 等价于 node server.js
  ```

### 4. 访问地址

- 前台首页：`http://127.0.0.1:8080/`（端口 8080）
- 管理端首页：`http://127.0.0.1:8080/admin/index.html`
- 数据库连接测试页：`http://127.0.0.1:8080/database.html`（默认 `root` / `0830`，需通过本地服务访问）

## 测试账号

| 角色 | 用户名 | 密码 | 说明 |
|---|---|---|---|
| 管理员 | `admin` | `admin123` | 可进入管理端，拥有全部管理权限 |
| 普通用户 | `linxiaoyu` | `123456` | 前台登录、发布、收藏、匹配等 |

其余种子用户（如 `zhanghaoran`、`chenjing` 等）密码同为 `123456`。

## 接口与数据库文档

- 接口文档：[`xu_interface.md`](xu_interface.md)，按鉴权 / 物品 / 分类 / 用户 / 匹配 / 后台分组，含请求参数与 `{ code, message, data }` 响应示例。
- 数据库文档：[`xu_database.md`](xu_database.md)，按执行顺序记录建表、改表与测试数据 SQL。
- 数据库导出：[`xu_database.sql`](xu_database.sql)，可直接用于重建数据库。

## 开发约定

详见 [AGENTS.md](AGENTS.md)：

- CSS 类名、JS 变量 / 函数、数据库表名与字段统一以 `xu_` 开头。
- 每个文件头部包含姓名、学号、时间与模型注释块。
- 记录文件（`xuzixuan_prompt.md`、`xu_database.md`）一律追加写入，禁止覆盖已有内容；接口变更时同步维护 `xu_interface.md`。
- 服务器返回的数据与错误信息输出到浏览器控制台（`console.log` / `console.error`）。
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口（文件名含 `detail` 的页面除外）。

## Git 仓库

- 仓库地址：https://github.com/xxx12-66/xuzixuan666
- 本地项目目录：`24001011020-徐梓轩`
- `.gitignore` 已忽略 `node_modules/`、`.env`、`.env.*`（保留 `.env.example`）、日志与临时目录，仓库中不包含任何密钥。
