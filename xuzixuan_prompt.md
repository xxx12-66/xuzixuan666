<!-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash -->

# 提示词记录

本文件按时间顺序追加记录每一次 AI 开发指令，禁止覆盖已有内容。

## 2026-11-30 15:58 | DeepSeek-V4.1-Flash

提示词全文：

> 请初始化本项目：1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交 2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、 3、创建前端首页index.html，包括姓名**、学号**、项目名称、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。 4、创建readme.md，在根目录下，包括学号、姓名。

## 2026-11-30 16:04 | DeepSeek-V4.1-Flash

提示词全文：

> 创建运行后台的bat文件，在根目录下，运行后跳转到前端首页，注意字符集。

## 2026-11-30 16:19 | DeepSeek-V4.1-Flash

提示词全文：

> 创建database.html页面，输入用户名，密码，链接数据库，数据库使用mysql，成功和错误都有提示，默认用户名root，密码0830。

## 2026-11-30 16:39 | DeepSeek-V4.1-Flash

提示词全文：

> 安装supabase 的mcp，信息:claude mcp add --scope project --transport http supabase "`https://mcp.supabase.com/mcp?project_ref=xczzdeqspsjfdfaqazlp&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks`"

## 2026-12-07 15:36 | DeepSeek-V4.1-Flash

提示词全文：

> 你在 Windows 项目 d:\VSCode\24001011020-徐梓轩 中实施课程项目「校园物品互助平台」（移动端，模仿闲鱼，类别：模仿）。请先阅读：AGENTS.md、.trae/specs/build-campus-mutual-help-mobile/spec.md 与 tasks.md、frontend/index.html、frontend/database.html、readme.md、frontend/css/xu_index.css。只完成 Task 1（项目规范与本地资源准备），不要实现业务页面。 必须遵守：所有 CSS 类名、JS 变量/函数以 xu_ 开头；每个新建/修改文件头部加入注释块「姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash」；只用原生 HTML/CSS/JS，禁止 CDN 运行时引用；图片/字体/ECharts 全部本地。 具体工作：1. 重做 frontend/index.html 为移动端首页框架（后续其他 agent 会填充业务模块）：项目名「校园物品互助平台」、类别「模仿」、题目「校园互助平台网站的模仿与制作」、姓名徐梓轩、学号24001011020；保留 canvas 背景动画；导航卡片链接到 index.html、list.html、search.html、detail.html、publish.html、match.html、login.html、register.html、profile.html、about.html（这些页面稍后创建，可以先有链接）。页面结构使用公共移动端样式。 2. 删除未使用的 Supabase 运行时文件 frontend/js/vendor/supabase.js、frontend/js/xu_config.js、frontend/js/xu_supabase.js，并移除 index.html 中对它们的引用；保留 database.html 和 frontend/js/xu_database.js。 3. 本地化资源：下载 Material Icons 字体到 frontend/fonts/material-icons.woff2；下载 ECharts 到 frontend/js/vendor/echarts.min.js；用本地 SVG 生成 6 张物品占位图 item-digital/book/clothes/life/sport/other.svg 与 avatar-default.svg。 4. 新建 frontend/css/xu_common.css：移动优先，桌面居中最大宽度 480px；闲鱼风格（亮黄 #ffe60f + 黑/白 + 浅灰背景）；包含 CSS 变量、页头、底部固定导航、卡片、按钮、标签、表单、toast、空状态、安全区适配；用 @font-face 引入本地 material-icons.woff2，并定义 .xu_icon 基类。 5. 新建 frontend/js/xu_common.js：提供 xu_api、xu_getToken/xu_setToken/xu_clearToken、xu_requireLogin、xu_toast、xu_query、xu_formatTime、xu_initBottomNav 等公共函数。 6. 更新 frontend/database.html：改用 xu_common.css，加返回首页入口，移除 supabase 相关依赖。 7. 更新 readme.md 并重命名为 README.md。 8. 验证无 CDN 链接、资源大小达标、无 supabase 残留。

## 2026-12-07 15:49 | DeepSeek-V4.1-Flash

提示词全文：

