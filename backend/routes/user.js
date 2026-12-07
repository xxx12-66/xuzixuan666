// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

const express = require('express');
const { xu_query } = require('../db');
const { xu_requireAuth } = require('../middleware/auth');
const { xu_ok, xu_fail } = require('../utils/response');
const { xu_wrap, xu_pagination } = require('../utils/xu_route');
const { xu_mapItem, xu_mapMatchRecord } = require('../utils/mapper');
const { xu_fetchItems } = require('./items');

const xu_router = express.Router();

xu_router.use(xu_requireAuth);

xu_router.get('/items', xu_wrap(async function (xu_req, xu_res) {
  const xu_queryParams = xu_req.query || {};
  const xu_data = await xu_fetchItems({
    page: xu_queryParams.page,
    size: xu_queryParams.size,
    ownerId: xu_req.xu_user.id,
    userId: xu_req.xu_user.id
  });
  xu_ok(xu_res, xu_data);
}));

xu_router.get('/matches', xu_wrap(async function (xu_req, xu_res) {
  const xu_pageInfo = xu_pagination(xu_req.query || {});
  const xu_countRows = await xu_query('SELECT COUNT(*) AS xu_total FROM xu_match_record WHERE user_id = ?', [xu_req.xu_user.id]);
  const xu_total = Number(xu_countRows[0].xu_total);

  const xu_rows = await xu_query(
    'SELECT m.*, i.title AS result_item_title, i.image_path AS result_item_image_path, u.nickname AS user_nickname ' +
    'FROM xu_match_record m LEFT JOIN xu_item i ON m.result_item_id = i.id LEFT JOIN xu_user u ON m.user_id = u.id ' +
    'WHERE m.user_id = ? ORDER BY m.created_at DESC, m.id DESC LIMIT ' + xu_pageInfo.size + ' OFFSET ' + xu_pageInfo.offset,
    [xu_req.xu_user.id]
  );

  xu_ok(xu_res, {
    total: xu_total,
    list: xu_rows.map(xu_mapMatchRecord),
    page: xu_pageInfo.page,
    size: xu_pageInfo.size
  });
}));

xu_router.get('/favorites', xu_wrap(async function (xu_req, xu_res) {
  const xu_pageInfo = xu_pagination(xu_req.query || {});
  const xu_countRows = await xu_query('SELECT COUNT(*) AS xu_total FROM xu_favorite WHERE user_id = ?', [xu_req.xu_user.id]);
  const xu_total = Number(xu_countRows[0].xu_total);

  const xu_rows = await xu_query(
    'SELECT i.*, c.name AS category_name, u.nickname AS owner_nickname, u.phone AS owner_phone, u.avatar AS owner_avatar, ' +
    'f.created_at AS favorite_created_at, 1 AS favorited ' +
    'FROM xu_favorite f JOIN xu_item i ON f.item_id = i.id ' +
    'LEFT JOIN xu_category c ON i.category_id = c.id LEFT JOIN xu_user u ON i.owner_id = u.id ' +
    'WHERE f.user_id = ? ORDER BY f.created_at DESC, f.id DESC LIMIT ' + xu_pageInfo.size + ' OFFSET ' + xu_pageInfo.offset,
    [xu_req.xu_user.id]
  );

  const xu_list = xu_rows.map(function (xu_row) {
    const xu_item = xu_mapItem(xu_row);
    xu_item.favoriteCreatedAt = xu_row.favorite_created_at;
    return xu_item;
  });

  xu_ok(xu_res, {
    total: xu_total,
    list: xu_list,
    page: xu_pageInfo.page,
    size: xu_pageInfo.size
  });
}));

xu_router.post('/favorites/:itemId', xu_wrap(async function (xu_req, xu_res) {
  const xu_itemId = parseInt(xu_req.params.itemId, 10);
  if (!Number.isFinite(xu_itemId) || xu_itemId < 1) {
    xu_fail(xu_res, 400, '物品 ID 不合法');
    return;
  }
  const xu_itemRows = await xu_query('SELECT id FROM xu_item WHERE id = ? LIMIT 1', [xu_itemId]);
  if (xu_itemRows.length === 0) {
    xu_fail(xu_res, 404, '物品不存在');
    return;
  }
  await xu_query('INSERT IGNORE INTO xu_favorite (user_id, item_id) VALUES (?, ?)', [xu_req.xu_user.id, xu_itemId]);
  xu_ok(xu_res, { itemId: xu_itemId, favorited: true }, '收藏成功');
}));

xu_router.delete('/favorites/:itemId', xu_wrap(async function (xu_req, xu_res) {
  const xu_itemId = parseInt(xu_req.params.itemId, 10);
  if (!Number.isFinite(xu_itemId) || xu_itemId < 1) {
    xu_fail(xu_res, 400, '物品 ID 不合法');
    return;
  }
  await xu_query('DELETE FROM xu_favorite WHERE user_id = ? AND item_id = ?', [xu_req.xu_user.id, xu_itemId]);
  xu_ok(xu_res, { itemId: xu_itemId, favorited: false }, '已取消收藏');
}));

module.exports = xu_router;
