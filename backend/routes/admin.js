// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const { xu_query } = require('../db');
const { xu_requireAdmin } = require('../middleware/auth');
const { xu_ok, xu_fail } = require('../utils/response');
const { xu_wrap, xu_pagination } = require('../utils/xu_route');
const { xu_mapItem, xu_mapMatchRecord } = require('../utils/mapper');
const { xu_parseItemInput } = require('./items');

const xu_router = express.Router();

const xu_statusList = ['available', 'matched', 'done'];
const xu_roleList = ['user', 'admin'];
const xu_matchStatusList = ['success', 'failed', 'pending'];

xu_router.use(xu_requireAdmin);

/* ------------------------------ 物品管理 ------------------------------ */

xu_router.get('/items', xu_wrap(async function (xu_req, xu_res) {
  const xu_pageInfo = xu_pagination(xu_req.query || {});
  const xu_kw = (xu_req.query.kw || '').trim();
  const xu_where = [];
  const xu_params = [];
  if (xu_kw) {
    xu_where.push('(i.title LIKE ? OR i.description LIKE ? OR i.expected_tags LIKE ? OR u.nickname LIKE ?)');
    const xu_like = '%' + xu_kw + '%';
    xu_params.push(xu_like, xu_like, xu_like, xu_like);
  }
  const xu_whereSql = xu_where.length > 0 ? ' WHERE ' + xu_where.join(' AND ') : '';

  const xu_countRows = await xu_query(
    'SELECT COUNT(*) AS xu_total FROM xu_item i LEFT JOIN xu_user u ON i.owner_id = u.id' + xu_whereSql,
    xu_params
  );
  const xu_total = Number(xu_countRows[0].xu_total);

  const xu_rows = await xu_query(
    'SELECT i.*, c.name AS category_name, u.nickname AS owner_nickname, u.phone AS owner_phone ' +
    'FROM xu_item i LEFT JOIN xu_category c ON i.category_id = c.id LEFT JOIN xu_user u ON i.owner_id = u.id' +
    xu_whereSql + ' ORDER BY i.created_at DESC, i.id DESC LIMIT ' + xu_pageInfo.size + ' OFFSET ' + xu_pageInfo.offset,
    xu_params
  );

  xu_ok(xu_res, {
    total: xu_total,
    list: xu_rows.map(xu_mapItem),
    page: xu_pageInfo.page,
    size: xu_pageInfo.size
  });
}));

xu_router.post('/items', xu_wrap(async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  const xu_parsed = xu_parseItemInput(xu_body);
  if (!xu_parsed.ok) {
    xu_fail(xu_res, 400, xu_parsed.message);
    return;
  }
  const xu_value = xu_parsed.value;
  const xu_ownerId = xu_body.ownerId ? parseInt(xu_body.ownerId, 10) : xu_req.xu_user.id;
  const xu_status = xu_body.status && xu_statusList.indexOf(xu_body.status) >= 0 ? xu_body.status : 'available';

  if (!Number.isFinite(xu_ownerId) || xu_ownerId < 1) {
    xu_fail(xu_res, 400, '发布者 ID 不合法');
    return;
  }

  const xu_categoryRows = await xu_query('SELECT id FROM xu_category WHERE id = ? LIMIT 1', [xu_value.categoryId]);
  if (xu_categoryRows.length === 0) {
    xu_fail(xu_res, 400, '分类不存在');
    return;
  }
  const xu_ownerRows = await xu_query('SELECT id FROM xu_user WHERE id = ? LIMIT 1', [xu_ownerId]);
  if (xu_ownerRows.length === 0) {
    xu_fail(xu_res, 400, '发布者不存在');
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
      xu_ownerId,
      xu_status,
      xu_value.imagePath
    ]
  );

  const xu_rows = await xu_query(
    'SELECT i.*, c.name AS category_name, u.nickname AS owner_nickname, u.phone AS owner_phone ' +
    'FROM xu_item i LEFT JOIN xu_category c ON i.category_id = c.id LEFT JOIN xu_user u ON i.owner_id = u.id WHERE i.id = ?',
    [xu_result.insertId]
  );
  xu_ok(xu_res, xu_mapItem(xu_rows[0]), '新增物品成功');
}));

