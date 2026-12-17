// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

'use strict';

/**
 * AI 客服接口：POST /api/support/chat
 * 前端仅传问题与最近对话，模型密钥与提示词全部保留在后端
 */

const express = require('express');
const { xu_wrap } = require('../utils/xu_route');
const { xu_ok, xu_fail } = require('../utils/response');
const { xu_supportReply } = require('../services/support');

const xu_router = express.Router();

xu_router.post('/chat', xu_wrap(async function (xu_req, xu_res) {
  const xu_body = xu_req.body || {};
  const xu_question = typeof xu_body.question === 'string' ? xu_body.question.trim() : '';

  if (!xu_question) {
    xu_fail(xu_res, 400, '请输入想问的问题');
    return;
  }
  if (xu_question.length > 200) {
    xu_fail(xu_res, 400, '问题不要超过 200 字');
    return;
  }

  const xu_result = await xu_supportReply({
    question: xu_question,
    history: Array.isArray(xu_body.history) ? xu_body.history : []
  });

  console.log('[xu_support] 收到问题：' + xu_question + '，AI 可用：' + xu_result.available);
  xu_ok(xu_res, {
    answer: xu_result.answer,
    available: xu_result.available
  }, xu_result.available ? 'AI 客服已回复' : 'AI 客服暂时不可用，已给出常见问题解答');
}));

module.exports = xu_router;
