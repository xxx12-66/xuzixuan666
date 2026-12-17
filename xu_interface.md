<!-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash -->

# 校园物品互助平台 · 接口文档

- 姓名：徐梓轩
- 学号：24001011020
- 项目：校园物品互助平台（PC 端）
- 服务地址：`http://127.0.0.1:8080`
- 接口前缀：`/api`
- 数据格式：请求与响应均为 `application/json; charset=utf-8`

## 目录

- [通用约定](#通用约定)
- [一、鉴权](#一鉴权)
- [二、物品](#二物品)
- [三、分类](#三分类)
- [四、用户](#四用户)
- [五、匹配](#五匹配)
- [六、后台管理](#六后台管理)
- [七、AI 客服](#七ai-客服)
- [附录：数据库连接测试](#附录数据库连接测试)

## 通用约定

### 响应结构

所有业务接口统一返回 `{ code, message, data }`：

| 字段 | 类型 | 说明 |
|---|---|---|
| code | number | 业务状态码，`0` 表示成功，非 `0` 表示失败 |
| message | string | 提示信息 |
| data | any | 业务数据，失败时一般为 `null` |

业务错误同样以 HTTP 200 返回，通过 `code` 判断结果（数据库连接测试接口除外）：

```json
{
  "code": 400,
  "message": "用户名或密码错误",
  "data": null
}
```

### 业务状态码

| code | 含义 |
|---|---|
| 0 | 成功 |
| 400 | 参数不合法或业务校验失败 |
| 401 | 未登录、token 无效或非管理员访问管理接口 |
| 403 | 账号被禁用 |
| 404 | 资源不存在或接口不存在 |
| 500 | 服务器内部错误 |

### 登录与鉴权

- 登录成功后前端将 `token` 保存到 `localStorage`（键名 `xu_token`）。
- 需要登录的接口在请求头携带：`Authorization: Bearer <token>`。
- 标记「需登录」的接口缺少有效 token 时返回 `{ "code": 401, "message": "未登录", "data": null }`。
- 标记「需管理员」的接口要求 token 中 `role` 为 `admin`，否则同样返回 `401 未登录`。

### 分页参数

列表类接口支持 `page`（默认 1）与 `size`（默认 10，最大 100），返回结构包含 `total`、`list`、`page`、`size`。

### 物品对象（camelCase）

后文示例中的物品对象字段固定如下：

| 字段 | 类型 | 说明 |
|---|---|---|
| id | number | 物品 ID |
| title | string | 标题 |
| description | string | 描述 |
| categoryId | number | 分类 ID |
| categoryName | string | 分类名称 |
| conditionLevel | string | 成色：全新 / 几乎全新 / 轻微使用 / 明显使用 / 有磨损 |
| exchangeType | string | 交易方式：赠送 / 物物交换 / 低价转让 / 免费借用 |
| expectedTags | string | 期望标签（逗号分隔原文） |
| tags | string[] | 标签数组 |
| location | string | 位置 |
| distanceKm | number | 距离（公里） |
| availableTime | string | 可用时间（逗号分隔） |
| ownerId | number | 发布者 ID |
| ownerNickname | string | 发布者昵称 |
| ownerPhone | string | 发布者联系方式 |
| ownerAvatar | string | 发布者头像路径（部分接口返回） |
| status | string | 状态：available / matched / done |
| imagePath | string | 图片路径 |
| createdAt | string | 创建时间 |
| favorited | boolean | 当前用户是否已收藏（登录后返回） |
| favoriteCount | number | 该物品被收藏（想要）的人数，前端展示为「N 人想要」 |

## 一、鉴权

### 1. 登录

- **方法 / 路径**：`POST /api/auth/login`
- **是否需登录**：否
- **是否需管理员**：否
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |

请求示例：

```json
{
  "username": "linxiaoyu",
  "password": "123456"
}
```

成功响应：

```json
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwidXNlcm5hbWUiOiJsaW54aWFveXUiLCJuaWNrbmFtZSI6Iuaei-Wwj-msqCIsInJvbGUiOiJ1c2VyIn0.7xHn2kQ0m8Yf3vB1sT9pLzR4cW6aD5eF0gH1iJ2kL3M",
    "user": {
      "id": 2,
      "username": "linxiaoyu",
      "nickname": "林小雨",
      "role": "user",
      "avatar": ""
    }
  }
}
```

失败响应：

```json
{
  "code": 400,
  "message": "用户名或密码错误",
  "data": null
}
```

### 2. 注册

- **方法 / 路径**：`POST /api/auth/register`
- **是否需登录**：否
- **是否需管理员**：否
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| username | string | 是 | 3-20 位字母、数字或下划线，唯一 |
| password | string | 是 | 不少于 6 位 |
| nickname | string | 否 | 昵称，默认取用户名，不超过 50 字符 |
| email | string | 否 | 邮箱，需符合邮箱格式 |
| phone | string | 否 | 联系方式 |

请求示例：

```json
{
  "username": "xu_student01",
  "password": "123456",
  "nickname": "徐同学",
  "email": "xu_student01@campus.edu.cn",
  "phone": "13800000021"
}
```

成功响应：

```json
{
  "code": 0,
  "message": "注册成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MjEsInVzZXJuYW1lIjoieHVfc3R1ZGVudDAxIiwibmlja25hbWUiOiLlvpDlkIzlraYiLCJyb2xlIjoidXNlciJ9.8aQm3nV6pZ1sY4tR7wX0cB2dF5gH9jK",
    "user": {
      "id": 21,
      "username": "xu_student01",
      "nickname": "徐同学",
      "role": "user",
      "avatar": ""
    }
  }
}
```

失败响应：

```json
{
  "code": 400,
  "message": "用户名已存在",
  "data": null
}
```

## 二、物品

### 3. 物品列表（分页 / 筛选）

- **方法 / 路径**：`GET /api/items`
- **是否需登录**：否（携带 token 时返回 `favorited`）
- **是否需管理员**：否
- **请求 Query**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10，最大 100 |
| categoryId | number | 否 | 分类 ID |
| condition | string | 否 | 成色 |
| exchangeType | string | 否 | 交易方式 |
| distance | number | 否 | 最大距离（公里） |
| keyword | string | 否 | 关键词，匹配标题 / 描述 / 标签 / 位置 |
| sort | string | 否 | 排序：`latest` 最新（默认）、`hot` 最多浏览、`wanted` 最多想要 |

请求示例：

```
GET /api/items?page=1&size=2&categoryId=1&exchangeType=低价转让
```

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "total": 8,
    "list": [
      {
        "id": 1,
        "title": "九成新机械键盘 87 键青轴",
        "description": "使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。",
        "categoryId": 1,
        "categoryName": "数码",
        "conditionLevel": "几乎全新",
        "exchangeType": "低价转让",
        "expectedTags": "键盘,外设,电脑",
        "tags": ["键盘", "外设", "电脑"],
        "location": "东区 3 号宿舍楼",
        "distanceKm": 0.4,
        "availableTime": "工作日晚间,周末白天",
        "ownerId": 2,
        "ownerNickname": "林小雨",
        "ownerPhone": "13800000002",
        "ownerAvatar": "",
        "status": "available",
        "imagePath": "/images/item-digital.svg",
        "createdAt": "2026-12-07T08:30:00.000Z",
        "favorited": false,
        "favoriteCount": 3,
        "viewCount": 299,
        "commentCount": 2
      },
      {
        "id": 2,
        "title": "罗技无线鼠标 M185",
        "description": "办公学习都很稳，无线接收器齐全，电池仓正常，因换了新鼠标闲置。",
        "categoryId": 1,
        "categoryName": "数码",
        "conditionLevel": "轻微使用",
        "exchangeType": "低价转让",
        "expectedTags": "鼠标,无线,办公",
        "tags": ["鼠标", "无线", "办公"],
        "location": "图书馆大厅",
        "distanceKm": 0.8,
        "availableTime": "工作日白天,周末白天",
        "ownerId": 3,
        "ownerNickname": "张浩然",
        "ownerPhone": "13800000003",
        "ownerAvatar": "",
        "status": "available",
        "imagePath": "/images/item-digital.svg",
        "createdAt": "2026-12-07T04:30:00.000Z",
        "favorited": false,
        "favoriteCount": 1
      }
    ],
    "page": 1,
    "size": 2
  }
}
```

### 4. 物品搜索

- **方法 / 路径**：`GET /api/items/search`
- **是否需登录**：否（携带 token 时返回 `favorited`）
- **是否需管理员**：否
- **请求 Query**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| kw | string | 否 | 关键词，兼容 `keyword` |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10 |

请求示例：

```
GET /api/items/search?kw=键盘&page=1&size=10
```

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "total": 1,
    "list": [
      {
        "id": 1,
        "title": "九成新机械键盘 87 键青轴",
        "description": "使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。",
        "categoryId": 1,
        "categoryName": "数码",
        "conditionLevel": "几乎全新",
        "exchangeType": "低价转让",
        "expectedTags": "键盘,外设,电脑",
        "tags": ["键盘", "外设", "电脑"],
        "location": "东区 3 号宿舍楼",
        "distanceKm": 0.4,
        "availableTime": "工作日晚间,周末白天",
        "ownerId": 2,
        "ownerNickname": "林小雨",
        "ownerPhone": "13800000002",
        "ownerAvatar": "",
        "status": "available",
        "imagePath": "/images/item-digital.svg",
        "createdAt": "2026-12-07T08:30:00.000Z",
        "favorited": false,
        "favoriteCount": 3
      }
    ],
    "page": 1,
    "size": 10
  }
}
```

### 5. 物品详情

- **方法 / 路径**：`GET /api/items/:id`
- **是否需登录**：否（携带 token 时返回 `favorited`）
- **是否需管理员**：否
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 物品 ID |

请求示例：

```
GET /api/items/1
```

成功响应（详情额外包含 `recommendations` 相关推荐）：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "id": 1,
    "title": "九成新机械键盘 87 键青轴",
    "description": "使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。",
    "categoryId": 1,
    "categoryName": "数码",
    "conditionLevel": "几乎全新",
    "exchangeType": "低价转让",
    "expectedTags": "键盘,外设,电脑",
    "tags": ["键盘", "外设", "电脑"],
    "location": "东区 3 号宿舍楼",
    "distanceKm": 0.4,
    "availableTime": "工作日晚间,周末白天",
    "ownerId": 2,
    "ownerNickname": "林小雨",
    "ownerPhone": "13800000002",
    "ownerAvatar": "",
    "status": "available",
    "imagePath": "/images/item-digital.svg",
    "createdAt": "2026-12-07T08:30:00.000Z",
    "favorited": false,
    "favoriteCount": 3,
    "viewCount": 299,
    "commentCount": 2,
    "recommendations": [
      {
        "id": 2,
        "title": "罗技无线鼠标 M185",
        "description": "办公学习都很稳，无线接收器齐全，电池仓正常，因换了新鼠标闲置。",
        "categoryId": 1,
        "categoryName": "数码",
        "conditionLevel": "轻微使用",
        "exchangeType": "低价转让",
        "expectedTags": "鼠标,无线,办公",
        "tags": ["鼠标", "无线", "办公"],
        "location": "图书馆大厅",
        "distanceKm": 0.8,
        "availableTime": "工作日白天,周末白天",
        "ownerId": 3,
        "ownerNickname": "张浩然",
        "ownerPhone": "13800000003",
        "ownerAvatar": "",
        "status": "available",
        "imagePath": "/images/item-digital.svg",
        "createdAt": "2026-12-07T04:30:00.000Z",
        "favorited": false
      }
    ]
  }
}
```

失败响应：

```json
{
  "code": 404,
  "message": "物品不存在",
  "data": null
}
```

### 5.1 物品评论列表

- **方法 / 路径**：`GET /api/items/:id/comments`
- **是否需登录**：否
- **是否需管理员**：否
- **请求 Query**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10，最大 100 |

请求示例：

```
GET /api/items/1/comments?page=1&size=20
```

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "total": 2,
    "list": [
      {
        "id": 2,
        "itemId": 1,
        "userId": 3,
        "content": "我也想要这本，如果前面同学不要了可以联系我。",
        "userNickname": "张浩然",
        "userAvatar": "",
        "createdAt": "2026-12-13T11:42:00.000Z"
      }
    ],
    "page": 1,
    "size": 20
  }
}
```

### 5.2 发表物品评论

- **方法 / 路径**：`POST /api/items/:id/comments`
- **是否需登录**：是
- **是否需管理员**：否
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| content | string | 是 | 评论内容，1-200 字 |

请求示例：

```json
{
  "content": "请问周末可以在图书馆门口自取吗？"
}
```

成功响应：

```json
{
  "code": 0,
  "message": "评论成功",
  "data": {
    "id": 21,
    "itemId": 1,
    "userId": 2,
    "content": "请问周末可以在图书馆门口自取吗？",
    "userNickname": "林小雨",
    "userAvatar": "",
    "createdAt": "2026-12-14T08:00:00.000Z"
  }
}
```

### 6. 发布物品

- **方法 / 路径**：`POST /api/items`
- **是否需登录**：是
- **是否需管理员**：否
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| title | string | 是 | 标题，最长 100 |
| description | string | 否 | 描述 |
| categoryId | number | 是 | 分类 ID |
| conditionLevel | string | 否 | 成色，默认「轻微使用」 |
| exchangeType | string | 否 | 交易方式，默认「赠送」 |
| tags | string[] | 否 | 标签数组（兼容 `expectedTags` 字符串） |
| location | string | 否 | 位置 |
| distanceKm | number | 是 | 0-100 之间的公里数 |
| availableTime | string | 否 | 可用时间，逗号分隔 |
| imagePath | string | 否 | 本地图片路径，非法时使用 `/images/item-other.svg` |

请求示例：

```json
{
  "title": "闲置台灯 护眼款",
  "description": "宿舍搬迁，台灯九成新，三档调光，希望送给需要的同学。",
  "categoryId": 4,
  "conditionLevel": "几乎全新",
  "exchangeType": "赠送",
  "tags": ["台灯", "宿舍", "护眼"],
  "location": "北区 2 号宿舍楼",
  "distanceKm": 0.5,
  "availableTime": "工作日晚间,周末白天",
  "imagePath": "/images/item-life.svg"
}
```

成功响应：

```json
{
  "code": 0,
  "message": "发布成功",
  "data": {
    "id": 41,
    "title": "闲置台灯 护眼款",
    "description": "宿舍搬迁，台灯九成新，三档调光，希望送给需要的同学。",
    "categoryId": 4,
    "categoryName": "生活用品",
    "conditionLevel": "几乎全新",
    "exchangeType": "赠送",
    "expectedTags": "台灯,宿舍,护眼",
    "tags": ["台灯", "宿舍", "护眼"],
    "location": "北区 2 号宿舍楼",
    "distanceKm": 0.5,
    "availableTime": "工作日晚间,周末白天",
    "ownerId": 2,
    "ownerNickname": "林小雨",
    "ownerPhone": "13800000002",
    "ownerAvatar": "",
    "status": "available",
    "imagePath": "/images/item-life.svg",
    "createdAt": "2026-12-07T09:10:00.000Z",
    "favorited": false,
    "recommendations": []
  }
}
```

失败响应：

```json
{
  "code": 401,
  "message": "未登录",
  "data": null
}
```

## 三、分类

### 7. 分类列表

- **方法 / 路径**：`GET /api/categories`
- **是否需登录**：否
- **是否需管理员**：否
- **请求参数**：无
- **说明**：分类数量固定且较少，直接返回数组，不做分页。

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": [
    { "id": 1, "name": "数码", "icon": "/images/item-digital.svg", "sortOrder": 1, "itemCount": 8, "createdAt": "2026-11-07T08:00:00.000Z" },
    { "id": 2, "name": "书籍", "icon": "/images/item-book.svg", "sortOrder": 2, "itemCount": 7, "createdAt": "2026-11-07T08:00:00.000Z" },
    { "id": 3, "name": "衣物", "icon": "/images/item-clothes.svg", "sortOrder": 3, "itemCount": 6, "createdAt": "2026-11-07T08:00:00.000Z" },
    { "id": 4, "name": "生活用品", "icon": "/images/item-life.svg", "sortOrder": 4, "itemCount": 7, "createdAt": "2026-11-07T08:00:00.000Z" },
    { "id": 5, "name": "运动户外", "icon": "/images/item-sport.svg", "sortOrder": 5, "itemCount": 6, "createdAt": "2026-11-07T08:00:00.000Z" },
    { "id": 6, "name": "其他", "icon": "/images/item-other.svg", "sortOrder": 6, "itemCount": 6, "createdAt": "2026-11-07T08:00:00.000Z" }
  ]
}
```

## 四、用户

> 本章接口均需登录（`xu_requireAuth`），未登录返回 `401 未登录`。

### 8. 我的发布

- **方法 / 路径**：`GET /api/user/items`
- **是否需登录**：是
- **是否需管理员**：否
- **请求 Query**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10 |

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "total": 2,
    "list": [
      {
        "id": 1,
        "title": "九成新机械键盘 87 键青轴",
        "description": "使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。",
        "categoryId": 1,
        "categoryName": "数码",
        "conditionLevel": "几乎全新",
        "exchangeType": "低价转让",
        "expectedTags": "键盘,外设,电脑",
        "tags": ["键盘", "外设", "电脑"],
        "location": "东区 3 号宿舍楼",
        "distanceKm": 0.4,
        "availableTime": "工作日晚间,周末白天",
        "ownerId": 2,
        "ownerNickname": "林小雨",
        "ownerPhone": "13800000002",
        "ownerAvatar": "",
        "status": "available",
        "imagePath": "/images/item-digital.svg",
        "createdAt": "2026-12-07T08:30:00.000Z",
        "favorited": false
      }
    ],
    "page": 1,
    "size": 10
  }
}
```

### 9. 我的匹配记录

- **方法 / 路径**：`GET /api/user/matches`
- **是否需登录**：是
- **是否需管理员**：否
- **请求 Query**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10 |

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "total": 1,
    "list": [
      {
        "id": 1,
        "userId": 2,
        "userNickname": "林小雨",
        "demandFeatures": {
          "categoryId": 1,
          "exchangeType": "低价转让",
          "conditionLevel": "几乎全新",
          "distanceKm": 5,
          "availableTime": "工作日晚间,周末白天",
          "tags": ["键盘", "电脑"]
        },
        "resultItemId": 1,
        "resultItemTitle": "九成新机械键盘 87 键青轴",
        "resultItemImagePath": "/images/item-digital.svg",
        "matchScore": 92.5,
        "llmExplanation": "第 1 件物品与你的需求在类别、交易方式和可用时间上完全一致，距离也很近，建议优先联系。",
        "status": "success",
        "createdAt": "2026-12-07T08:40:00.000Z"
      }
    ],
    "page": 1,
    "size": 10
  }
}
```

### 10. 我的收藏列表

- **方法 / 路径**：`GET /api/user/favorites`
- **是否需登录**：是
- **是否需管理员**：否
- **请求 Query**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10 |

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "total": 1,
    "list": [
      {
        "id": 7,
        "title": "Kindle 电子书阅读器",
        "description": "墨水屏护眼，电池耐用，已恢复出厂设置，想换一台蓝牙耳机。",
        "categoryId": 1,
        "categoryName": "数码",
        "conditionLevel": "几乎全新",
        "exchangeType": "物物交换",
        "expectedTags": "Kindle,阅读,电子书",
        "tags": ["Kindle", "阅读", "电子书"],
        "location": "图书馆三楼",
        "distanceKm": 1,
        "availableTime": "周末白天,周末晚间",
        "ownerId": 8,
        "ownerNickname": "孙悦",
        "ownerPhone": "13800000008",
        "ownerAvatar": "",
        "status": "available",
        "imagePath": "/images/item-digital.svg",
        "createdAt": "2026-12-05T15:30:00.000Z",
        "favorited": true,
        "favoriteCreatedAt": "2026-12-07T00:30:00.000Z"
      }
    ],
    "page": 1,
    "size": 10
  }
}
```

### 11. 收藏物品

- **方法 / 路径**：`POST /api/user/favorites/:itemId`
- **是否需登录**：是
- **是否需管理员**：否
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| itemId | number | 是 | 物品 ID |

请求示例：

```
POST /api/user/favorites/1
```

成功响应：

```json
{
  "code": 0,
  "message": "收藏成功",
  "data": {
    "itemId": 1,
    "favorited": true
  }
}
```

失败响应：

```json
{
  "code": 404,
  "message": "物品不存在",
  "data": null
}
```

### 12. 取消收藏

- **方法 / 路径**：`DELETE /api/user/favorites/:itemId`
- **是否需登录**：是
- **是否需管理员**：否
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| itemId | number | 是 | 物品 ID |

请求示例：

```
DELETE /api/user/favorites/1
```

成功响应：

```json
{
  "code": 0,
  "message": "已取消收藏",
  "data": {
    "itemId": 1,
    "favorited": false
  }
}
```

## 五、匹配

### 13. 智能匹配（算法）

- **方法 / 路径**：`POST /api/match/match`
- **是否需登录**：否
- **是否需管理员**：否
- **说明**：六特征加权算法（类别 0.25 / 交易方式 0.20 / 距离 0.20 / 成色 0.15 / 时间 0.10 / 标签 0.10），类别与交易方式同时为 0 分时总分乘 0.3，返回 Top-5。
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| categoryId | number | 否 | 需求分类 ID |
| exchangeType | string | 否 | 期望交易方式 |
| conditionLevel | string | 否 | 期望成色 |
| distanceKm | number | 否 | 可接受最大距离（公里） |
| availableTime | string | 否 | 可用时间，逗号分隔 |
| tags | string[] | 否 | 需求标签 |

请求示例：

```json
{
  "categoryId": 1,
  "exchangeType": "低价转让",
  "conditionLevel": "几乎全新",
  "distanceKm": 5,
  "availableTime": "工作日晚间,周末白天",
  "tags": ["键盘", "电脑"]
}
```

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "list": [
      {
        "item": {
          "id": 1,
          "title": "九成新机械键盘 87 键青轴",
          "description": "使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。",
          "categoryId": 1,
          "categoryName": "数码",
          "conditionLevel": "几乎全新",
          "exchangeType": "低价转让",
          "expectedTags": "键盘,外设,电脑",
          "tags": ["键盘", "外设", "电脑"],
          "location": "东区 3 号宿舍楼",
          "distanceKm": 0.4,
          "availableTime": "工作日晚间,周末白天",
          "ownerId": 2,
          "ownerNickname": "林小雨",
          "ownerPhone": "13800000002",
          "ownerAvatar": "",
          "status": "available",
          "imagePath": "/images/item-digital.svg",
          "createdAt": "2026-12-07T08:30:00.000Z"
        },
        "score": 95,
        "matchedFeatures": [
          "类别一致（数码）",
          "交易方式一致（低价转让）",
          "距离较近（0.4 km）",
          "成色完全一致",
          "可用时间完全匹配",
          "标签匹配 2 个（键盘、电脑）"
        ],
        "mismatchedFeatures": [],
        "featureScores": {
          "category": 1,
          "exchange": 1,
          "distance": 1,
          "condition": 1,
          "time": 1,
          "tags": 0.4
        }
      }
    ]
  }
}
```

### 14. AI 解读（大模型）

- **方法 / 路径**：`POST /api/match/explain`
- **是否需登录**：否
- **是否需管理员**：否
- **说明**：由后端代理调用 SiliconFlow（模型 `deepseek-ai/DeepSeek-V4-Flash`），API Key 仅存于后端 `.env`；超时 50 秒，相同请求使用内存缓存，失败时返回降级文案。
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| candidates | array | 是 | 候选数组，元素包含 `item`、`score`、`matchedFeatures`、`mismatchedFeatures` |
| userNeeds | object | 否 | 用户需求特征 |
| question | string | 否 | 用户追问 |

请求示例：

```json
{
  "userNeeds": {
    "categoryId": 1,
    "exchangeType": "低价转让",
    "conditionLevel": "几乎全新",
    "distanceKm": 5,
    "availableTime": "工作日晚间,周末白天",
    "tags": ["键盘", "电脑"]
  },
  "candidates": [
    {
      "item": { "id": 1, "title": "九成新机械键盘 87 键青轴" },
      "score": 95,
      "matchedFeatures": ["类别一致（数码）", "交易方式一致（低价转让）", "距离较近（0.4 km）"],
      "mismatchedFeatures": []
    }
  ],
  "question": "这几件里哪件最适合我？"
}
```

成功响应（AI 可用）：

```json
{
  "code": 0,
  "message": "AI 解读生成成功",
  "data": {
    "explanation": "第 1 件机械键盘与你的需求高度吻合：同属数码分类、同为低价转让，距离仅 0.4 公里，晚间和周末都能当面交易。建议优先联系发布者，约在宿舍楼下或图书馆大厅等公共场所验货，确认键帽与轴体手感后再付款。",
    "available": true
  }
}
```

AI 不可用时的降级响应：

```json
{
  "code": 0,
  "message": "AI 解读暂不可用",
  "data": {
    "explanation": "AI 解读暂不可用，请参考上方算法结果",
    "available": false
  }
}
```

失败响应：

```json
{
  "code": 400,
  "message": "candidates 需为数组",
  "data": null
}
```

## 六、后台管理

> 本章接口均需管理员（`xu_requireAdmin`），未登录或非管理员统一返回 `401 未登录`。

### 15. 后台物品列表

- **方法 / 路径**：`GET /api/admin/items`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Query**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10 |
| kw | string | 否 | 关键词，匹配标题 / 描述 / 标签 / 发布者昵称 |

请求示例：

```
GET /api/admin/items?page=1&size=10&kw=键盘
```

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "total": 1,
    "list": [
      {
        "id": 1,
        "title": "九成新机械键盘 87 键青轴",
        "description": "使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。",
        "categoryId": 1,
        "categoryName": "数码",
        "conditionLevel": "几乎全新",
        "exchangeType": "低价转让",
        "expectedTags": "键盘,外设,电脑",
        "tags": ["键盘", "外设", "电脑"],
        "location": "东区 3 号宿舍楼",
        "distanceKm": 0.4,
        "availableTime": "工作日晚间,周末白天",
        "ownerId": 2,
        "ownerNickname": "林小雨",
        "ownerPhone": "13800000002",
        "status": "available",
        "imagePath": "/images/item-digital.svg",
        "createdAt": "2026-12-07T08:30:00.000Z"
      }
    ],
    "page": 1,
    "size": 10
  }
}
```