xu_router.put('/items/:id', xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '物品 ID 不合法');
    return;
  }
  const xu_rows = await xu_query('SELECT * FROM xu_item WHERE id = ? LIMIT 1', [xu_id]);
  if (xu_rows.length === 0) {
    xu_fail(xu_res, 404, '物品不存在');
    return;
  }
  const xu_row = xu_rows[0];
  const xu_body = xu_req.body || {};
  const xu_merged = {
    title: xu_body.title !== undefined ? xu_body.title : xu_row.title,
    description: xu_body.description !== undefined ? xu_body.description : xu_row.description,
    categoryId: xu_body.categoryId !== undefined ? xu_body.categoryId : xu_row.category_id,
    conditionLevel: xu_body.conditionLevel !== undefined ? xu_body.conditionLevel : xu_row.condition_level,
    exchangeType: xu_body.exchangeType !== undefined ? xu_body.exchangeType : xu_row.exchange_type,
    tags: xu_body.tags !== undefined ? xu_body.tags : (xu_body.expectedTags !== undefined ? xu_body.expectedTags : xu_row.expected_tags),
    expectedTags: xu_row.expected_tags,
    location: xu_body.location !== undefined ? xu_body.location : xu_row.location,
    distanceKm: xu_body.distanceKm !== undefined ? xu_body.distanceKm : xu_row.distance_km,
    availableTime: xu_body.availableTime !== undefined ? xu_body.availableTime : xu_row.available_time,
    imagePath: xu_body.imagePath !== undefined ? xu_body.imagePath : xu_row.image_path
  };

  const xu_parsed = xu_parseItemInput(xu_merged);
  if (!xu_parsed.ok) {
    xu_fail(xu_res, 400, xu_parsed.message);
    return;
  }
  const xu_value = xu_parsed.value;
  const xu_status = xu_body.status !== undefined ? xu_body.status : xu_row.status;
  if (xu_statusList.indexOf(xu_status) < 0) {
    xu_fail(xu_res, 400, '状态取值不合法');
    return;
  }
  const xu_ownerId = xu_body.ownerId !== undefined ? parseInt(xu_body.ownerId, 10) : xu_row.owner_id;
  if (!Number.isFinite(xu_ownerId) || xu_ownerId < 1) {
    xu_fail(xu_res, 400, '发布者 ID 不合法');
    return;
  }
  const xu_categoryRows = await xu_query('SELECT id FROM xu_category WHERE id = ? LIMIT 1', [xu_value.categoryId]);
  if (xu_categoryRows.length === 0) {
    xu_fail(xu_res, 400, '分类不存在');
    return;
  }
  const xu_ownerRows = await xu_query('SELECT id FROM xu_user WHERE id = ? LIMIT 1', [xu_ownerId]);
  if (xu_ownerRows.length === 0) {
    xu_fail(xu_res, 400, '发布者不存在');
    return;
  }

  await xu_query(
    'UPDATE xu_item SET title = ?, description = ?, category_id = ?, condition_level = ?, exchange_type = ?, expected_tags = ?, location = ?, distance_km = ?, available_time = ?, owner_id = ?, status = ?, image_path = ? WHERE id = ?',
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
      xu_ownerId,
      xu_status,
      xu_value.imagePath,
      xu_id
    ]
  );

  const xu_updatedRows = await xu_query(
    'SELECT i.*, c.name AS category_name, u.nickname AS owner_nickname, u.phone AS owner_phone ' +
    'FROM xu_item i LEFT JOIN xu_category c ON i.category_id = c.id LEFT JOIN xu_user u ON i.owner_id = u.id WHERE i.id = ?',
    [xu_id]
  );
  xu_ok(xu_res, xu_mapItem(xu_updatedRows[0]), '修改物品成功');
}));

xu_router.delete('/items/:id', xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '物品 ID 不合法');
    return;
  }
  const xu_result = await xu_query('DELETE FROM xu_item WHERE id = ?', [xu_id]);
  if (xu_result.affectedRows === 0) {
    xu_fail(xu_res, 404, '物品不存在');
    return;
  }
  xu_ok(xu_res, { id: xu_id }, '删除物品成功');
}));

/* ------------------------------ 分类管理 ------------------------------ */

