// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

/**
 * 异步路由包装：将 Promise 异常交给全局错误处理
 * @param {Function} xu_handler 路由处理函数
 * @returns {Function}
 */
function xu_wrap(xu_handler) {
  return function (xu_req, xu_res, xu_next) {
    Promise.resolve(xu_handler(xu_req, xu_res, xu_next)).catch(xu_next);
  };
}

/**
 * 解析分页参数
 * @param {object} xu_query 查询参数
 * @returns {{page:number, size:number, offset:number}}
 */
function xu_pagination(xu_query) {
  let xu_page = parseInt(xu_query.page, 10);
  let xu_size = parseInt(xu_query.size, 10);
  if (!Number.isFinite(xu_page) || xu_page < 1) {
    xu_page = 1;
  }
  if (!Number.isFinite(xu_size) || xu_size < 1) {
    xu_size = 10;
  }
  if (xu_size > 100) {
    xu_size = 100;
  }
  return {
    page: xu_page,
    size: xu_size,
    offset: (xu_page - 1) * xu_size
  };
}

module.exports = {
  xu_wrap: xu_wrap,
  xu_pagination: xu_pagination
};