### 16. 后台新增物品

- **方法 / 路径**：`POST /api/admin/items`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| title | string | 是 | 标题 |
| description | string | 否 | 描述 |
| categoryId | number | 是 | 分类 ID |
| conditionLevel | string | 否 | 成色 |
| exchangeType | string | 否 | 交易方式 |
| tags | string[] | 否 | 标签 |
| location | string | 否 | 位置 |
| distanceKm | number | 是 | 距离（公里） |
| availableTime | string | 否 | 可用时间 |
| imagePath | string | 否 | 图片路径 |
| ownerId | number | 否 | 发布者 ID，默认当前管理员 |
| status | string | 否 | available / matched / done，默认 available |

请求示例：

```json
{
  "title": "图书馆占座用折叠椅",
  "description": "管理员代录的公共物品，供同学们临时借用。",
  "categoryId": 4,
  "conditionLevel": "轻微使用",
  "exchangeType": "免费借用",
  "tags": ["折叠椅", "图书馆"],
  "location": "图书馆一楼服务台",
  "distanceKm": 0.3,
  "availableTime": "工作日白天",
  "imagePath": "/images/item-life.svg",
  "ownerId": 2,
  "status": "available"
}
```

成功响应：

```json
{
  "code": 0,
  "message": "新增物品成功",
  "data": {
    "id": 41,
    "title": "图书馆占座用折叠椅",
    "description": "管理员代录的公共物品，供同学们临时借用。",
    "categoryId": 4,
    "categoryName": "生活用品",
    "conditionLevel": "轻微使用",
    "exchangeType": "免费借用",
    "expectedTags": "折叠椅,图书馆",
    "tags": ["折叠椅", "图书馆"],
    "location": "图书馆一楼服务台",
    "distanceKm": 0.3,
    "availableTime": "工作日白天",
    "ownerId": 2,
    "ownerNickname": "林小雨",
    "ownerPhone": "13800000002",
    "status": "available",
    "imagePath": "/images/item-life.svg",
    "createdAt": "2026-12-07T09:20:00.000Z"
  }
}
```

