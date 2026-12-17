// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

'use strict';

const express = require('express');
const { xu_query } = require('../db');
const { xu_optionalAuth, xu_requireAuth } = require('../middleware/auth');
const { xu_ok, xu_fail } = require('../utils/response');
const { xu_wrap, xu_pagination } = require('../utils/xu_route');
const { xu_mapItem, xu_splitTags } = require('../utils/mapper');

const xu_router = express.Router();

const xu_imagePaths = [
  '/images/item-digital.svg',
  '/images/item-book.svg',
  '/images/item-clothes.svg',
  '/images/item-life.svg',
  '/images/item-sport.svg',
  '/images/item-other.svg'
];

const xu_conditionLevels = ['全新', '几乎全新', '轻微使用', '明显使用', '有磨损'];
const xu_exchangeTypes = ['赠送','物物交换','低价转让','免费借用'];

/**
 * 评论行映射为前端结构
 * @param {object} xu_row 评论行
 * @returns {object}
 */
function xu_mapComment(xu_row) {
  return {
    id: xu_row.id,
    itemId: xu_row.item_id,
    userId: xu_row.user_id,
    content: xu_row.content,
    userNickname: xu_row.user_nickname || '校园同学',
    userAvatar: xu_row.user_avatar || '',
    createdAt: xu_row.created_at
  };
}

const xu_itemSelect = 'SELECT i.*, c.name AS category_name, u.nickname AS owner_nickname, u.phone AS owner_phone, u.avatar AS owner_avatar, ' +
  '(SELECT COUNT(*) FROM xu_favorite f WHERE f.item_id = i.id) AS favorite_count, ' +
  '(SELECT COUNT(*) FROM xu_comment cm WHERE cm.item_id = i.id AND cm.status = 1) AS comment_count ' +
  'FROM xu_item i LEFT JOIN xu_category c ON i.category_id = c.id LEFT JOIN xu_user u ON i.owner_id = u.id ';

/**
 * 为物品列表标记当前用户是否已收藏
 * @param {object[]} xu_items 物品列表
 * @param {number|undefined} xu_userId 当前用户 ID
 * @returns {Promise<object[]>}
 */
async function xu_markFavorites(xu_items, xu_userId) {
  if (!xu_userId || xu_items.length === 0) {
    return xu_items;
  }
  const xu_ids = xu_items.map(function (xu_item) {
    return xu_item.id;
  });
  const xu_placeholders = xu_ids.map(function () {
    return '?';
  }).join(',');
  const xu_rows = await xu_query(
    'SELECT item_id FROM xu_favorite WHERE user_id = ? AND item_id IN (' + xu_placeholders + ')',
    [xu_userId].concat(xu_ids)
  );
  const xu_favoriteSet = new Set(xu_rows.map(function (xu_row) {
    return xu_row.item_id;
  }));
  xu_items.forEach(function (xu_item) {
    xu_item.favorited = xu_favoriteSet.has(xu_item.id);
  });
  return xu_items;
}

/**
 * 按条件分页查询物品
 * @param {object} xu_options 查询条件
 * @returns {Promise<object>}
 */
