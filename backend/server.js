// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const mysql = require('mysql2/promise');

const xu_authRouter = require('./routes/auth');
const xu_itemsRouter = require('./routes/items');
const xu_categoriesRouter = require('./routes/categories');
const xu_userRouter = require('./routes/user');
const xu_matchRouter = require('./routes/match');
const xu_supportRouter = require('./routes/support');
const xu_adminRouter = require('./routes/admin');

const xu_app = express();
const xu_host = '127.0.0.1';
const xu_port = Number(process.env.PORT) || 8080;
const xu_mysql_host = process.env.DB_HOST || '127.0.0.1';
const xu_mysql_port = Number(process.env.DB_PORT) || 3306;

xu_app.use(express.json({ limit: '1mb' }));
xu_app.use(express.urlencoded({ extended: false }));
xu_app.use(express.static(path.join(__dirname, '..', 'frontend')));

/**
 * 将 MySQL 错误码转换为友好的中文提示
 * @param {object} xu_error 连接异常对象
 * @returns {string}
 */
function xu_buildErrorMessage(xu_error) {
  const xu_code = xu_error && xu_error.code;

  if (xu_code === 'ER_ACCESS_DENIED_ERROR') {
    return '连接失败：用户名或密码错误';
  }
  if (xu_code === 'ECONNREFUSED') {
    return '连接失败：无法连接 MySQL 服务（' + xu_mysql_host + ':' + xu_mysql_port + '）';
  }
  if (xu_code === 'ETIMEDOUT' || xu_code === 'PROTOCOL_SEQUENCE_TIMEOUT') {
    return '连接失败：连接超时，请检查 MySQL 服务是否正常运行';
  }
  if (xu_code === 'ENOTFOUND') {
    return '连接失败：找不到数据库主机';
  }

  return '连接失败：' + ((xu_error && xu_error.message) || '未知错误');
}

/**
 * 数据库连接测试接口（保留原有功能与返回结构）
 */
xu_app.post('/api/xu_test_connection', async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  const xu_username = typeof xu_body.xu_username === 'string' ? xu_body.xu_username.trim() : '';
  const xu_password = typeof xu_body.xu_password === 'string' ? xu_body.xu_password : '';

  if (!xu_username || !xu_password) {
    xu_res.status(400).json({ xu_success: false, xu_message: '请输入用户名和密码' });
    return;
  }

  let xu_connection = null;

  try {
    xu_connection = await mysql.createConnection({
      host: xu_mysql_host,
      port: xu_mysql_port,
      user: xu_username,
      password: xu_password,
      connectTimeout: 5000,
      allowPublicKeyRetrieval: true
    });

    const [xu_rows] = await xu_connection.query('SELECT VERSION() AS xu_version');
    const xu_version = xu_rows && xu_rows[0] && xu_rows[0].xu_version ? xu_rows[0].xu_version : '未知';

    console.log('[xu_backend] MySQL 连接成功，用户：' + xu_username + '，版本：' + xu_version);
    xu_res.json({
      xu_success: true,
      xu_message: '数据库连接成功',
      xu_version: xu_version
    });
  } catch (xu_error) {
    console.error('[xu_backend] MySQL 连接失败：' + (xu_error.code || 'UNKNOWN') + ' ' + xu_error.message);
    xu_res.json({
      xu_success: false,
      xu_message: xu_buildErrorMessage(xu_error),
      xu_code: xu_error.code || 'UNKNOWN'
    });
  } finally {
    if (xu_connection) {
      try {
        await xu_connection.end();
      } catch (xu_endError) {
        console.error('[xu_backend] 关闭 MySQL 连接失败：' + xu_endError.message);
      }
    }
  }
});

xu_app.use('/api/auth', xu_authRouter);
xu_app.use('/api/items', xu_itemsRouter);
xu_app.use('/api/categories', xu_categoriesRouter);
xu_app.use('/api/user', xu_userRouter);
xu_app.use('/api/match', xu_matchRouter);
xu_app.use('/api/support', xu_supportRouter);
xu_app.use('/api/admin', xu_adminRouter);

// 统一 404：接口不存在
xu_app.use('/api', function (xu_req, xu_res) {
  xu_res.status(404).json({ code: 404, message: '接口不存在', data: null });
});

// 其他未匹配路径返回前端首页
xu_app.use(function (xu_req, xu_res, xu_next) {
  if (xu_req.method !== 'GET' && xu_req.method !== 'HEAD') {
    xu_next();
    return;
  }
  xu_res.status(404).json({ code: 404, message: '页面不存在', data: null });
});

// 统一错误处理
xu_app.use(function (xu_error, xu_req, xu_res, xu_next) {
  console.error('[xu_backend] 请求处理异常：' + (xu_error && xu_error.stack ? xu_error.stack : xu_error));
  if (xu_res.headersSent) {
    xu_next(xu_error);
    return;
  }
  xu_res.status(500).json({ code: 500, message: '服务器内部错误', data: null });
});

xu_app.listen(xu_port, xu_host, function () {
  console.log('[xu_backend] 服务已启动：http://' + xu_host + ':' + xu_port + '/');
  console.log('[xu_backend] MySQL 目标地址：' + xu_mysql_host + ':' + xu_mysql_port + '，数据库：' + (process.env.DB_NAME || 'xu_campus_help'));
});