### 17. 后台编辑物品

- **方法 / 路径**：`PUT /api/admin/items/:id`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 物品 ID |

- **请求 Body**：字段同「后台新增物品」，均可选，未传字段沿用原值。

请求示例：

```json
{
  "status": "matched",
  "distanceKm": 0.2
}
```

成功响应：

```json
{
  "code": 0,
  "message": "修改物品成功",
  "data": {
    "id": 1,
    "title": "九成新机械键盘 87 键青轴",
    "description": "使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。",
    "categoryId": 1,
    "categoryName": "数码",
    "conditionLevel": "几乎全新",
    "exchangeType": "低价转让",
    "expectedTags": "键盘,外设,电脑",
    "tags": ["键盘", "外设", "电脑"],
    "location": "东区 3 号宿舍楼",
    "distanceKm": 0.2,
    "availableTime": "工作日晚间,周末白天",
    "ownerId": 2,
    "ownerNickname": "林小雨",
    "ownerPhone": "13800000002",
    "status": "matched",
    "imagePath": "/images/item-digital.svg",
    "createdAt": "2026-12-07T08:30:00.000Z"
  }
}
```

### 18. 后台删除物品

- **方法 / 路径**：`DELETE /api/admin/items/:id`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 物品 ID |

成功响应：

```json
{
  "code": 0,
  "message": "删除物品成功",
  "data": {
    "id": 41
  }
}
```