xu_router.get('/categories', xu_wrap(async function (xu_req, xu_res) {
  const xu_rows = await xu_query(
    'SELECT c.id, c.name, c.icon, c.sort_order, c.created_at, COUNT(i.id) AS xu_item_count ' +
    'FROM xu_category c LEFT JOIN xu_item i ON i.category_id = c.id GROUP BY c.id ORDER BY c.sort_order ASC, c.id ASC'
  );
  xu_ok(xu_res, xu_rows.map(function (xu_row) {
    return {
      id: xu_row.id,
      name: xu_row.name,
      icon: xu_row.icon,
      sortOrder: xu_row.sort_order,
      itemCount: Number(xu_row.xu_item_count),
      createdAt: xu_row.created_at
    };
  }));
}));

xu_router.post('/categories', xu_wrap(async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  const xu_name = typeof xu_body.name === 'string' ? xu_body.name.trim() : '';
  const xu_icon = typeof xu_body.icon === 'string' ? xu_body.icon.trim() : '';
  const xu_sortOrder = parseInt(xu_body.sortOrder, 10);
  if (!xu_name) {
    xu_fail(xu_res, 400, '请填写分类名称');
    return;
  }
  const xu_exists = await xu_query('SELECT id FROM xu_category WHERE name = ? LIMIT 1', [xu_name]);
  if (xu_exists.length > 0) {
    xu_fail(xu_res, 400, '分类名称已存在');
    return;
  }
  const xu_result = await xu_query(
    'INSERT INTO xu_category (name, icon, sort_order) VALUES (?, ?, ?)',
    [xu_name, xu_icon || '/images/item-other.svg', Number.isFinite(xu_sortOrder) ? xu_sortOrder : 0]
  );
  xu_ok(xu_res, { id: xu_result.insertId, name: xu_name, icon: xu_icon || '/images/item-other.svg', sortOrder: Number.isFinite(xu_sortOrder) ? xu_sortOrder : 0, itemCount: 0 }, '新增分类成功');
}));

xu_router.put('/categories/:id', xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '分类 ID 不合法');
    return;
  }
  const xu_rows = await xu_query('SELECT * FROM xu_category WHERE id = ? LIMIT 1', [xu_id]);
  if (xu_rows.length === 0) {
    xu_fail(xu_res, 404, '分类不存在');
    return;
  }
  const xu_row = xu_rows[0];
  const xu_body = xu_req.body || {};
  const xu_name = xu_body.name !== undefined ? String(xu_body.name).trim() : xu_row.name;
  const xu_icon = xu_body.icon !== undefined ? String(xu_body.icon).trim() : xu_row.icon;
  const xu_sortOrder = xu_body.sortOrder !== undefined ? parseInt(xu_body.sortOrder, 10) : xu_row.sort_order;
  if (!xu_name) {
    xu_fail(xu_res, 400, '分类名称不能为空');
    return;
  }
  const xu_duplicate = await xu_query('SELECT id FROM xu_category WHERE name = ? AND id <> ? LIMIT 1', [xu_name, xu_id]);
  if (xu_duplicate.length > 0) {
    xu_fail(xu_res, 400, '分类名称已存在');
    return;
  }
  await xu_query(
    'UPDATE xu_category SET name = ?, icon = ?, sort_order = ? WHERE id = ?',
    [xu_name, xu_icon, Number.isFinite(xu_sortOrder) ? xu_sortOrder : 0, xu_id]
  );
  xu_ok(xu_res, { id: xu_id, name: xu_name, icon: xu_icon, sortOrder: Number.isFinite(xu_sortOrder) ? xu_sortOrder : 0 }, '修改分类成功');
}));

xu_router.delete('/categories/:id', xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '分类 ID 不合法');
    return;
  }
  const xu_itemCountRows = await xu_query('SELECT COUNT(*) AS xu_total FROM xu_item WHERE category_id = ?', [xu_id]);
  if (Number(xu_itemCountRows[0].xu_total) > 0) {
    xu_fail(xu_res, 400, '该分类下仍有物品，无法删除');
    return;
  }
  const xu_result = await xu_query('DELETE FROM xu_category WHERE id = ?', [xu_id]);
  if (xu_result.affectedRows === 0) {
    xu_fail(xu_res, 404, '分类不存在');
    return;
  }
  xu_ok(xu_res, { id: xu_id }, '删除分类成功');
}));

/* ------------------------------ 用户管理 ------------------------------ */