async function xu_fetchItems(xu_options) {
  const xu_pageInfo = xu_pagination({ page: xu_options.page, size: xu_options.size });
  const xu_where = [];
  const xu_params = [];

  if (xu_options.categoryId) {
    xu_where.push('i.category_id = ?');
    xu_params.push(xu_options.categoryId);
  }
  if (xu_options.condition) {
    xu_where.push('i.condition_level = ?');
    xu_params.push(xu_options.condition);
  }
  if (xu_options.exchangeType) {
    xu_where.push('i.exchange_type = ?');
    xu_params.push(xu_options.exchangeType);
  }
  if (xu_options.maxDistance) {
    xu_where.push('i.distance_km <= ?');
    xu_params.push(xu_options.maxDistance);
  }
  if (xu_options.keyword) {
    xu_where.push('(i.title LIKE ? OR i.description LIKE ? OR i.expected_tags LIKE ? OR i.location LIKE ?)');
    const xu_like = '%' + xu_options.keyword + '%';
    xu_params.push(xu_like, xu_like, xu_like, xu_like);
  }
  if (xu_options.ownerId) {
    xu_where.push('i.owner_id = ?');
    xu_params.push(xu_options.ownerId);
  }

  const xu_whereSql = xu_where.length > 0 ? ' WHERE ' + xu_where.join(' AND ') : '';
  const xu_countRows = await xu_query('SELECT COUNT(*) AS xu_total FROM xu_item i' + xu_whereSql, xu_params);
  const xu_total = Number(xu_countRows[0].xu_total);

  // latest：最新发布；hot：最多浏览；wanted：最多人想要
  let xu_orderSql = 'i.created_at DESC, i.id DESC';
  if (xu_options.sort === 'hot') {
    xu_orderSql = 'i.view_count DESC, favorite_count DESC, i.created_at DESC';
  } else if (xu_options.sort === 'wanted') {
    xu_orderSql = 'favorite_count DESC, i.view_count DESC, i.created_at DESC';
  }

  const xu_rows = await xu_query(
    xu_itemSelect + xu_whereSql + ' ORDER BY ' + xu_orderSql + ' LIMIT ' + xu_pageInfo.size + ' OFFSET ' + xu_pageInfo.offset,
    xu_params
  );
  const xu_list = xu_rows.map(xu_mapItem);
  await xu_markFavorites(xu_list, xu_options.userId);

  return {
    total: xu_total,
    list: xu_list,
    page: xu_pageInfo.page,
    size: xu_pageInfo.size
  };
}

/**
 * 查询单个物品详情
 * @param {number} xu_id 物品 ID
 * @param {number|undefined} xu_userId 当前用户 ID
 * @returns {Promise<object|null>}
 */
async function xu_fetchItemDetail(xu_id, xu_userId) {
  const xu_rows = await xu_query(xu_itemSelect + ' WHERE i.id = ? LIMIT 1', [xu_id]);
  if (xu_rows.length === 0) {
    return null;
  }
  const xu_item = xu_mapItem(xu_rows[0]);

  const xu_recommendRows = await xu_query(
    xu_itemSelect + ' WHERE i.category_id = ? AND i.id <> ? ORDER BY ABS(i.distance_km - ?) ASC, i.created_at DESC LIMIT 5',
    [xu_rows[0].category_id, xu_id, xu_rows[0].distance_km]
  );
  xu_item.recommendations = xu_recommendRows.map(xu_mapItem);

  await xu_markFavorites([xu_item].concat(xu_item.recommendations), xu_userId);
  return xu_item;
}

/**
 * 解析物品提交字段
 * @param {object} xu_body 请求体
 * @returns {{ok:boolean, message?:string, value?:object}}
 */