### 19. 后台分类列表

- **方法 / 路径**：`GET /api/admin/categories`
- **是否需登录**：是
- **是否需管理员**：是
- **请求参数**：无
- **说明**：返回数组，含每个分类的物品数量。

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": [
    { "id": 1, "name": "数码", "icon": "/images/item-digital.svg", "sortOrder": 1, "itemCount": 8, "createdAt": "2026-11-07T08:00:00.000Z" },
    { "id": 2, "name": "书籍", "icon": "/images/item-book.svg", "sortOrder": 2, "itemCount": 7, "createdAt": "2026-11-07T08:00:00.000Z" }
  ]
}
```

### 20. 后台新增分类

- **方法 / 路径**：`POST /api/admin/categories`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| name | string | 是 | 分类名称，唯一 |
| icon | string | 否 | 图标路径，默认 `/images/item-other.svg` |
| sortOrder | number | 否 | 排序值，默认 0 |

请求示例：

```json
{
  "name": "乐器",
  "icon": "/images/item-other.svg",
  "sortOrder": 7
}
```

成功响应：

```json
{
  "code": 0,
  "message": "新增分类成功",
  "data": {
    "id": 7,
    "name": "乐器",
    "icon": "/images/item-other.svg",
    "sortOrder": 7,
    "itemCount": 0
  }
}
```

### 21. 后台编辑分类

- **方法 / 路径**：`PUT /api/admin/categories/:id`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 分类 ID |

- **请求 Body**：`name`、`icon`、`sortOrder` 均可选，未传沿用原值。

请求示例：

```json
{
  "name": "数码电子",
  "sortOrder": 1
}
```

成功响应：

```json
{
  "code": 0,
  "message": "修改分类成功",
  "data": {
    "id": 1,
    "name": "数码电子",
    "icon": "/images/item-digital.svg",
    "sortOrder": 1
  }
}
```

### 22. 后台删除分类

- **方法 / 路径**：`DELETE /api/admin/categories/:id`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 分类 ID |

成功响应：

```json
{
  "code": 0,
  "message": "删除分类成功",
  "data": {
    "id": 7
  }
}
```

分类下仍有物品时的失败响应：

```json
{
  "code": 400,
  "message": "该分类下仍有物品，无法删除",
  "data": null
}
```

### 23. 后台用户列表

- **方法 / 路径**：`GET /api/admin/users`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Query**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10 |
| kw | string | 否 | 关键词，匹配用户名 / 昵称 / 邮箱 |

请求示例：

```
GET /api/admin/users?page=1&size=10&kw=linxiaoyu
```

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "total": 1,
    "list": [
      {
        "id": 2,
        "username": "linxiaoyu",
        "nickname": "林小雨",
        "email": "linxiaoyu@campus.edu.cn",
        "phone": "13800000002",
        "role": "user",
        "status": 1,
        "itemCount": 2,
        "createdAt": "2026-11-08T08:00:00.000Z"
      }
    ],
    "page": 1,
    "size": 10
  }
}
```

