<!-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash -->

# Tasks

- [x] Task 1: 项目规范与本地资源准备
  - [x] SubTask 1.1: 更新首页项目信息为「校园物品互助平台 / 模仿 / PC 端」，更新 README（项目概况、技术架构、运行步骤）
  - [x] SubTask 1.2: 清理未使用的 Supabase 运行时脚本与引用，保留并完善 MySQL 连接测试页
  - [x] SubTask 1.3: 本地化 iconfont（不少于 6 个图标）、ECharts 及图片素材，建立 PC 端公共样式与顶部导航
  - [x] SubTask 1.4: 检查 `xu_` 命名与文件头注释（姓名/学号/时间）
  - 验证：搜索 `http://`/`https://cdn` 无外链资源；图标本地可显示

- [x] Task 2: MySQL 数据库设计与种子数据
  - [x] SubTask 2.1: 创建 `xu_user`、`xu_category`、`xu_item`、`xu_match_record`、`xu_favorite` 表及外键
  - [x] SubTask 2.2: 写入不少于 20 条/表的有意义数据（物品建议 40 条，覆盖 6 个分类）
  - [x] SubTask 2.3: 同步追加 `xu_database.md`（按执行顺序），导出 `xu_database.sql`
  - 验证：表结构/外键存在，数据量达标，文档 SQL 可重建

- [x] Task 3: 后端基础与鉴权
  - [x] SubTask 3.1: 统一响应 `{ code, message, data }` 与全局错误处理
  - [x] SubTask 3.2: bcrypt 密码加密、JWT 登录/注册、管理员角色
  - [x] SubTask 3.3: 鉴权中间件，管理接口未登录返回 401
  - 验证：登录/注册/401 接口测试通过

- [x] Task 4: 业务接口
  - [x] SubTask 4.1: 物品列表、详情、搜索、发布、分类接口
  - [x] SubTask 4.2: 我的发布、匹配记录、收藏接口
  - [x] SubTask 4.3: 后台物品/分类/用户/匹配记录 CRUD + 搜索 + 分页
  - [x] SubTask 4.4: `/api/admin/stats` 统计接口
  - 验证：接口不少于 5 个且含列表/详情/搜索，Postman/Apifox 实测通过

- [x] Task 5: 匹配算法与 LLM 解读
  - [x] SubTask 5.1: 六特征加权算法、类别+交易方式冲突惩罚、Top-5 与特征明细
  - [x] SubTask 5.2: `/api/match/match` 接口
  - [x] SubTask 5.3: `/api/match/explain` 后端代理 SiliconFlow（`deepseek-ai/DeepSeek-V4-Flash`），Key 写入 `backend/.env`
  - [x] SubTask 5.4: LLM 超时、缓存与降级提示
  - 验证：算法样例分数正确；LLM 实际返回解读且前端无密钥

- [x] Task 6: 前台页面实现（不少于 8 页）
  - [x] SubTask 6.1: 首页（轮播、分类、最近浏览、推荐）
  - [x] SubTask 6.2: 列表页与搜索页（筛选、分页、搜索过滤）
  - [x] SubTask 6.3: 详情页（`?id=` 传参、收藏、相关推荐）
  - [x] SubTask 6.4: 发布页（表单校验、图片路径）
  - [x] SubTask 6.5: 登录、注册页（校验、token 保持）
  - [x] SubTask 6.6: 我的页面（我的发布/匹配/收藏/设置 + 管理端首页入口）
  - [x] SubTask 6.7: 关于/互助公约页
  - 验证：10 个页面可访问，导航互通，详情 URL 传参生效

- [x] Task 7: 智能匹配页面
  - [x] SubTask 7.1: 七类需求特征选择（大触控区域）与滑动条
  - [x] SubTask 7.2: 候选卡片、分数条、匹配/不匹配特征展示
  - [x] SubTask 7.3: AI 互助参谋面板、快捷追问、加载与失败提示
  - 验证：算法候选先展示，LLM 解读异步展示，异常可降级

- [x] Task 8: 后台管理页面
  - [x] SubTask 8.1: 后台登录态/管理员角色校验与跳转
  - [x] SubTask 8.2: 仪表盘（统计卡片 + 本地 ECharts 真实数据）
  - [x] SubTask 8.3: 物品、分类、用户、匹配记录管理页（搜索、分页、增删改）
  - [x] SubTask 8.4: 我的页面接入管理端首页地址
  - 验证：未登录无法进入；4 个实体 CRUD 可用；图表数据来自接口

- [x] Task 9: 交互、动画与 PC 端优化
  - [x] SubTask 9.1: 6 个 JS 效果（轮播、tab、滚动监听、localStorage、表单校验、搜索过滤）
  - [x] SubTask 9.2: 3 处动画（canvas 背景、transition 卡片反馈、animation 呼吸/淡入）
  - [x] SubTask 9.3: PC 端 1280/1440 布局、顶部导航、卡片 hover 与间距优化
  - 验证：效果/动画数量达标，1280px 宽度无横向滚动或错位

- [x] Task 10: 文档、测试与发布
  - [x] SubTask 10.1: 提示词记录补足不少于 10 条
  - [x] SubTask 10.2: 编写 `xu_interface.md` 接口文档与数据库导出文件
  - [x] SubTask 10.3: README 补充运行步骤、接口/数据库说明与发布链接
  - [x] SubTask 10.4: 全流程联调与浏览器控制台检查
  - [x] SubTask 10.5: 按功能拆分 Git 提交（≥3 次）并推送到公开仓库
  - 验证：文档与代码一致，仓库可克隆运行，无 node_modules/.env 提交

# Task Dependencies

- Task 2 依赖 Task 1
- Task 3 依赖 Task 2
- Task 4 依赖 Task 3
- Task 5 依赖 Task 3、Task 4
- Task 6 依赖 Task 4
- Task 7 依赖 Task 5、Task 6
- Task 8 依赖 Task 4、Task 6
- Task 9 依赖 Task 6、Task 8
- Task 10 依赖全部任务