xu_router.get('/users', xu_wrap(async function (xu_req, xu_res) {
  const xu_pageInfo = xu_pagination(xu_req.query || {});
  const xu_kw = (xu_req.query.kw || '').trim();
  const xu_where = [];
  const xu_params = [];
  if (xu_kw) {
    xu_where.push('(u.username LIKE ? OR u.nickname LIKE ? OR u.email LIKE ?)');
    const xu_like = '%' + xu_kw + '%';
    xu_params.push(xu_like, xu_like, xu_like);
  }
  const xu_whereSql = xu_where.length > 0 ? ' WHERE ' + xu_where.join(' AND ') : '';

  const xu_countRows = await xu_query('SELECT COUNT(*) AS xu_total FROM xu_user u' + xu_whereSql, xu_params);
  const xu_total = Number(xu_countRows[0].xu_total);

  const xu_rows = await xu_query(
    'SELECT u.id, u.username, u.nickname, u.email, u.phone, u.role, u.status, u.created_at, COUNT(i.id) AS xu_item_count ' +
    'FROM xu_user u LEFT JOIN xu_item i ON i.owner_id = u.id' + xu_whereSql +
    ' GROUP BY u.id ORDER BY u.id ASC LIMIT ' + xu_pageInfo.size + ' OFFSET ' + xu_pageInfo.offset,
    xu_params
  );

  xu_ok(xu_res, {
    total: xu_total,
    list: xu_rows.map(function (xu_row) {
      return {
        id: xu_row.id,
        username: xu_row.username,
        nickname: xu_row.nickname,
        email: xu_row.email,
        phone: xu_row.phone,
        role: xu_row.role,
        status: xu_row.status,
        itemCount: Number(xu_row.xu_item_count),
        createdAt: xu_row.created_at
      };
    }),
    page: xu_pageInfo.page,
    size: xu_pageInfo.size
  });
}));

xu_router.post('/users', xu_wrap(async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  const xu_username = typeof xu_body.username === 'string' ? xu_body.username.trim() : '';
  const xu_password = typeof xu_body.password === 'string' ? xu_body.password : '';
  const xu_nickname = typeof xu_body.nickname === 'string' ? xu_body.nickname.trim() : '';
  const xu_email = typeof xu_body.email === 'string' ? xu_body.email.trim() : '';
  const xu_role = typeof xu_body.role === 'string' ? xu_body.role.trim() : 'user';

  if (!xu_username) {
    xu_fail(xu_res, 400, '请填写用户名');
    return;
  }
  if (xu_username.length > 50) {
    xu_fail(xu_res, 400, '用户名不能超过 50 个字符');
    return;
  }
  if (xu_password.length < 6) {
    xu_fail(xu_res, 400, '密码长度不能少于 6 位');
    return;
  }
  if (xu_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(xu_email)) {
    xu_fail(xu_res, 400, '邮箱格式不正确');
    return;
  }
  if (xu_roleList.indexOf(xu_role) < 0) {
    xu_fail(xu_res, 400, '角色取值不合法');
    return;
  }

  const xu_exists = await xu_query('SELECT id FROM xu_user WHERE username = ? LIMIT 1', [xu_username]);
  if (xu_exists.length > 0) {
    xu_fail(xu_res, 400, '用户名已存在');
    return;
  }

  const xu_hash = await bcrypt.hash(xu_password, 10);
  const xu_result = await xu_query(
    'INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status) VALUES (?, ?, ?, ?, ?, ?, ?, 1)',
    [xu_username, xu_hash, xu_nickname || xu_username, xu_email || null, null, xu_role, '']
  );

  const xu_rows = await xu_query(
    'SELECT u.id, u.username, u.nickname, u.email, u.phone, u.role, u.status, u.created_at, COUNT(i.id) AS xu_item_count ' +
    'FROM xu_user u LEFT JOIN xu_item i ON i.owner_id = u.id WHERE u.id = ? GROUP BY u.id',
    [xu_result.insertId]
  );
  const xu_row = xu_rows[0];

  console.log('[xu_admin] 新增用户成功：' + xu_username + '（' + xu_role + '）');
  xu_ok(xu_res, {
    id: xu_row.id,
    username: xu_row.username,
    nickname: xu_row.nickname,
    email: xu_row.email,
    phone: xu_row.phone,
    role: xu_row.role,
    status: xu_row.status,
    itemCount: Number(xu_row.xu_item_count),
    createdAt: xu_row.created_at
  }, '新增用户成功');
}));