### 24. 后台编辑用户

- **方法 / 路径**：`PUT /api/admin/users/:id`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 用户 ID |

- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| nickname | string | 否 | 昵称，不能为空 |
| email | string | 否 | 邮箱，需符合格式 |
| role | string | 否 | user / admin；不能取消自己的管理员权限 |

请求示例：

```json
{
  "nickname": "林小雨",
  "email": "linxiaoyu@campus.edu.cn",
  "role": "user"
}
```

成功响应：

```json
{
  "code": 0,
  "message": "修改用户成功",
  "data": {
    "id": 2,
    "nickname": "林小雨",
    "email": "linxiaoyu@campus.edu.cn",
    "role": "user"
  }
}
```

### 25. 后台删除用户

- **方法 / 路径**：`DELETE /api/admin/users/:id`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 用户 ID，不能是当前登录账号 |

成功响应：

```json
{
  "code": 0,
  "message": "删除用户成功",
  "data": {
    "id": 21
  }
}
```

### 26. 后台匹配记录列表

- **方法 / 路径**：`GET /api/admin/matches`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Query**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页数量，默认 10 |
| kw | string | 否 | 关键词，匹配用户昵称 / 用户名 / 物品标题 / AI 解读 |

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "total": 1,
    "list": [
      {
        "id": 1,
        "userId": 2,
        "userNickname": "林小雨",
        "demandFeatures": {
          "categoryId": 1,
          "exchangeType": "低价转让",
          "conditionLevel": "几乎全新",
          "distanceKm": 5,
          "availableTime": "工作日晚间,周末白天",
          "tags": ["键盘", "电脑"]
        },
        "resultItemId": 1,
        "resultItemTitle": "九成新机械键盘 87 键青轴",
        "resultItemImagePath": "/images/item-digital.svg",
        "matchScore": 92.5,
        "llmExplanation": "第 1 件物品与你的需求在类别、交易方式和可用时间上完全一致，距离也很近，建议优先联系。",
        "status": "success",
        "createdAt": "2026-12-07T08:40:00.000Z"
      }
    ],
    "page": 1,
    "size": 10
  }
}
```

### 27. 后台删除匹配记录

- **方法 / 路径**：`DELETE /api/admin/matches/:id`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Path 参数**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| id | number | 是 | 匹配记录 ID |

成功响应：

```json
{
  "code": 0,
  "message": "删除匹配记录成功",
  "data": {
    "id": 1
  }
}
```

### 28. 后台仪表盘统计

- **方法 / 路径**：`GET /api/admin/stats`
- **是否需登录**：是
- **是否需管理员**：是
- **请求参数**：无
- **说明**：返回四类总数、分类分布与近 7 天匹配趋势，供仪表盘统计卡片与本地 ECharts 使用。

成功响应：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "itemTotal": 40,
    "userTotal": 20,
    "categoryTotal": 6,
    "matchTotal": 20,
    "categoryDistribution": [
      { "name": "数码", "value": 8 },
      { "name": "书籍", "value": 7 },
      { "name": "衣物", "value": 6 },
      { "name": "生活用品", "value": 7 },
      { "name": "运动户外", "value": 6 },
      { "name": "其他", "value": 6 }
    ],
    "last7DaysMatches": [
      { "date": "2026-12-01", "count": 2 },
      { "date": "2026-12-02", "count": 3 },
      { "date": "2026-12-03", "count": 1 },
      { "date": "2026-12-04", "count": 4 },
      { "date": "2026-12-05", "count": 2 },
      { "date": "2026-12-06", "count": 5 },
      { "date": "2026-12-07", "count": 3 }
    ]
  }
}
```

