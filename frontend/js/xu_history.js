// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_recentKey = 'xu_recent_items';
  var xu_fallbackImage = '/images/item-other.svg';
  var xu_listNode = document.getElementById('xu_history_list');
  var xu_statusNode = document.getElementById('xu_history_status');
  var xu_emptyNode = document.getElementById('xu_history_empty');
  var xu_clearBtn = document.getElementById('xu_history_clear');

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
   * 读取最近浏览记录
   * @returns {Array}
   */
  function xu_readRecent() {
    try {
      var xu_raw = window.localStorage.getItem(xu_recentKey);
      var xu_list = xu_raw ? JSON.parse(xu_raw) : [];
      if (!Array.isArray(xu_list)) {
        return [];
      }
      return xu_list.filter(function (xu_item) {
        return xu_item && Number(xu_item.id) > 0;
      }).slice(0, 6);
    } catch (xu_error) {
      console.error('[xu_history] 读取浏览历史失败：', xu_error);
      return [];
    }
  }

  /**
   * 保存最近浏览记录
   * @param {Array} xu_list 记录列表
   */
  function xu_saveRecent(xu_list) {
    try {
      window.localStorage.setItem(xu_recentKey, JSON.stringify(xu_list.slice(0, 6)));
    } catch (xu_error) {
      console.error('[xu_history] 保存浏览历史失败：', xu_error);
    }
  }

  /**
   * 浏览时间文案
   * @param {string} xu_value 时间
   * @returns {string}
   */
  function xu_viewedText(xu_value) {
    if (window.xu_formatTime) {
      return window.xu_formatTime(xu_value);
    }
    return xu_value ? String(xu_value) : '最近看过';
  }

  /**
   * 生成历史卡片
   * @param {object} xu_item 记录
   * @returns {string}
   */
  function xu_cardHtml(xu_item) {
    var xu_image = xu_item.imagePath || xu_fallbackImage;
    var xu_title = xu_item.title || '未命名物品';
    return '' +
      '<article class="xu_history-card">' +
        '<a class="xu_history-link" href="detail.html?id=' + encodeURIComponent(xu_item.id) + '">' +
          '<img class="xu_history-cover" src="' + xu_escape(xu_image) + '" alt="' + xu_escape(xu_title) + '" loading="lazy" data-xu-fallback="1">' +
          '<span class="xu_history-body">' +
            '<span class="xu_history-name">' + xu_escape(xu_title) + '</span>' +
            '<span class="xu_history-meta">' +
              '<span class="xu_history-place"><i class="xu_icon" aria-hidden="true">place</i>' + xu_escape(xu_item.location || '校内') + '</span>' +
              '<span class="xu_history-time">' + xu_escape(xu_viewedText(xu_item.viewedAt)) + '</span>' +
            '</span>' +
          '</span>' +
        '</a>' +
        '<button class="xu_history-remove" type="button" data-xu-history-remove="' + encodeURIComponent(xu_item.id) + '" aria-label="移除这条浏览记录">' +
          '<i class="xu_icon" aria-hidden="true">close</i>' +
        '</button>' +
      '</article>';
  }

  /**
   * 渲染历史列表
   */
  function xu_render() {
    var xu_list = xu_readRecent();
    if (!xu_listNode) {
      return;
    }

    if (!xu_list.length) {
      xu_listNode.innerHTML = '';
      if (xu_emptyNode) {
        xu_emptyNode.classList.remove('xu_hide');
      }
      if (xu_clearBtn) {
        xu_clearBtn.disabled = true;
      }
      if (xu_statusNode) {
        xu_statusNode.classList.add('xu_hide');
      }
      return;
    }

    xu_listNode.innerHTML = xu_list.map(xu_cardHtml).join('');
    if (xu_emptyNode) {
      xu_emptyNode.classList.add('xu_hide');
    }
    if (xu_clearBtn) {
      xu_clearBtn.disabled = false;
    }
    if (xu_statusNode) {
      xu_statusNode.classList.add('xu_hide');
    }
    xu_bindImageFallback(xu_listNode);
    console.log('[xu_history] 浏览记录渲染完成，共 ' + xu_list.length + ' 条');
  }

  /**
   * 图片失败时回退
   * @param {HTMLElement} xu_container 容器
   */
  function xu_bindImageFallback(xu_container) {
    Array.prototype.forEach.call(xu_container.querySelectorAll('img[data-xu-fallback]'), function (xu_img) {
      xu_img.addEventListener('error', function () {
        if (xu_img.getAttribute('src') !== xu_fallbackImage) {
          xu_img.setAttribute('src', xu_fallbackImage);
        }
      });
    });
  }

  /**
   * 移除一条记录
   * @param {number} xu_id 物品 ID
   */
  function xu_remove(xu_id) {
    var xu_list = xu_readRecent().filter(function (xu_item) {
      return String(xu_item.id) !== String(xu_id);
    });
    xu_saveRecent(xu_list);
    xu_render();
    if (window.xu_toast) {
      window.xu_toast('已移除这条浏览记录', 'success');
    }
    console.log('[xu_history] 已移除物品 ' + xu_id);
  }

  if (xu_listNode) {
    xu_listNode.addEventListener('click', function (xu_event) {
      var xu_btn = xu_event.target.closest('[data-xu-history-remove]');
      if (!xu_btn) {
        return;
      }
      xu_event.preventDefault();
      xu_remove(decodeURIComponent(xu_btn.getAttribute('data-xu-history-remove') || ''));
    });
  }

  if (xu_clearBtn) {
    xu_clearBtn.addEventListener('click', function () {
      if (!xu_readRecent().length) {
        return;
      }
      if (!window.confirm('确定清空全部浏览历史吗？')) {
        return;
      }
      xu_saveRecent([]);
      xu_render();
      if (window.xu_toast) {
        window.xu_toast('浏览历史已清空', 'success');
      }
      console.log('[xu_history] 浏览历史已清空');
    });
  }

  xu_render();
})();