> 你在 Windows 项目 d:\VSCode\24001011020-徐梓轩 中实施课程项目「校园物品互助平台」的后端。请先读 AGENTS.md、.trae/specs/build-campus-mutual-help-mobile/spec.md 与 tasks.md、backend/server.js、backend/package.json。完成 Task 2、3、4、5（MySQL 数据库、统一响应与鉴权、业务接口、匹配算法与 LLM），不要修改 frontend 页面（其他 agent 负责）。 环境：MySQL 8.0.30 已运行于 127.0.0.1:3306，root/0830；Node 24；后端目录已有 express、mysql2。所有 JS 变量/函数、路由、表名字段一律 xu_ 前缀；每个文件头部注释块「姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash」；统一响应 { code, message, data }（成功 code=0）。 一、依赖：安装 dotenv、bcryptjs、jsonwebtoken；创建 backend/.env（DB_HOST=127.0.0.1, DB_PORT=3306, DB_USER=root, DB_PASSWORD=0830, DB_NAME=xu_campus_help, JWT_SECRET=随机长字符串, SILICONFLOW_API_KEY=***（密钥已脱敏，真实值仅存于 backend/.env）, SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4-Flash, PORT=8080）和 backend/.env.example（脱敏占位）；确认根 .gitignore 已忽略 .env 与 node_modules。 二、数据库（backend/db.js + backend/scripts/init-db.js + backend/sql/schema.sql 或等价）：创建数据库 xu_campus_help（utf8mb4）与 5 张表：xu_user、xu_category、xu_item、xu_match_record、xu_favorite，字段与外键合理（物品含 title、description、category_id、condition_level、exchange_type、expected_tags、location、distance_km、available_time、owner_id、status、image_path、created_at；匹配记录含 user_id、demand_features_json、result_item_id、match_score、llm_explanation、status、created_at；收藏含 user_id、item_id、created_at，唯一约束）。写入有意义中文种子数据：用户 20 条（1 个 admin + 19 普通用户，普通用户密码 123456，admin 密码 admin123，bcrypt 加密）；分类 6 条（数码/书籍/衣物/生活用品/运动户外/其他）；物品 40 条覆盖 6 类，图片路径只能是 /images/item-digital.svg、/images/item-book.svg、/images/item-clothes.svg、/images/item-life.svg、/images/item-sport.svg、/images/item-other.svg 之一；匹配记录 20 条；收藏 20 条。确保外键引用有效。init-db.js 可重复执行（先 DROP 再建），执行成功后用 SQL 统计每表行数验证。生成自包含的根目录 xu_database.sql（含 CREATE DATABASE/USE、建表、全部 INSERT），并把等价 SQL 按执行顺序追加写入根目录 xu_database.md（保留已有内容，不要覆盖）。可保留现有 /api/xu_test_connection 数据库连接测试接口。 三、后端结构：拆分 server.js 入口、db 连接池、middleware/auth.js（verifyToken、requireAuth、requireAdmin）、routes/auth.js、routes/items.js、routes/categories.js、routes/user.js、routes/match.js、routes/admin.js、services/match.js、services/llm.js。静态托管 frontend；端口 8080。 四、鉴权与接口（统一 {code,message,data}）：POST /api/auth/login（username/password → {token, user:{id,username,nickname,role,avatar}}，bcrypt 校验，JWT 有效期 7d）；POST /api/auth/register（username 唯一、密码≥6、nickname/email，role=user，返回 token 与 user）。GET /api/items?page=&size=&categoryId=&condition=&exchangeType=&distance=&keyword= → data:{total,list,page,size}；GET /api/items/:id → data 含物品+分类名+发布者昵称/联系方式+相关推荐；GET /api/items/search?kw=&page=&size=；POST /api/items（登录，发布物品）。GET /api/categories → 分类列表。GET /api/user/items?page=&size=（我的发布，登录）；GET /api/user/matches?page=&size=（我的匹配记录，登录）；POST /api/user/favorites/:itemId、DELETE /api/user/favorites/:itemId、GET /api/user/favorites（登录）。POST /api/match/match：body {categoryId, exchangeType, conditionLevel, distanceKm, availableTime, tags:[]}，返回 Top5：{ list:[{ item, score, matchedFeatures:[], mismatchedFeatures:[] }] }；算法按类别0.25/交易方式0.20/距离0.20/成色0.15/时间0.10/标签0.10，枚举完全一致1分、部分0.6、不一致0；成色完全1/相邻0.6/相差≥2为0；距离≤1km 1、≤3km 0.8、≤5km 0.6、≤10km 0.3、>10km 0；时间完全1/部分0.5/无0；标签 Jaccard；类别与交易方式同时为0时总分×0.3。用 camelCase 返回物品字段（item 内同时保留 id/title/imagePath/distanceKm 等）。POST /api/match/explain：body {userNeeds, candidates, question}，后端调用 SiliconFlow https://api.siliconflow.cn/v1/chat/completions，model 取环境变量；system prompt 限定“只基于候选解释、说明关键区别、给1条安全互助建议、200字内、分2-3段、超范围礼貌拒绝”；超时 25s、内存缓存相同请求、失败返回 HTTP 200 且 data:{explanation:'AI 解读暂不可用，请参考上方算法结果',available:false}；成功 data:{explanation,available:true}。密钥只能出现在 backend/.env。后台（均需 admin）：GET /api/admin/items?page=&size=&kw=；POST /api/admin/items；PUT /api/admin/items/:id；DELETE /api/admin/items/:id。GET/POST/PUT/DELETE /api/admin/categories(/：id)。GET /api/admin/users?page=&size=&kw=；PUT /api/admin/users/:id（nickname/email/role）；DELETE /api/admin/users/:id。GET /api/admin/matches?page=&size=&kw=；DELETE /api/admin/matches/:id。GET /api/admin/stats → { itemTotal,userTotal,categoryTotal,matchTotal,categoryDistribution:[{name,value}],last7DaysMatches:[{date,count}] }，全部真实 SQL 统计。未登录/无权限调用管理接口返回 HTTP 200 或 401 均可，但 body 必须是 {code:401,message:'未登录',data:null}；统一 404 与 500 也返回统一结构。 五、实际验证：运行 init-db.js 成功并输出各表行数；启动 node server.js（后台运行）后用 Invoke-RestMethod 测试：登录 admin/admin123、普通用户、列表、详情 id=1、搜索、未登录访问 /api/admin/items 返回 401、带 admin token 访问 stats、POST /api/match/match、POST /api/match/explain 实际调用（若 SiliconFlow 失败要确认降级返回可用）；测试后停止服务。遇到问题自行修复。不要提交 git，不要修改前端与 spec 文档。最后报告：表与数据量、接口测试结果（含 LLM 是否真实成功）、创建文件清单、管理员账号密码。