未登录 / 非管理员响应：

```json
{
  "code": 401,
  "message": "未登录",
  "data": null
}
```

## 七、AI 客服

### 29. AI 客服对话

- **方法 / 路径**：`POST /api/support/chat`
- **是否需登录**：否
- **是否需管理员**：否
- **说明**：关于页（`frontend/about.html#xu_about_support`）的 AI 客服「小互」使用。后端代理 SiliconFlow（模型 `deepseek-ai/DeepSeek-V4-Flash`），API Key 仅存于 `backend/.env`；超时 30 秒。未配置密钥或调用失败时，后端按关键词回退到本地常见问题知识库，并返回 `available: false`。
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| question | string | 是 | 用户问题，1~200 字 |
| history | array | 否 | 最近对话，元素为 `{ role: 'user' \| 'assistant', content }`，服务端只取最近 6 条 |

请求示例：

```json
{
  "question": "怎么发布闲置物品？",
  "history": []
}
```

成功响应（AI 可用）：

```json
{
  "code": 0,
  "message": "AI 客服已回复",
  "data": {
    "answer": "点击顶部导航「发布闲置」，填写标题、描述、分类、成色、距离、地点、可用时间和标签，再选择交易方式（赠送 / 低价转让 / 物物交换 / 免费借用）即可发布。",
    "available": true
  }
}
```

