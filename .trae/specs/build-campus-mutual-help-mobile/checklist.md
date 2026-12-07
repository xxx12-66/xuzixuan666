<!-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash -->

# Checklist

- [x] 首页展示项目名称「校园物品互助平台」、类别「模仿」、姓名、学号，并链接全部已完成页面
- [x] 前台页面不少于 8 个，包含首页、列表、详情、登录、注册、个人中心，每页有页头/主体/页脚且 viewport 正确
- [x] PC 端布局使用 Flex/Grid，无 float，1280px 宽度无横向滚动或错位，顶部导航可用
- [x] 我的页面展示管理端首页地址（`/admin/index.html`）且可点击跳转
- [x] 详情页通过 URL `?id=` 传参调用详情接口加载，内容多于列表项
- [x] MySQL 中存在 `xu_user`、`xu_category`、`xu_item`、`xu_match_record`、`xu_favorite` 五张表及外键
- [x] 每张表不少于 20 条有意义的测试数据，物品覆盖至少 6 个分类
- [x] 前端调用接口不少于 5 个，包含列表、详情、搜索，统一返回 `{ code, message, data }`
- [x] 登录密码使用 bcrypt 加密存储，token 存 localStorage，刷新后登录态保持
- [x] 未登录访问管理接口返回 401，后台页面自动跳转登录
- [x] 后台管理至少 4 个实体，每个实体具备列表、搜索、分页、新增、编辑、删除
- [x] 后台仪表盘使用本地 ECharts，图表数据来自 `/api/admin/stats`，非写死
- [x] 匹配算法实现六特征加权、冲突惩罚，返回 Top-5 与匹配/不匹配特征
- [x] LLM 实际调用 SiliconFlow `deepseek-ai/DeepSeek-V4-Flash` 返回匹配解读，Key 仅在 `backend/.env`
- [x] 前端代码、Git 仓库与页面中不出现 LLM API Key
- [x] JavaScript 效果不少于 6 个（轮播、tab、滚动监听、localStorage、表单校验、搜索过滤等）
- [x] 动画不少于 3 处，canvas/transition/animation 至少覆盖 2 种
- [x] 使用本地 iconfont 自定义图标不少于 3 处，图片/字体/ECharts 全部本地
- [x] 项目中无 CDN 外链、无 Vue/React/jQuery/Bootstrap/UI 框架
- [x] CSS 类名、JS 变量/函数、数据库表名均以 `xu_` 开头，文件头含姓名/学号/时间
- [x] 根目录存在 AGENTS.md 与 README.md，README 含项目概况、技术架构、运行步骤
- [x] 提示词记录不少于 10 条，含时间、完整提示词与模型名称
- [x] 存在 `xu_interface.md` 接口文档（含请求参数与响应示例）与 `xu_database.md`（含建表 SQL 与测试数据）
- [x] 提供数据库导出 SQL 文件，可按文档重建数据库
- [x] Git 提交不少于 3 次且信息规范，已推送到公开仓库，仓库中无 node_modules 与 .env
- [x] 浏览器控制台无前端报错，接口错误信息输出到 console.error