## 2026-12-07 15:53 | DeepSeek-V4.1-Flash

提示词全文：

> 在 d:\VSCode\24001011020-徐梓轩 实施移动端「校园物品互助平台」前端核心页面。先读：AGENTS.md、.trae/specs/build-campus-mutual-help-mobile/spec.md、frontend/index.html、frontend/css/xu_common.css、frontend/js/xu_common.js、backend/routes/items.js、backend/routes/categories.js、backend/routes/user.js，确认接口字段。全局规范：原生 HTML/CSS/JS；CSS 类名与 JS 变量/函数全部 xu_ 前缀；每个文件头注释「姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash」；移动端 375-480px，无横向滚动，触控≥44px；禁止 CDN、禁止框架；服务器数据与错误用 console.log/console.error 输出。只负责以下文件，不要修改 xu_common.css/xu_common.js、login/register/publish/profile/about/match/admin 及其他 agent 文件：1. 首页 frontend/index.html + frontend/js/xu_index.js（可新增 frontend/css/xu_index.css）：保留现有项目信息（名称、类别模仿、姓名学号）与 canvas 背景动画；新增：顶部搜索入口、分类九宫格（GET /api/categories 渲染 6 类，带 .xu_icon 图标）、轮播 banner（3 张，本地 SVG 或 CSS 渐变，自动播放+指示点+手动切换）、猜你喜欢物品列表（GET /api/items?page=1&size=8，卡片显示图片/标题/成色/交易方式/距离）、最近浏览与最近匹配（localStorage key：xu_recent_items、xu_recent_matches，最多 6 条，可清空）。加载中/空/失败状态。2. frontend/list.html + frontend/css/xu_list.css + frontend/js/xu_list.js：分类 tab（全部+6 类）、成色/交易方式/距离筛选 chips、关键词输入、物品卡片列表（图片、标题、成色、交易方式、距离、地点、时间）、分页或加载更多（page/size=12），筛选变化重置分页；URL 可带 categoryId/keyword 初始化；滚动监听返回顶部按钮。3. frontend/search.html + frontend/js/xu_search.js（样式可并入 xu_list.css）：搜索输入框、热门关键词、搜索历史（localStorage key：xu_search_history，最多 8 条，可清空）、结果列表（GET /api/items/search?kw=&page=&size=12）、无结果空状态，点击卡片进入 detail.html?id=。4. frontend/detail.html + frontend/css/xu_detail.css + frontend/js/xu_detail.js：从 location.search 取 id，GET /api/items/:id 渲染大图、标题、成色/交易方式/距离/地点/可用时间/标签、描述、发布者头像昵称与联系方式（登录后可见提示）、收藏按钮（登录后 POST/DELETE /api/user/favorites/:itemId，切换状态）、相关推荐（接口返回的推荐字段或同类列表）、返回与底部导航；id 缺失/404 显示错误并引导回列表；浏览后写入 xu_recent_items。要求：轮播、tab、滚动监听、localStorage、搜索过滤真实可用；接口失败要有可见提示。用 node --check 校验 JS；启动后端测试：在 backend 目录执行 $env:PORT=8091; node server.js（后台运行）后用 Invoke-WebRequest 验证 /、/list.html、/search.html、/detail.html?id=1 返回 200，并抽测 /api/items、/api/categories、/api/items/1；测试后停止进程。完成后报告新增/修改文件、实现的交互与测试结果。不要提交 git。