function xu_parseItemInput(xu_body) {
  const xu_title = typeof xu_body.title === 'string' ? xu_body.title.trim() : '';
  const xu_description = typeof xu_body.description === 'string' ? xu_body.description.trim() : '';
  const xu_categoryId = parseInt(xu_body.categoryId, 10);
  const xu_conditionLevel = typeof xu_body.conditionLevel === 'string' ? xu_body.conditionLevel.trim() : '';
  const xu_exchangeType = typeof xu_body.exchangeType === 'string' ? xu_body.exchangeType.trim() : '';
  const xu_location = typeof xu_body.location === 'string' ? xu_body.location.trim() : '';
  const xu_distanceKm = Number(xu_body.distanceKm);
  const xu_availableTime = typeof xu_body.availableTime === 'string' ? xu_body.availableTime.trim() : '';
  const xu_imagePath = typeof xu_body.imagePath === 'string' ? xu_body.imagePath.trim() : '';
  const xu_tags = xu_splitTags(Array.isArray(xu_body.tags) ? xu_body.tags.join(',') : (xu_body.expectedTags || ''));

  if (!xu_title) {
    return { ok: false, message: '请填写物品标题' };
  }
  if (!Number.isFinite(xu_categoryId) || xu_categoryId < 1) {
    return { ok: false, message: '请选择物品分类' };
  }
  if (xu_conditionLevel && xu_conditionLevels.indexOf(xu_conditionLevel) < 0) {
    return { ok: false, message: '成色取值不合法' };
  }
  if (xu_exchangeType && xu_exchangeTypes.indexOf(xu_exchangeType) < 0) {
    return { ok: false, message: '交易方式取值不合法' };
  }
  if (!Number.isFinite(xu_distanceKm) || xu_distanceKm < 0 || xu_distanceKm > 100) {
    return { ok: false, message: '距离需为 0-100 之间的数字（公里）' };
  }

  return {
    ok: true,
    value: {
      title: xu_title.slice(0, 100),
      description: xu_description,
      categoryId: xu_categoryId,
      conditionLevel: xu_conditionLevel || '轻微使用',
      exchangeType: xu_exchangeType || '赠送',
      tags: xu_tags,
      location: xu_location,
      distanceKm: xu_distanceKm,
      availableTime: xu_availableTime,
      imagePath: xu_imagePaths.indexOf(xu_imagePath) >= 0 ? xu_imagePath : '/images/item-other.svg'
    }
  };
}

xu_router.get('/', xu_optionalAuth, xu_wrap(async function (xu_req, xu_res) {
  const xu_queryParams = xu_req.query || {};
  const xu_data = await xu_fetchItems({
    page: xu_queryParams.page,
    size: xu_queryParams.size,
    categoryId: xu_queryParams.categoryId,
    condition: xu_queryParams.condition,
    exchangeType: xu_queryParams.exchangeType,
    maxDistance: xu_queryParams.distance,
    keyword: xu_queryParams.keyword,
    sort: xu_queryParams.sort,
    userId: xu_req.xu_user ? xu_req.xu_user.id : null
  });
  xu_ok(xu_res, xu_data);
}));

xu_router.get('/search', xu_optionalAuth, xu_wrap(async function (xu_req, xu_res) {
  const xu_queryParams = xu_req.query || {};
  const xu_keyword = (xu_queryParams.kw || xu_queryParams.keyword || '').trim();
  const xu_data = await xu_fetchItems({
    page: xu_queryParams.page,
    size: xu_queryParams.size,
    keyword: xu_keyword,
    sort: xu_queryParams.sort,
    userId: xu_req.xu_user ? xu_req.xu_user.id : null
  });
  xu_ok(xu_res, xu_data);
}));

/**
 * 查询某个物品的评论列表
 */
xu_router.get('/:id/comments', xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '物品 ID 不合法');
    return;
  }

  const xu_itemRows = await xu_query('SELECT id FROM xu_item WHERE id = ? LIMIT 1', [xu_id]);
  if (xu_itemRows.length === 0) {
    xu_fail(xu_res, 404, '物品不存在');
    return;
  }

  const xu_pageInfo = xu_pagination({ page: xu_req.query.page, size: xu_req.query.size });
  const xu_countRows = await xu_query(
    'SELECT COUNT(*) AS xu_total FROM xu_comment WHERE item_id = ? AND status = 1',
    [xu_id]
  );
  const xu_rows = await xu_query(
    'SELECT cm.*, u.nickname AS user_nickname, u.avatar AS user_avatar ' +
    'FROM xu_comment cm LEFT JOIN xu_user u ON cm.user_id = u.id ' +
    'WHERE cm.item_id = ? AND cm.status = 1 ' +
    'ORDER BY cm.created_at DESC, cm.id DESC LIMIT ' + xu_pageInfo.size + ' OFFSET ' + xu_pageInfo.offset,
    [xu_id]
  );

  xu_ok(xu_res, {
    total: Number(xu_countRows[0].xu_total),
    list: xu_rows.map(xu_mapComment),
    page: xu_pageInfo.page,
    size: xu_pageInfo.size
  });
}));