xu_router.put('/users/:id', xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '用户 ID 不合法');
    return;
  }
  const xu_rows = await xu_query('SELECT * FROM xu_user WHERE id = ? LIMIT 1', [xu_id]);
  if (xu_rows.length === 0) {
    xu_fail(xu_res, 404, '用户不存在');
    return;
  }
  const xu_row = xu_rows[0];
  const xu_body = xu_req.body || {};
  const xu_nickname = xu_body.nickname !== undefined ? String(xu_body.nickname).trim() : xu_row.nickname;
  const xu_email = xu_body.email !== undefined ? String(xu_body.email).trim() : (xu_row.email || '');
  const xu_role = xu_body.role !== undefined ? String(xu_body.role).trim() : xu_row.role;

  if (!xu_nickname) {
    xu_fail(xu_res, 400, '昵称不能为空');
    return;
  }
  if (xu_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(xu_email)) {
    xu_fail(xu_res, 400, '邮箱格式不正确');
    return;
  }
  if (xu_roleList.indexOf(xu_role) < 0) {
    xu_fail(xu_res, 400, '角色取值不合法');
    return;
  }
  if (xu_id === Number(xu_req.xu_user.id) && xu_role !== 'admin') {
    xu_fail(xu_res, 400, '不能取消自己的管理员权限');
    return;
  }

  await xu_query('UPDATE xu_user SET nickname = ?, email = ?, role = ? WHERE id = ?', [xu_nickname, xu_email || null, xu_role, xu_id]);
  xu_ok(xu_res, { id: xu_id, nickname: xu_nickname, email: xu_email, role: xu_role }, '修改用户成功');
}));

xu_router.delete('/users/:id', xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '用户 ID 不合法');
    return;
  }
  if (xu_id === Number(xu_req.xu_user.id)) {
    xu_fail(xu_res, 400, '不能删除当前登录账号');
    return;
  }
  const xu_result = await xu_query('DELETE FROM xu_user WHERE id = ?', [xu_id]);
  if (xu_result.affectedRows === 0) {
    xu_fail(xu_res, 404, '用户不存在');
    return;
  }
  xu_ok(xu_res, { id: xu_id }, '删除用户成功');
}));

/* ------------------------------ 匹配记录管理 ------------------------------ */

xu_router.get('/matches', xu_wrap(async function (xu_req, xu_res) {
  const xu_pageInfo = xu_pagination(xu_req.query || {});
  const xu_kw = (xu_req.query.kw || '').trim();
  const xu_where = [];
  const xu_params = [];
  if (xu_kw) {
    xu_where.push('(u.nickname LIKE ? OR u.username LIKE ? OR i.title LIKE ? OR m.llm_explanation LIKE ?)');
    const xu_like = '%' + xu_kw + '%';
    xu_params.push(xu_like, xu_like, xu_like, xu_like);
  }
  const xu_whereSql = xu_where.length > 0 ? ' WHERE ' + xu_where.join(' AND ') : '';

  const xu_countRows = await xu_query(
    'SELECT COUNT(*) AS xu_total FROM xu_match_record m LEFT JOIN xu_user u ON m.user_id = u.id LEFT JOIN xu_item i ON m.result_item_id = i.id' + xu_whereSql,
    xu_params
  );
  const xu_total = Number(xu_countRows[0].xu_total);

  const xu_rows = await xu_query(
    'SELECT m.*, u.nickname AS user_nickname, i.title AS result_item_title, i.image_path AS result_item_image_path ' +
    'FROM xu_match_record m LEFT JOIN xu_user u ON m.user_id = u.id LEFT JOIN xu_item i ON m.result_item_id = i.id' +
    xu_whereSql + ' ORDER BY m.created_at DESC, m.id DESC LIMIT ' + xu_pageInfo.size + ' OFFSET ' + xu_pageInfo.offset,
    xu_params
  );

  xu_ok(xu_res, {
    total: xu_total,
    list: xu_rows.map(xu_mapMatchRecord),
    page: xu_pageInfo.page,
    size: xu_pageInfo.size
  });
}));

