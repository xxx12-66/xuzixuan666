// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mysql = require('mysql2/promise');

const xu_pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'xu_campus_help',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  dateStrings: false,
  allowPublicKeyRetrieval: true
});

/**
 * 执行 SQL 并返回结果行
 * @param {string} xu_sql SQL 语句
 * @param {Array} xu_params 参数
 * @returns {Promise<Array>}
 */
async function xu_query(xu_sql, xu_params) {
  const [xu_rows] = await xu_pool.execute(xu_sql, xu_params || []);
  return xu_rows;
}

module.exports = {
  xu_pool: xu_pool,
  xu_query: xu_query
};