AI 不可用时的降级响应（本地知识库）：

```json
{
  "code": 0,
  "message": "AI 客服暂时不可用，已给出常见问题解答",
  "data": {
    "answer": "登录后打开「发布闲置」页，填写标题、描述、分类、成色、交易方式、距离、地点与可用时间，再选一张示意图提交即可。",
    "available": false
  }
}
```

失败响应：

```json
{
  "code": 400,
  "message": "问题不要超过 200 字",
  "data": null
}
```

## 附录：数据库连接测试

### 30. 测试 MySQL 连接

- **方法 / 路径**：`POST /api/xu_test_connection`
- **是否需登录**：否
- **是否需管理员**：否
- **说明**：数据库连接页 `/database.html` 使用。该接口不遵循统一响应结构，使用 HTTP 状态码 + `xu_success` 字段。

请求 Body：

```json
{
  "xu_username": "root",
  "xu_password": "0830"
}
```

成功响应：

```json
{
  "xu_success": true,
  "xu_message": "数据库连接成功",
  "xu_version": "8.0.30"
}
```

失败响应：

```json
{
  "xu_success": false,
  "xu_message": "连接失败：用户名或密码错误",
  "xu_code": "ER_ACCESS_DENIED_ERROR"
}
```

### 30. 后台新增用户

