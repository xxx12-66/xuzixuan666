// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

const express = require('express');
const { xu_query } = require('../db');
const { xu_ok } = require('../utils/response');
const { xu_wrap } = require('../utils/xu_route');

const xu_router = express.Router();

xu_router.get('/', xu_wrap(async function (xu_req, xu_res) {
  const xu_rows = await xu_query(
    'SELECT c.id, c.name, c.icon, c.sort_order, c.created_at, COUNT(i.id) AS xu_item_count ' +
    'FROM xu_category c LEFT JOIN xu_item i ON i.category_id = c.id ' +
    'GROUP BY c.id ORDER BY c.sort_order ASC, c.id ASC'
  );
  const xu_list = xu_rows.map(function (xu_row) {
    return {
      id: xu_row.id,
      name: xu_row.name,
      icon: xu_row.icon,
      sortOrder: xu_row.sort_order,
      itemCount: Number(xu_row.xu_item_count),
      createdAt: xu_row.created_at
    };
  });
  xu_ok(xu_res, xu_list);
}));

module.exports = xu_router;
