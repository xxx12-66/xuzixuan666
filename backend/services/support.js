// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

'use strict';

/**
 * AI 客服服务：后端代理 SiliconFlow 生成答疑内容
 * 未配置 API Key 或调用失败时，回退到本地常见问题知识库，保证功能始终可用
 */

const xu_timeoutMs = 30000;
const xu_maxHistory = 6;

const xu_systemPrompt = [
  '你是校园物品互助平台的 AI 客服「小互」。',
  '平台是 PC 端的校园闲置物品互助网站，页面包括：首页、闲置列表、搜索、物品详情、发布闲置、智能匹配、我的、浏览历史、物品对比、关于与公约、管理端。',
  '平台事实：物品没有价格字段，用「交易方式」（赠送 / 低价转让 / 物物交换 / 免费借用）表达；发布时填写标题、描述、分类、成色、距离、地点、可用时间与标签；列表排序支持最新发布、最多浏览、最多想要；物品对比最多 3 件；浏览历史最多 6 条；单条评论最多 200 字；列表默认每页 20 件。',
  '回答时提到的功能必须真实存在，不得虚构价格、订单、支付、退款等平台没有的能力。',
  '你只能回答与平台使用相关的问题：注册登录、发布闲置、搜索与筛选、收藏、评论、物品对比、浏览历史、智能匹配、联系发布者、账号问题、安全交易公约。',
  '回答要求：用简洁的中文口语，控制在 150 字以内；必要时指出具体页面名称，引导用户前往操作。',
  '不要编造平台没有的功能，不要承诺退款、赔付或修改数据；涉及账号密码、转账与人身安全的问题，必须提醒用户遵守「安全互助公约」并联系管理员。',
  '如果问题与校园物品互助无关，礼貌拒绝并把话题引回平台使用。'
].join('');

const xu_knowledgeBase = [
  {
    keywords: ['发布', '闲置', '上架', '挂出去'],
    answer: '登录后打开「发布闲置」页，填写标题、描述、分类、成色、交易方式、距离、地点与可用时间，再选一张示意图提交即可。发布成功后会自动跳转到详情页。'
  },
  {
    keywords: ['搜索', '筛选', '排序', '找不到', '关键词'],
    answer: '在「闲置列表」页可以按关键词、分类、成色、交易方式和距离筛选，右上角排序支持「最新发布 / 最多浏览 / 最多想要」三种顺序。顶部搜索框会跳到「搜索」页。'
  },
  {
    keywords: ['收藏', '想要'],
    answer: '登录后在物品详情页点击「我想要」即可收藏，收藏结果可以在「我的」页查看；列表卡片上的「N 人想要」就是收藏人数。'
  },
  {
    keywords: ['匹配', '算法', '推荐', 'AI 解读'],
    answer: '打开「智能匹配」，填写分类、交易方式、成色、距离、可用时间与标签，算法会按六类特征加权给出 Top-5 候选，再由大模型解读匹配理由。'
  },
  {
    keywords: ['评论', '留言'],
    answer: '物品详情页底部是评论区，登录后可在输入框留言，最多 200 字；评论会实时显示在列表里。'
  },
  {
    keywords: ['对比', '比较'],
    answer: '在详情页点击「加入对比」，最多选 3 件；再打开导航里的「物品对比」页，即可横向比较分类、交易方式、成色、距离与热度。'
  },
  {
    keywords: ['历史', '看过', '浏览记录'],
    answer: '打开过的物品会记录在本机的「浏览历史」页，最多保存 6 条，支持单条移除与一键清空。'
  },
  {
    keywords: ['联系', '电话', '微信', '怎么找人'],
    answer: '在详情页点击「联系 TA」可查看发布者联系方式，未登录会先跳转登录。建议先在校内公共场所当面沟通，不要在公开描述里填写手机号。'
  },
  {
    keywords: ['安全', '被骗', '转账', '押金', '定金', '诈骗'],
    answer: '请以「关于与公约」页的安全互助公约为准：优先在校内公共场所当面验货，确认无误再付款，拒绝定金押金和陌生链接付款，不向任何人透露验证码与账号密码。'
  },
  {
    keywords: ['密码', '注册', '登录', '账号', '找回'],
    answer: '注册需要昵称、邮箱与密码，登录页带图形验证码。当前版本未开放自助找回密码，请联系管理员核验身份后重置，昵称与邮箱也由管理员协助修改。'
  },
  {
    keywords: ['收费', '费用', '多少钱', '会员'],
    answer: '平台完全免费，不收取发布费、成交费或会员费。若有人以平台名义收费，请提高警惕并联系管理员。'
  },
  {
    keywords: ['管理端', '后台', '管理员'],
    answer: '管理员可以点击顶部导航的「管理端」进入后台，在仪表盘查看统计，并管理物品、分类、用户与匹配记录。'
  }
];

const xu_fallbackAnswer = '这个问题我暂时没有把握回答。你可以换个说法再问一次，也可以在「常见问题」里查找，或查看「安全互助公约」了解交易安全规范。';

/**
 * 按关键词匹配本地知识库
 * @param {string} xu_question 用户问题
 * @returns {string} 命中的答案，未命中返回空字符串
 */
function xu_ruleAnswer(xu_question) {
  const xu_text = String(xu_question || '').toLowerCase();
  for (const xu_entry of xu_knowledgeBase) {
    const xu_hit = xu_entry.keywords.some(function (xu_keyword) {
      return xu_text.indexOf(xu_keyword.toLowerCase()) > -1;
    });
    if (xu_hit) {
      return xu_entry.answer;
    }
  }
  return '';
}

/**
 * 整理对话历史，防止提示词过长
 * @param {Array} xu_history 历史消息
 * @returns {Array<{role:string, content:string}>}
 */
function xu_formatHistory(xu_history) {
  if (!Array.isArray(xu_history)) {
    return [];
  }
  return xu_history
    .filter(function (xu_message) {
      return xu_message && (xu_message.role === 'user' || xu_message.role === 'assistant') && typeof xu_message.content === 'string';
    })
    .slice(-xu_maxHistory)
    .map(function (xu_message) {
      return {
        role: xu_message.role,
        content: xu_message.content.slice(0, 200)
      };
    });
}

/**
 * 生成 AI 客服回复
 * @param {object} xu_payload 请求内容
 * @returns {Promise<{answer:string, available:boolean}>}
 */
async function xu_supportReply(xu_payload) {
  const xu_body = xu_payload || {};
  const xu_question = String(xu_body.question || '').trim();
  const xu_history = xu_formatHistory(xu_body.history);
  const xu_apiKey = process.env.SILICONFLOW_API_KEY;
  const xu_model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
  const xu_url = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1/chat/completions';

  if (!xu_apiKey) {
    const xu_local = xu_ruleAnswer(xu_question);
    return { answer: xu_local || xu_fallbackAnswer, available: false };
  }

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
          { role: 'system', content: xu_systemPrompt }
        ].concat(xu_history).concat([
          { role: 'user', content: xu_question }
        ]),
        temperature: 0.5,
        max_tokens: 400,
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

    console.log('[xu_support] AI 客服回复成功，问题长度 ' + xu_question.length);
    return { answer: xu_content, available: true };
  } catch (xu_error) {
    console.error('[xu_support] 调用失败：' + (xu_error && xu_error.message ? xu_error.message : xu_error));
    const xu_local = xu_ruleAnswer(xu_question);
    return { answer: xu_local || xu_fallbackAnswer, available: false };
  } finally {
    clearTimeout(xu_timer);
  }
}

module.exports = {
  xu_supportReply: xu_supportReply
};
