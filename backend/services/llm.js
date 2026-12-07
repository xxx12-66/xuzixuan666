// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

/**
 * SiliconFlow LLM 代理：仅在后端读取 API Key，负责候选解释与降级
 * 超时 50 秒，相同请求使用内存缓存，失败返回可用性标记
 */

const crypto = require('crypto');

const xu_llmCache = new Map();
const xu_cacheLimit = 100;
const xu_timeoutMs = 50000;
const xu_fallbackText = 'AI 解读暂不可用，请参考上方算法结果';

const xu_systemPrompt = [
  '你是校园物品互助平台的 AI 互助参谋。',
  '你只能基于用户提供的候选物品、算法得分与需求特征进行解释，不得虚构候选之外的物品或信息。',
  '请说明候选项之间的关键区别，帮助用户做选择。',
  '给出 1 条安全、合规的线下互助建议（如公开场所见面、当面验货、保护个人隐私等）。',
  '回答控制在 200 字以内，分 2-3 段。',
  '如果用户的问题超出校园物品互助范围，请礼貌拒绝并引导回互助话题。'
].join('');

/**
 * 构建缓存键
 * @param {object} xu_payload 请求内容
 * @returns {string}
 */
function xu_buildCacheKey(xu_payload) {
  return crypto.createHash('sha256').update(JSON.stringify(xu_payload)).digest('hex');
}

/**
 * 整理候选描述，控制提示词长度
 * @param {Array} xu_candidates 候选列表
 * @returns {string}
 */
function xu_formatCandidates(xu_candidates) {
  if (!Array.isArray(xu_candidates) || xu_candidates.length === 0) {
    return '（暂无候选物品）';
  }
  return xu_candidates.slice(0, 5).map(function (xu_candidate, xu_index) {
    const xu_item = xu_candidate.item || xu_candidate || {};
    const xu_matched = Array.isArray(xu_candidate.matchedFeatures) ? xu_candidate.matchedFeatures.join('、') : '';
    const xu_mismatched = Array.isArray(xu_candidate.mismatchedFeatures) ? xu_candidate.mismatchedFeatures.join('、') : '';
    return (xu_index + 1) + '. ' + (xu_item.title || '未命名物品') +
      '（得分 ' + (xu_candidate.score === undefined ? '未知' : xu_candidate.score) + '）' +
      '；匹配：' + (xu_matched || '无') +
      '；不足：' + (xu_mismatched || '无');
  }).join('\n');
}

/**
 * 调用 SiliconFlow 对话补全接口
 * @param {object} xu_payload 请求参数
 * @returns {Promise<{explanation:string, available:boolean}>}
 */
async function xu_explainMatch(xu_payload) {
  const xu_body = xu_payload || {};
  const xu_apiKey = process.env.SILICONFLOW_API_KEY;
  const xu_model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
  const xu_url = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1/chat/completions';

  const xu_cachePayload = {
    userNeeds: xu_body.userNeeds || null,
    candidates: xu_body.candidates || [],
    question: xu_body.question || ''
  };
  const xu_cacheKey = xu_buildCacheKey(xu_cachePayload);

  if (xu_llmCache.has(xu_cacheKey)) {
    return { explanation: xu_llmCache.get(xu_cacheKey), available: true };
  }

  if (!xu_apiKey) {
    return { explanation: xu_fallbackText, available: false };
  }

  const xu_userContent = [
    '用户需求特征：' + JSON.stringify(xu_cachePayload.userNeeds || {}),
    '算法候选：',
    xu_formatCandidates(xu_cachePayload.candidates),
    '用户追问：' + (xu_cachePayload.question || '请解释这些候选为什么适合我，并提醒注意什么。')
  ].join('\n');

  const xu_controller = new AbortController();
  const xu_timer = setTimeout(function () {
    xu_controller.abort();
  }, xu_timeoutMs);

  try {
    const xu_response = await fetch(xu_url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + xu_apiKey
      },
      body: JSON.stringify({
        model: xu_model,
        messages: [
          { role: 'system', content: xu_systemPrompt },
          { role: 'user', content: xu_userContent }
        ],
        temperature: 0.6,
        max_tokens: 500,
        stream: false
      }),
      signal: xu_controller.signal
    });

    if (!xu_response.ok) {
      const xu_errorText = await xu_response.text().catch(function () {
        return '';
      });
      throw new Error('SiliconFlow HTTP ' + xu_response.status + ' ' + xu_errorText.slice(0, 200));
    }

    const xu_json = await xu_response.json();
    const xu_content = xu_json && xu_json.choices && xu_json.choices[0] && xu_json.choices[0].message
      ? String(xu_json.choices[0].message.content || '').trim()
      : '';

    if (!xu_content) {
      throw new Error('SiliconFlow 返回内容为空');
    }

    if (xu_llmCache.size >= xu_cacheLimit) {
      const xu_firstKey = xu_llmCache.keys().next().value;
      xu_llmCache.delete(xu_firstKey);
    }
    xu_llmCache.set(xu_cacheKey, xu_content);

    return { explanation: xu_content, available: true };
  } catch (xu_error) {
    console.error('[xu_llm] 调用失败：' + (xu_error && xu_error.message ? xu_error.message : xu_error));
    return { explanation: xu_fallbackText, available: false };
  } finally {
    clearTimeout(xu_timer);
  }
}

module.exports = {
  xu_explainMatch: xu_explainMatch,
  xu_fallbackText: xu_fallbackText
};
