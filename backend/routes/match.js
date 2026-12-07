// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

const express = require('express');
const { xu_query } = require('../db');
const { xu_ok, xu_fail } = require('../utils/response');
const { xu_wrap } = require('../utils/xu_route');
const { xu_mapItem } = require('../utils/mapper');
const { xu_matchTop } = require('../services/match');
const { xu_explainMatch } = require('../services/llm');

const xu_router = express.Router();

xu_router.post('/match', xu_wrap(async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  const xu_demand = {
    categoryId: xu_body.categoryId ? parseInt(xu_body.categoryId, 10) : null,
    exchangeType: typeof xu_body.exchangeType === 'string' ? xu_body.exchangeType.trim() : '',
    conditionLevel: typeof xu_body.conditionLevel === 'string' ? xu_body.conditionLevel.trim() : '',
    distanceKm: Number(xu_body.distanceKm),
    availableTime: typeof xu_body.availableTime === 'string' ? xu_body.availableTime.trim() : '',
    tags: Array.isArray(xu_body.tags) ? xu_body.tags : []
  };

  const xu_where = ["i.status = 'available'"];
  const xu_params = [];
  if (Number.isFinite(xu_demand.distanceKm) && xu_demand.distanceKm > 0) {
    xu_where.push('i.distance_km <= ?');
    xu_params.push(xu_demand.distanceKm);
  }

  const xu_rows = await xu_query(
    'SELECT i.*, c.name AS category_name, u.nickname AS owner_nickname, u.phone AS owner_phone, u.avatar AS owner_avatar ' +
    'FROM xu_item i LEFT JOIN xu_category c ON i.category_id = c.id LEFT JOIN xu_user u ON i.owner_id = u.id ' +
    'WHERE ' + xu_where.join(' AND ') + ' ORDER BY i.created_at DESC',
    xu_params
  );

  const xu_items = xu_rows.map(xu_mapItem);
  const xu_list = xu_matchTop(xu_items, xu_demand, 5);

  console.log('[xu_match] 需求：' + JSON.stringify(xu_demand) + '，候选 ' + xu_items.length + ' 件，返回 Top' + xu_list.length);
  xu_ok(xu_res, { list: xu_list });
}));

xu_router.post('/explain', xu_wrap(async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  if (!Array.isArray(xu_body.candidates)) {
    xu_fail(xu_res, 400, 'candidates 需为数组');
    return;
  }
  const xu_result = await xu_explainMatch({
    userNeeds: xu_body.userNeeds || null,
    candidates: xu_body.candidates,
    question: typeof xu_body.question === 'string' ? xu_body.question : ''
  });
  xu_ok(xu_res, xu_result, xu_result.available ? 'AI 解读生成成功' : 'AI 解读暂不可用');
}));

module.exports = xu_router;