xu_router.post('/matches', xu_wrap(async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  const xu_userId = parseInt(xu_body.userId, 10);
  const xu_resultItemId = parseInt(xu_body.resultItemId, 10);
  const xu_matchScore = xu_body.matchScore !== undefined ? Number(xu_body.matchScore) : 0;
  const xu_status = xu_body.status !== undefined ? String(xu_body.status).trim() : 'success';
  const xu_explanation = typeof xu_body.llmExplanation === 'string' ? xu_body.llmExplanation.trim() : '';

  if (!Number.isFinite(xu_userId) || xu_userId < 1) {
    xu_fail(xu_res, 400, '用户 ID 不合法');
    return;
  }
  if (!Number.isFinite(xu_resultItemId) || xu_resultItemId < 1) {
    xu_fail(xu_res, 400, '结果物品 ID 不合法');
    return;
  }
  if (!Number.isFinite(xu_matchScore) || xu_matchScore < 0 || xu_matchScore > 100) {
    xu_fail(xu_res, 400, '匹配分需为 0-100 之间的数字');
    return;
  }
  if (xu_matchStatusList.indexOf(xu_status) < 0) {
    xu_fail(xu_res, 400, '状态取值不合法');
    return;
  }

  let xu_demandText = '';
  const xu_demandRaw = xu_body.demandFeatures;
  if (typeof xu_demandRaw === 'string') {
    xu_demandText = xu_demandRaw.trim();
    if (!xu_demandText) {
      xu_fail(xu_res, 400, '请填写需求特征');
      return;
    }
    try {
      JSON.parse(xu_demandText);
    } catch (xu_parseError) {
      xu_fail(xu_res, 400, '需求特征需为合法 JSON');
      return;
    }
  } else if (xu_demandRaw && typeof xu_demandRaw === 'object') {
    xu_demandText = JSON.stringify(xu_demandRaw);
  } else {
    xu_fail(xu_res, 400, '需求特征需为对象或 JSON 字符串');
    return;
  }

  const xu_userRows = await xu_query('SELECT id FROM xu_user WHERE id = ? LIMIT 1', [xu_userId]);
  if (xu_userRows.length === 0) {
    xu_fail(xu_res, 400, '用户不存在');
    return;
  }
  const xu_itemRows = await xu_query('SELECT id FROM xu_item WHERE id = ? LIMIT 1', [xu_resultItemId]);
  if (xu_itemRows.length === 0) {
    xu_fail(xu_res, 400, '结果物品不存在');
    return;
  }

  const xu_result = await xu_query(
    'INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status) VALUES (?, ?, ?, ?, ?, ?)',
    [xu_userId, xu_demandText, xu_resultItemId, xu_matchScore, xu_explanation || null, xu_status]
  );

  const xu_rows = await xu_query(
    'SELECT m.*, u.nickname AS user_nickname, i.title AS result_item_title, i.image_path AS result_item_image_path ' +
    'FROM xu_match_record m LEFT JOIN xu_user u ON m.user_id = u.id LEFT JOIN xu_item i ON m.result_item_id = i.id WHERE m.id = ?',
    [xu_result.insertId]
  );

  console.log('[xu_admin] 新增匹配记录成功：#' + xu_result.insertId + '（用户 ' + xu_userId + ' → 物品 ' + xu_resultItemId + '）');
  xu_ok(xu_res, xu_mapMatchRecord(xu_rows[0]), '新增匹配记录成功');
}));

xu_router.put('/matches/:id', xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '匹配记录 ID 不合法');
    return;
  }
  const xu_rows = await xu_query('SELECT * FROM xu_match_record WHERE id = ? LIMIT 1', [xu_id]);
  if (xu_rows.length === 0) {
    xu_fail(xu_res, 404, '匹配记录不存在');
    return;
  }
  const xu_row = xu_rows[0];
  const xu_body = xu_req.body || {};
  const xu_matchScore = xu_body.matchScore !== undefined ? Number(xu_body.matchScore) : Number(xu_row.match_score);
  const xu_status = xu_body.status !== undefined ? String(xu_body.status).trim() : xu_row.status;
  const xu_explanation = xu_body.llmExplanation !== undefined
    ? String(xu_body.llmExplanation).trim()
    : (xu_row.llm_explanation || '');

  if (!Number.isFinite(xu_matchScore) || xu_matchScore < 0 || xu_matchScore > 100) {
    xu_fail(xu_res, 400, '匹配分需为 0-100 之间的数字');
    return;
  }
  if (xu_matchStatusList.indexOf(xu_status) < 0) {
    xu_fail(xu_res, 400, '状态取值不合法');
    return;
  }

  await xu_query(
    'UPDATE xu_match_record SET match_score = ?, llm_explanation = ?, status = ? WHERE id = ?',
    [xu_matchScore, xu_explanation || null, xu_status, xu_id]
  );

  const xu_updatedRows = await xu_query(
    'SELECT m.*, u.nickname AS user_nickname, i.title AS result_item_title, i.image_path AS result_item_image_path ' +
    'FROM xu_match_record m LEFT JOIN xu_user u ON m.user_id = u.id LEFT JOIN xu_item i ON m.result_item_id = i.id WHERE m.id = ?',
    [xu_id]
  );

  console.log('[xu_admin] 修改匹配记录成功：#' + xu_id);
  xu_ok(xu_res, xu_mapMatchRecord(xu_updatedRows[0]), '修改匹配记录成功');
}));

