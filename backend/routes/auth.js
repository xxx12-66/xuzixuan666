// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { xu_query } = require('../db');
const { xu_jwtSecret } = require('../middleware/auth');
const { xu_ok, xu_fail } = require('../utils/response');
const { xu_wrap } = require('../utils/xu_route');

const xu_router = express.Router();
const xu_expiresIn = process.env.JWT_EXPIRES_IN || '7d';

/**
 * 生成登录 token
 * @param {object} xu_user 用户行
 * @returns {string}
 */
function xu_signToken(xu_user) {
  return jwt.sign(
    { id: xu_user.id, username: xu_user.username, nickname: xu_user.nickname, role: xu_user.role },
    xu_jwtSecret,
    { expiresIn: xu_expiresIn }
  );
}

/**
 * 返回给前端的用户信息
 * @param {object} xu_user 用户行
 * @returns {object}
 */
function xu_publicUser(xu_user) {
  return {
    id: xu_user.id,
    username: xu_user.username,
    nickname: xu_user.nickname,
    role: xu_user.role,
    avatar: xu_user.avatar || ''
  };
}

xu_router.post('/login', xu_wrap(async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  const xu_username = typeof xu_body.username === 'string' ? xu_body.username.trim() : '';
  const xu_password = typeof xu_body.password === 'string' ? xu_body.password : '';

  if (!xu_username || !xu_password) {
    xu_fail(xu_res, 400, '请输入用户名和密码');
    return;
  }

  const xu_rows = await xu_query('SELECT * FROM xu_user WHERE username = ? LIMIT 1', [xu_username]);
  const xu_user = xu_rows[0];
  if (!xu_user) {
    xu_fail(xu_res, 400, '用户名或密码错误');
    return;
  }
  if (Number(xu_user.status) !== 1) {
    xu_fail(xu_res, 403, '账号已被禁用，请联系管理员');
    return;
  }

  const xu_passwordOk = await bcrypt.compare(xu_password, xu_user.password_hash);
  if (!xu_passwordOk) {
    xu_fail(xu_res, 400, '用户名或密码错误');
    return;
  }

  console.log('[xu_auth] 用户登录成功：' + xu_username + '（' + xu_user.role + '）');
  xu_ok(xu_res, {
    token: xu_signToken(xu_user),
    user: xu_publicUser(xu_user)
  }, '登录成功');
}));

xu_router.post('/register', xu_wrap(async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  const xu_username = typeof xu_body.username === 'string' ? xu_body.username.trim() : '';
  const xu_password = typeof xu_body.password === 'string' ? xu_body.password : '';
  const xu_nickname = typeof xu_body.nickname === 'string' && xu_body.nickname.trim()
    ? xu_body.nickname.trim()
    : xu_username;
  const xu_email = typeof xu_body.email === 'string' ? xu_body.email.trim() : '';
  const xu_phone = typeof xu_body.phone === 'string' ? xu_body.phone.trim() : '';

  if (!/^[A-Za-z0-9_]{3,20}$/.test(xu_username)) {
    xu_fail(xu_res, 400, '用户名需为 3-20 位字母、数字或下划线');
    return;
  }
  if (xu_password.length < 6) {
    xu_fail(xu_res, 400, '密码长度不能少于 6 位');
    return;
  }
  if (xu_nickname.length > 50) {
    xu_fail(xu_res, 400, '昵称不能超过 50 个字符');
    return;
  }
  if (xu_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(xu_email)) {
    xu_fail(xu_res, 400, '邮箱格式不正确');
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
    [xu_username, xu_hash, xu_nickname, xu_email || null, xu_phone || null, 'user', '']
  );

  const xu_user = {
    id: xu_result.insertId,
    username: xu_username,
    nickname: xu_nickname,
    role: 'user',
    avatar: ''
  };

  console.log('[xu_auth] 新用户注册成功：' + xu_username);
  xu_ok(xu_res, {
    token: xu_signToken(xu_user),
    user: xu_user
  }, '注册成功');
}));

module.exports = xu_router;
