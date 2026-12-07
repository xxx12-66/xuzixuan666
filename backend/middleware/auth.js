// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

const jwt = require('jsonwebtoken');
const { xu_fail } = require('../utils/response');

const xu_jwtSecret = process.env.JWT_SECRET || 'xu_campus_help_default_secret';

/**
 * 从请求头解析并校验 token
 * @param {object} xu_req Express 请求对象
 * @returns {object|null} 解析出的用户信息
 */
function xu_verifyToken(xu_req) {
  const xu_header = xu_req.headers.authorization || xu_req.headers.Authorization || '';
  const xu_match = /^Bearer\s+(.+)$/i.exec(xu_header.trim());
  if (!xu_match) {
    return null;
  }
  try {
    return jwt.verify(xu_match[1], xu_jwtSecret);
  } catch (xu_error) {
    return null;
  }
}

/**
 * 可选鉴权：有有效 token 则挂载 xu_req.xu_user
 * @param {object} xu_req 请求对象
 * @param {object} xu_res 响应对象
 * @param {Function} xu_next 下一个中间件
 */
function xu_optionalAuth(xu_req, xu_res, xu_next) {
  const xu_payload = xu_verifyToken(xu_req);
  if (xu_payload) {
    xu_req.xu_user = xu_payload;
  }
  xu_next();
}

/**
 * 登录校验：未登录返回 { code: 401, message: '未登录', data: null }
 * @param {object} xu_req 请求对象
 * @param {object} xu_res 响应对象
 * @param {Function} xu_next 下一个中间件
 */
function xu_requireAuth(xu_req, xu_res, xu_next) {
  const xu_payload = xu_verifyToken(xu_req);
  if (!xu_payload) {
    xu_fail(xu_res, 401, '未登录');
    return;
  }
  xu_req.xu_user = xu_payload;
  xu_next();
}

/**
 * 管理员校验：未登录或无权限统一返回 code 401
 * @param {object} xu_req 请求对象
 * @param {object} xu_res 响应对象
 * @param {Function} xu_next 下一个中间件
 */
function xu_requireAdmin(xu_req, xu_res, xu_next) {
  const xu_payload = xu_verifyToken(xu_req);
  if (!xu_payload || xu_payload.role !== 'admin') {
    xu_fail(xu_res, 401, '未登录');
    return;
  }
  xu_req.xu_user = xu_payload;
  xu_next();
}

module.exports = {
  xu_jwtSecret: xu_jwtSecret,
  xu_verifyToken: xu_verifyToken,
  xu_optionalAuth: xu_optionalAuth,
  xu_requireAuth: xu_requireAuth,
  xu_requireAdmin: xu_requireAdmin
};
