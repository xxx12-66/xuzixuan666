// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

/**
 * 统一响应工具：{ code, message, data }
 */

/**
 * 成功响应
 * @param {object} xu_res Express 响应对象
 * @param {*} xu_data 业务数据
 * @param {string} xu_message 提示信息
 */
function xu_ok(xu_res, xu_data, xu_message) {
  xu_res.status(200).json({
    code: 0,
    message: xu_message || '操作成功',
    data: xu_data === undefined ? null : xu_data
  });
}

/**
 * 失败响应
 * @param {object} xu_res Express 响应对象
 * @param {number} xu_code 业务状态码
 * @param {string} xu_message 提示信息
 * @param {*} xu_data 附加数据
 */
function xu_fail(xu_res, xu_code, xu_message, xu_data) {
  xu_res.status(200).json({
    code: xu_code,
    message: xu_message || '操作失败',
    data: xu_data === undefined ? null : xu_data
  });
}

module.exports = {
  xu_ok: xu_ok,
  xu_fail: xu_fail
};