## 2026-12-07 16:05 | DeepSeek-V4.1-Flash

提示词全文：

> 我要做pc端继续生成项目

## 2026-12-07 16:20 | DeepSeek-V4.1-Flash

提示词全文：

> 重启 Trae 并授权 Supabase，让 MCP 服务在项目内可用。

## 2026-12-07 16:32 | DeepSeek-V4.1-Flash

提示词全文：

> 使用 /spec 完成项目整体规划：项目由移动端调整为 PC 端，明确前台页面、后台管理、数据库、匹配算法与文档要求。

## 2026-12-07 17:10 | DeepSeek-V4.1-Flash

提示词全文：

> 完成 Task 10 文档部分：新增接口文档 xu_interface.md，更新 README（PC 端定位、页面清单、运行步骤、测试账号、文档链接），补足提示词记录，更新 .gitignore，并检查文档中不得出现 API Key。

## 2026-12-07 16:41 | DeepSeek-V4.1-Flash

提示词全文：

> 在 d:\VSCode\24001011020-徐梓轩 按闲鱼官网（https://www.goofish.com/）的 PC 布局与视觉，重构「校园物品互助平台」前台（项目类别就是“模仿”）。先读：AGENTS.md、README.md、frontend/index.html、list.html、search.html、detail.html、frontend/js/xu_pc_nav.js、frontend/css/xu_pc.css、frontend/css/xu_index.css、xu_list.css、xu_detail.css、frontend/js/xu_index.js、xu_list.js、xu_search.js、xu_detail.js、backend/routes/items.js、backend/utils/mapper.js、backend/sql/schema.sql。所有 CSS 类名、JS 变量/函数继续用 xu_ 前缀；修改/新建文件保留头部注释「姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash」；禁止 CDN/框架；数据与错误输出控制台。要求：A 顶部黄色闲鱼式头部（Logo+模仿、520px 圆角搜索框、热搜词、登录/我的/管理端、发布按钮、第二行导航、当前页高亮、保留登录态与页脚注入）；B 首页公告条 → 分类面板（6 类+子标签）→ 4 张主题推荐卡（2×2，含缩略图与交易方式）→ 猜你喜欢标签切换 + 5 列商品卡 ≥1200px → 最近浏览/匹配；保留 1 处 canvas 与轮播/切换效果；项目信息放页脚或侧栏；分类来自 /api/categories、商品来自 /api/items；C 列表/搜索页统一闲鱼式 5 列商品卡（主图、两行标题、橙色交易方式、成色、卖家、N 人想要、地点），列表保留左侧筛选，搜索页保留大搜索框/热搜/历史；D 详情页左侧大图 46% + 标签，右侧橙色交易位、标题、成色/距离/地点/时间、想要人数、发布者卡片（校园认证）、黑色「我想要」+ 黄色「联系 TA」沿用收藏与联系方式逻辑、安全提示条、相关推荐 5 列；E 后端 items.js 列表/详情/搜索 SQL 增加收藏数子查询并在 mapper 输出 favoriteCount，前端 0 时显示“新发布”，xu_interface.md 补充 favoriteCount；F 主色 #ffe60f、强调橙 #ff5000、5 列（1024–1199 为 4 列）、hover 上浮 + 阴影、按钮 44px、1280px 无横向滚动、保留 6 个 JS 效果与 ≥3 处动画；G node --check、8097 端口启动服务、Invoke-RestMethod 验证 favoriteCount、Invoke-WebRequest 验证 index/list/search/detail?id=1 均 200、检查非 vendor 前端无 CDN、测试后停止进程，不改后台与登录/注册/发布/我的/关于业务逻辑，不提交 git，报告改动文件、布局要点、favoriteCount 实测值与验证结果。