xu_router.delete('/matches/:id', xu_wrap(async function (xu_req, xu_res) {
  const xu_id = parseInt(xu_req.params.id, 10);
  if (!Number.isFinite(xu_id) || xu_id < 1) {
    xu_fail(xu_res, 400, '匹配记录 ID 不合法');
    return;
  }
  const xu_result = await xu_query('DELETE FROM xu_match_record WHERE id = ?', [xu_id]);
  if (xu_result.affectedRows === 0) {
    xu_fail(xu_res, 404, '匹配记录不存在');
    return;
  }
  xu_ok(xu_res, { id: xu_id }, '删除匹配记录成功');
}));

/* ------------------------------ 仪表盘统计 ------------------------------ */

/**
 * 格式化本地日期为 YYYY-MM-DD
 * @param {Date} xu_date 日期
 * @returns {string}
 */
function xu_formatDate(xu_date) {
  const xu_pad = function (xu_value) {
    return String(xu_value).padStart(2, '0');
  };
  return xu_date.getFullYear() + '-' + xu_pad(xu_date.getMonth() + 1) + '-' + xu_pad(xu_date.getDate());
}

xu_router.get('/stats', xu_wrap(async function (xu_req, xu_res) {
  const xu_itemTotalRows = await xu_query('SELECT COUNT(*) AS xu_total FROM xu_item');
  const xu_userTotalRows = await xu_query('SELECT COUNT(*) AS xu_total FROM xu_user');
  const xu_categoryTotalRows = await xu_query('SELECT COUNT(*) AS xu_total FROM xu_category');
  const xu_matchTotalRows = await xu_query('SELECT COUNT(*) AS xu_total FROM xu_match_record');

  const xu_categoryRows = await xu_query(
    'SELECT c.name, COUNT(i.id) AS xu_value FROM xu_category c LEFT JOIN xu_item i ON i.category_id = c.id GROUP BY c.id ORDER BY c.sort_order ASC'
  );

  const xu_last7Rows = await xu_query(
    'SELECT DATE_FORMAT(created_at, \'%Y-%m-%d\') AS xu_date, COUNT(*) AS xu_count ' +
    'FROM xu_match_record WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) GROUP BY xu_date'
  );
  const xu_countMap = {};
  xu_last7Rows.forEach(function (xu_row) {
    xu_countMap[xu_row.xu_date] = Number(xu_row.xu_count);
  });
  const xu_last7DaysMatches = [];
  const xu_today = new Date();
  for (let xu_i = 6; xu_i >= 0; xu_i -= 1) {
    const xu_day = new Date(xu_today.getFullYear(), xu_today.getMonth(), xu_today.getDate() - xu_i);
    const xu_dayText = xu_formatDate(xu_day);
    xu_last7DaysMatches.push({
      date: xu_dayText,
      count: xu_countMap[xu_dayText] || 0
    });
  }

  xu_ok(xu_res, {
    itemTotal: Number(xu_itemTotalRows[0].xu_total),
    userTotal: Number(xu_userTotalRows[0].xu_total),
    categoryTotal: Number(xu_categoryTotalRows[0].xu_total),
    matchTotal: Number(xu_matchTotalRows[0].xu_total),
    categoryDistribution: xu_categoryRows.map(function (xu_row) {
      return { name: xu_row.name, value: Number(xu_row.xu_value) };
    }),
    last7DaysMatches: xu_last7DaysMatches
  });
}));

module.exports = xu_router;