- **方法 / 路径**：`POST /api/admin/users`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| username | string | 是 | 用户名，唯一 |
| password | string | 是 | 密码，不少于 6 位，bcrypt 加密存储 |
| nickname | string | 否 | 昵称 |
| email | string | 否 | 邮箱，需符合格式 |
| role | string | 否 | user / admin，默认 user |

成功响应：

```json
{
  "code": 0,
  "message": "新增用户成功",
  "data": {
    "id": 21,
    "username": "xu_test_user",
    "nickname": "测试同学",
    "email": "test@campus.edu.cn",
    "role": "user",
    "createdAt": "2026-12-07T09:30:00.000Z"
  }
}
```

### 31. 后台新增匹配记录

- **方法 / 路径**：`POST /api/admin/matches`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| userId | number | 是 | 用户 ID，需存在 |
| resultItemId | number | 是 | 结果物品 ID，需存在 |
| demandFeatures | object/string | 否 | 需求特征，对象会序列化为 JSON |
| matchScore | number | 否 | 匹配分 0–100 |
| llmExplanation | string | 否 | AI 解读 |
| status | string | 否 | success / failed / pending，默认 success |

成功响应：

```json
{
  "code": 0,
  "message": "新增匹配记录成功",
  "data": {
    "id": 21,
    "userId": 2,
    "userNickname": "林小雨",
    "resultItemId": 1,
    "resultItemTitle": "九成新机械键盘 87 键青轴",
    "matchScore": 88.5,
    "llmExplanation": "类别与交易方式高度匹配。",
    "status": "pending",
    "createdAt": "2026-12-07T09:32:00.000Z"
  }
}
```

### 32. 后台更新匹配记录

- **方法 / 路径**：`PUT /api/admin/matches/:id`
- **是否需登录**：是
- **是否需管理员**：是
- **请求 Path 参数**：`id`（匹配记录 ID）
- **请求 Body**：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| matchScore | number | 否 | 匹配分 0–100 |
| llmExplanation | string | 否 | AI 解读 |
| status | string | 否 | success / failed / pending |

成功响应：

```json
{
  "code": 0,
  "message": "更新匹配记录成功",
  "data": {
    "id": 21,
    "matchScore": 91.5,
    "llmExplanation": "更新后的 AI 解读。",
    "status": "success"
  }
}
```
