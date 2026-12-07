<!-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash -->

# 校园互助平台网站的模仿与制作 Spec

## Why

《高级网页设计I》三级项目要求独立完成一个完整网站：前台不少于 8 页、真实数据库与接口、登录注册与鉴权、后台不少于 3 个实体的 CRUD/搜索/分页与仪表盘、至少 1 项真实 LLM 调用，并按规范提交文档与 Git 仓库。当前项目只有首页、数据库连接测试页和 MySQL 连通接口，尚未形成业务闭环，需要先完成整体规划，再按规划实施。

## What Changes

- 项目定位：PC 端「校园物品互助平台」，模仿闲鱼（Xianyu）的信息架构与视觉风格；项目类别为「模仿」。
- 项目题目：校园互助平台网站的模仿与制作；站点显示名称：校园物品互助平台。
- 前台页面（不少于 8 页）：首页、闲置列表、物品详情、搜索结果、发布闲置、智能匹配、登录、注册、个人中心（我的）、关于/互助公约；统一 PC 端宽屏布局与顶部导航。
- 个人中心（我的）新增「管理端」入口卡片：展示管理端首页完整地址（运行时由 `location.origin + '/admin/index.html'` 生成），可点击跳转。
- 后台管理（不计入 8 页）：仪表盘 + 物品、分类、用户、匹配记录 4 个实体的列表/搜索/分页/新增/编辑/删除；页面与接口均需管理员鉴权。
- 后端沿用现有 Node.js + Express + MySQL（路径 A）：补齐统一响应、JWT 鉴权、业务接口、加权匹配算法、SiliconFlow LLM 代理。
- 数据库使用 MySQL（127.0.0.1:3306），表名统一 `xu_` 前缀，每个表不少于 20 条有意义的模拟数据；同步维护 `xu_database.md` 并导出 SQL 文件。
- 前端资源全部本地化：iconfont、图片、ECharts 等，不使用任何 CDN；交互效果不少于 6 个，动画不少于 3 处且至少覆盖 2 种类型。
- 文档与发布：提示词记录不少于 10 条，补充接口文档、README、数据库文档，Git 提交不少于 3 次并发布到公开仓库。

## Impact

- Affected specs：无既有 spec，新建本规划。
- Affected code：
  - `frontend/`：全部前台页面、`frontend/admin/` 后台页面、`css/`、`js/`、`fonts/`、`images/`
  - `backend/`：`server.js`（拆分路由与中间件）、数据库脚本、算法模块、LLM 代理
  - 根目录：`AGENTS.md`、`README.md`、`xuzixuan_prompt.md`、`xu_database.md`、`xu_interface.md`、数据库导出 SQL

## ADDED Requirements

### Requirement: 前台页面与 PC 端布局

系统 SHALL 提供不少于 8 个 PC 端前台页面，采用统一页头、主体、页脚和顶部导航（首页/列表/匹配/发布/关于/我的），最大内容宽度 1200px，使用 Flex/Grid 布局，不使用 float。

页面清单：

| 页面 | 层级 | 主要功能 |
|---|---|---|
| `index.html` | 一级 | 轮播推荐、分类入口、最近浏览/匹配、推荐物品 |
| `list.html` | 二级 | 分类/成色/交易方式/距离筛选、卡片列表、分页 |
| `detail.html` | 三级 | URL `?id=` 传参加载、物品信息、发布者、相关推荐、收藏 |
| `search.html` | 二级 | 关键词搜索、结果过滤、分页 |
| `publish.html` | 功能页 | 发布物品/求助，表单校验，本地图片路径选择 |
| `match.html` | 功能页 | 需求特征选择、算法候选、AI 解读与追问 |
| `login.html` | — | 登录、token 保持、表单校验 |
| `register.html` | — | 注册、用户名唯一性与字段校验 |
| `profile.html` | — | 我的发布、匹配历史、收藏、设置、管理端入口 |
| `about.html` | — | 平台说明、安全互助公约、常见问题 |

#### Scenario: 详情页按 URL 参数加载
- **WHEN** 用户从列表点击某个物品进入 `detail.html?id=3`
- **THEN** 页面从 `location.search` 解析 id，并调用详情接口渲染完整内容，且内容多于列表卡片

#### Scenario: 我的页面展示管理端首页地址
- **WHEN** 用户打开 `profile.html`
- **THEN** 页面展示管理端首页地址（默认 `http://127.0.0.1:8080/admin/index.html`）并提供可点击跳转

### Requirement: 数据与接口

系统 SHALL 使用 MySQL 真实数据库，按 RESTful 风格提供不少于 5 个前端接口（必须包含列表、详情、搜索），所有接口统一返回 `{ code, message, data }`，分页返回 `total` 与 `list`。

数据库表（均以 `xu_` 开头，每表不少于 20 条测试数据）：