/**
 * 发表评论（需要登录）
 */
xu_router.post('/:id/comments', xu_requireAuth, xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '物品 ID 不合法');
    return;
  }

  const xu_content = typeof xu_req.body.content === 'string' ? xu_req.body.content.trim() : '';
  if (!xu_content) {
    xu_fail(xu_res, 400, '请输入评论内容');
    return;
  }
  if (xu_content.length > 200) {
    xu_fail(xu_res, 400, '评论内容不能超过 200 字');
    return;
  }

  const xu_itemRows = await xu_query('SELECT id FROM xu_item WHERE id = ? LIMIT 1', [xu_id]);
  if (xu_itemRows.length === 0) {
    xu_fail(xu_res, 404, '物品不存在');
    return;
  }

  const xu_result = await xu_query(
    'INSERT INTO xu_comment (item_id, user_id, content, status) VALUES (?, ?, ?, 1)',
    [xu_id, xu_req.xu_user.id, xu_content]
  );
  const xu_rows = await xu_query(
    'SELECT cm.*, u.nickname AS user_nickname, u.avatar AS user_avatar ' +
    'FROM xu_comment cm LEFT JOIN xu_user u ON cm.user_id = u.id WHERE cm.id = ? LIMIT 1',
    [xu_result.insertId]
  );

  console.log('[xu_items] 用户 ' + xu_req.xu_user.username + ' 评论物品 ' + xu_id);
  xu_ok(xu_res, xu_mapComment(xu_rows[0]), '评论成功');
}));

xu_router.get('/:id', xu_optionalAuth, xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '物品 ID 不合法');
    return;
  }
  await xu_query('UPDATE xu_item SET view_count = view_count + 1 WHERE id = ?', [xu_id]);
  const xu_item = await xu_fetchItemDetail(xu_id, xu_req.xu_user ? xu_req.xu_user.id : null);
  if (!xu_item) {
    xu_fail(xu_res, 404, '物品不存在');
    return;
  }
  xu_ok(xu_res, xu_item);
}));

xu_router.post('/', xu_requireAuth, xu_wrap(async function (xu_req, xu_res) {
  const xu_parsed = xu_parseItemInput(xu_req.body || {});
  if (!xu_parsed.ok) {
    xu_fail(xu_res, 400, xu_parsed.message);
    return;
  }
  const xu_value = xu_parsed.value;

  const xu_categoryRows = await xu_query('SELECT id FROM xu_category WHERE id = ? LIMIT 1', [xu_value.categoryId]);
  if (xu_categoryRows.length === 0) {
    xu_fail(xu_res, 400, '分类不存在');
    return;
  }

  const xu_result = await xu_query(
    'INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      xu_value.title,
      xu_value.description,
      xu_value.categoryId,
      xu_value.conditionLevel,
      xu_value.exchangeType,
      xu_value.tags.join(','),
      xu_value.location,
      xu_value.distanceKm,
      xu_value.availableTime,
      xu_req.xu_user.id,
      'available',
      xu_value.imagePath
    ]
  );

  const xu_item = await xu_fetchItemDetail(xu_result.insertId, xu_req.xu_user.id);
  console.log('[xu_items] 用户 ' + xu_req.xu_user.username + ' 发布物品：' + xu_value.title);
  xu_ok(xu_res, xu_item, '发布成功');
}));

module.exports = xu_router;
module.exports.xu_fetchItems = xu_fetchItems;
module.exports.xu_fetchItemDetail = xu_fetchItemDetail;
module.exports.xu_parseItemInput = xu_parseItemInput;
module.exports.xu_imagePaths = xu_imagePaths;
module.exports.xu_conditionLevels = xu_conditionLevels;
module.exports.xu_exchangeTypes = xu_exchangeTypes;
