// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_maxQuestion = 200;
  var xu_maxHistory = 6;
  var xu_pending = false;
  var xu_history = [];

  var xu_logNode = document.getElementById('xu_support_log');
  var xu_quickNode = document.getElementById('xu_support_quick');
  var xu_formNode = document.getElementById('xu_support_form');
  var xu_inputNode = document.getElementById('xu_support_input');
  var xu_sendNode = document.getElementById('xu_support_send');
  var xu_stateNode = document.getElementById('xu_support_state');

  if (!xu_logNode || !xu_formNode || !xu_inputNode || !xu_sendNode) {
    return;
  }

  /**
   * HTML 转义
   * @param {*} xu_value 原始值
   * @returns {string}
   */
  function xu_escape(xu_value) {
    return String(xu_value === undefined || xu_value === null ? '' : xu_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 文本转 HTML（保留换行）
   * @param {string} xu_text 文本
   * @returns {string}
   */
  function xu_textHtml(xu_text) {
    return xu_escape(xu_text).replace(/\r?\n/g, '<br>');
  }

  /**
   * 更新客服在线状态
   * @param {string} xu_text 状态文案
   */
  function xu_setState(xu_text) {
    if (xu_stateNode) {
      xu_stateNode.textContent = xu_text;
    }
  }

  /**
   * 滚动到对话底部
   */
  function xu_scrollBottom() {
    xu_logNode.scrollTop = xu_logNode.scrollHeight;
  }

  /**
   * 追加一条对话气泡
   * @param {string} xu_role user / bot
   * @param {string} xu_text 内容
   * @param {string} xu_tag 附加标签
   * @returns {HTMLElement}
   */
  function xu_appendMessage(xu_role, xu_text, xu_tag) {
    var xu_isUser = xu_role === 'user';
    var xu_article = document.createElement('div');
    xu_article.className = 'xu_support-msg' + (xu_isUser ? ' xu_support-msg--user' : '');
    xu_article.innerHTML = '' +
      '<span class="xu_support-msg-avatar" aria-hidden="true"><i class="xu_icon xu_icon--sm">' + (xu_isUser ? 'person' : 'support_agent') + '</i></span>' +
      '<div class="xu_support-bubble">' + xu_textHtml(xu_text) +
        (xu_tag ? '<span class="xu_support-tag">' + xu_escape(xu_tag) + '</span>' : '') +
      '</div>';
    xu_logNode.appendChild(xu_article);
    xu_scrollBottom();
    return xu_article;
  }

  /**
   * 记录一轮对话（保留最近 6 条）
   * @param {string} xu_role user / assistant
   * @param {string} xu_text 内容
   */
  function xu_pushHistory(xu_role, xu_text) {
    xu_history.push({ role: xu_role, content: xu_text });
    if (xu_history.length > xu_maxHistory) {
      xu_history = xu_history.slice(-xu_maxHistory);
    }
  }

  /**
   * 发送问题给 AI 客服
   * @param {string} xu_question 问题
   */
  function xu_ask(xu_question) {
    var xu_text = String(xu_question || '').trim();
    if (xu_pending || !xu_text) {
      return;
    }
    if (xu_text.length > xu_maxQuestion) {
      if (window.xu_toast) {
        window.xu_toast('问题不要超过 ' + xu_maxQuestion + ' 字', 'error');
      }
      return;
    }

    xu_appendMessage('user', xu_text);
    xu_pushHistory('user', xu_text);

    xu_pending = true;
    xu_sendNode.disabled = true;
    xu_inputNode.value = '';
    xu_setState('思考中…');

    var xu_typing = document.createElement('div');
    xu_typing.className = 'xu_support-msg';
    xu_typing.innerHTML = '' +
      '<span class="xu_support-msg-avatar" aria-hidden="true"><i class="xu_icon xu_icon--sm">support_agent</i></span>' +
      '<div class="xu_support-bubble xu_support-bubble--typing">正在输入…</div>';
    xu_logNode.appendChild(xu_typing);
    xu_scrollBottom();

    window.xu_api('/api/support/chat', {
      method: 'POST',
      body: {
        question: xu_text,
        history: xu_history.slice(0, -1)
      }
    }).then(function (xu_data) {
      var xu_answer = xu_data && xu_data.answer ? String(xu_data.answer) : '暂时没有获取到答案，请稍后再试。';
      var xu_available = !!(xu_data && xu_data.available);
      xu_logNode.removeChild(xu_typing);
      xu_appendMessage('bot', xu_answer, xu_available ? '' : '常见问题解答');
      xu_pushHistory('assistant', xu_answer);
      xu_setState('在线');
      console.log('[xu_support] 客服回复：', xu_data);
    }).catch(function (xu_error) {
      console.error('[xu_support] 客服接口失败：', xu_error);
      xu_logNode.removeChild(xu_typing);
      xu_appendMessage('bot', '抱歉，客服暂时连接不上（' + (xu_error.message || '网络异常') + '）。你可以稍后再试，或先查看上方「常见问题」。');
      xu_setState('离线');
      if (window.xu_toast) {
        window.xu_toast('AI 客服暂时不可用，请稍后再试', 'error');
      }
    }).then(function () {
      xu_pending = false;
      xu_sendNode.disabled = false;
      xu_inputNode.focus();
    });
  }

  xu_formNode.addEventListener('submit', function (xu_event) {
    xu_event.preventDefault();
    var xu_value = xu_inputNode.value.trim();
    if (!xu_value) {
      if (window.xu_toast) {
        window.xu_toast('请先输入问题', 'error');
      }
      xu_inputNode.focus();
      return;
    }
    xu_ask(xu_value);
  });

  if (xu_quickNode) {
    xu_quickNode.addEventListener('click', function (xu_event) {
      var xu_chip = xu_event.target.closest('.xu_support-chip');
      if (!xu_chip) {
        return;
      }
      xu_ask(xu_chip.getAttribute('data-xu-question') || xu_chip.textContent);
    });
  }

  xu_appendMessage('bot', '你好，我是平台智能客服「小互」。可以问我怎么发布闲置、怎么筛选排序、智能匹配怎么算、物品对比怎么用，以及当面交易要注意什么。');
  xu_logNode.scrollTop = 0;
  xu_setState('在线');
  console.log('[xu_support] AI 客服初始化完成');
})();