- `xu_user`：用户与管理员（用户名、密码哈希、角色、联系方式等）
- `xu_category`：闲置分类
- `xu_item`：闲置物品主数据（含分类、成色、交易方式、距离、可用时间、标签、发布者、状态、图片）
- `xu_match_record`：匹配记录（需求特征 JSON、结果物品、分数、LLM 解读、状态）
- `xu_favorite`：用户收藏

接口至少包含：

- `GET /api/items`（分页/筛选）、`GET /api/items/:id`、`GET /api/items/search?kw=`
- `POST /api/items`（发布，需登录）
- `POST /api/auth/login`、`POST /api/auth/register`
- `GET /api/user/items`、`GET /api/user/matches`、`POST/DELETE /api/user/favorites/:itemId`
- `POST /api/match/match`、`POST /api/match/explain`
- `GET /api/admin/items|categories|users|matches`（搜索+分页）
- `POST/PUT/DELETE /api/admin/*`（增删改）
- `GET /api/admin/stats`（仪表盘真实统计数据）

#### Scenario: 未登录调用管理接口
- **WHEN** 请求未携带有效 token 调用 `/api/admin/*`
- **THEN** 返回 `{ code: 401, message: '未登录', data: null }`

### Requirement: 登录注册与鉴权

系统 SHALL 提供登录、注册页面与接口；密码使用 bcrypt 加密存储；登录成功返回 token 与用户信息，前端存入 `localStorage`，后续请求统一在 `Authorization` 头携带；401 时前端统一跳转登录页。

#### Scenario: 登录状态保持
- **WHEN** 用户登录成功后刷新页面
- **THEN** 前端读取本地 token 仍保持登录态，并正确显示用户信息

### Requirement: 后台管理

系统 SHALL 提供独立后台页面（`frontend/admin/`），至少管理物品、分类、用户、匹配记录 4 个实体，每个实体具备列表、搜索、分页、新增、编辑、删除；管理字段覆盖前台列表与详情的主要内容；提供仪表盘，使用本地 ECharts 绘制不少于 1 个图表，数据必须来自 `/api/admin/stats`。

#### Scenario: 管理员进入仪表盘
- **WHEN** 管理员登录后访问 `admin/index.html`
- **THEN** 页面校验 token 与管理员角色，展示统计卡片和真实数据驱动的图表；非管理员被拦截

### Requirement: 智能互助匹配与 LLM

系统 SHALL 提供“算法负责筛选、LLM 负责解释”的匹配功能：

- 算法：对类别、交易方式、距离、成色、可用时间、标签六类特征加权打分（权重 0.25/0.20/0.20/0.15/0.10/0.10），类别与交易方式同时为 0 时总分乘 0.3，返回 Top-5 及匹配/不匹配特征。
- LLM：`POST /api/match/explain` 由后端代理调用 SiliconFlow（模型 `deepseek-ai/DeepSeek-V4-Flash`），API Key 仅存于 `backend/.env`，前端与 Git 仓库不得出现；需有超时、缓存或降级提示。

#### Scenario: 匹配页展示算法与 AI 解读
- **WHEN** 用户选择需求特征并提交
- **THEN** 先展示 Top-5 候选与分数条，再异步展示 AI 解读卡片；LLM 不可用时保留算法结果并提示“AI 解读暂不可用”

### Requirement: 交互与动画

系统 SHALL 实现不少于 6 个 JavaScript 效果（轮播图、tab 选项卡、滚动监听/返回顶部、localStorage、表单校验、搜索过滤、匹配特征多选等）与不少于 3 处动画（canvas、transition、animation 至少覆盖 2 种）。

#### Scenario: 首页动效
- **WHEN** 打开首页
- **THEN** canvas 背景动画运行，轮播与卡片 transition 正常，且不影响阅读与操作

### Requirement: 资源与代码规范

系统 SHALL 遵守：

- CSS 类名、JS 变量名、JS 函数名、数据库表名及字段以 `xu_` 开头
- 每个文件头部包含姓名、学号、时间注释块
- 图标使用本地 iconfont（不少于 3 处）、图片与 ECharts 等资源全部本地，无 CDN
- 不使用 Vue/React/jQuery/Bootstrap 等框架或 UI 库
- 项目根目录提供 `AGENTS.md` 与 `README.md`（项目概况、技术架构、本地运行步骤）

### Requirement: 文档、测试与发布

系统 SHALL 提供：

- `xuzixuan_prompt.md`：提示词记录不少于 10 条，含时间、完整提示词、模型名称
- `xu_interface.md`：接口文档，含请求参数与响应示例
- `xu_database.md`：按执行顺序记录建表/改表/插入 SQL，并提供数据库导出 SQL 文件
- README 更新运行方式与发布链接
- Git 提交不少于 3 次（`feat:`/`fix:`/`docs:` 前缀），发布到公开仓库 `https://github.com/xxx12-66/xuzixuan666`

#### Scenario: 按文档重建数据库
- **WHEN** 开发者按 `xu_database.md` 执行 SQL
- **THEN** 能重建全部表、外键与不少于 20 条/表的测试数据，接口可正常返回数据
