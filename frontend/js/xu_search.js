// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_fallbackImage = '/images/item-other.svg';
  var xu_historyKey = 'xu_search_history';
  var xu_historyMax = 8;
  var xu_state = {
    kw: '',
    page: 1,
    size: 20,
    total: 0
  };
  var xu_loading = false;
  var xu_requestSeq = 0;

  var xu_form = document.getElementById('xu_search_form');
  var xu_input = document.getElementById('xu_search_input');
  var xu_hotNode = document.getElementById('xu_search_hot');
  var xu_historyNode = document.getElementById('xu_search_history');
  var xu_historyEmpty = document.getElementById('xu_search_history_empty');
  var xu_historyClear = document.getElementById('xu_search_history_clear');
  var xu_resultsNode = document.getElementById('xu_search_results');
  var xu_statusNode = document.getElementById('xu_search_status');
  var xu_emptyNode = document.getElementById('xu_search_empty');
  var xu_moreBtn = document.getElementById('xu_search_more');
  var xu_kwNode = document.getElementById('xu_search_kw');
  var xu_totalNode = document.getElementById('xu_search_total');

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
   * 格式化时间
   * @param {string} xu_value 时间字符串
   * @returns {string}
   */
  function xu_timeText(xu_value) {
    if (window.xu_formatTime) {
      return window.xu_formatTime(xu_value);
    }
    return xu_value ? String(xu_value) : '';
  }

  /**
   * 交易方式转闲鱼式文案
   * @param {string} xu_type 交易方式
   * @returns {string}
   */
  function xu_exchangeLabel(xu_type) {
    if (xu_type === '赠送' || xu_type === '免费借用') {
      return '免费送';
    }
    if (xu_type === '物物交换') {
      return '可交换';
    }
    if (xu_type === '低价转让') {
      return '低价转让';
    }
    return xu_type || '可交换';
  }

  /**
   * 想要人数文案（0 显示新发布）
   * @param {object} xu_item 物品对象
   * @returns {string}
   */
  function xu_wantText(xu_item) {
    var xu_count = Number(xu_item && xu_item.favoriteCount) || 0;
    return xu_count > 0 ? xu_count + ' 人想要' : '新发布';
  }

  /**
   * 生成物品卡片
   * @param {object} xu_item 物品对象
   * @returns {string}
   */
  function xu_cardHtml(xu_item) {
    var xu_image = xu_item.imagePath || xu_fallbackImage;
    return '' +
      '<a class="xu_list-card" href="detail.html?id=' + encodeURIComponent(xu_item.id) + '">' +
        '<span class="xu_item-cover">' +
          '<img src="' + xu_escape(xu_image) + '" alt="' + xu_escape(xu_item.title) + '" loading="lazy" data-xu-fallback="1">' +
          '<span class="xu_item-cover-tag">' + xu_escape(xu_item.conditionLevel || '成色未知') + '</span>' +
        '</span>' +
        '<span class="xu_item-body">' +
          '<span class="xu_item-title">' + xu_escape(xu_item.title) + '</span>' +
          '<span class="xu_item-price">' + xu_escape(xu_exchangeLabel(xu_item.exchangeType)) + '</span>' +
          '<span class="xu_item-sub">' +
            '<span class="xu_item-cond">' + xu_escape(xu_item.conditionLevel || '') + '</span>' +
            '<span class="xu_item-wants">' + xu_escape(xu_wantText(xu_item)) + '</span>' +
          '</span>' +
          '<span class="xu_item-meta">' +
            '<span class="xu_item-seller">' + xu_escape(xu_item.ownerNickname || '校园同学') + '</span>' +
            '<span class="xu_item-place"><i class="xu_icon" aria-hidden="true">place</i>' + xu_escape(xu_item.location || '校内') + '</span>' +
          '</span>' +
        '</span>' +
      '</a>';
  }

  /**
   * 图片失败占位
   * @param {HTMLElement} xu_container 容器
   */
  function xu_bindImageFallback(xu_container) {
    var xu_images = xu_container.querySelectorAll('img[data-xu-fallback]');
    Array.prototype.forEach.call(xu_images, function (xu_img) {
      xu_img.addEventListener('error', function () {
        if (xu_img.getAttribute('src') !== xu_fallbackImage) {
          xu_img.setAttribute('src', xu_fallbackImage);
        }
      });
    });
  }

  /**
   * 状态提示
   * @param {string} xu_text 文本
   * @param {string} xu_type info / error
   * @param {boolean} xu_visible 是否显示
   */
  function xu_setStatus(xu_text, xu_type, xu_visible) {
    if (!xu_statusNode) {
      return;
    }
    xu_statusNode.textContent = xu_text;
    xu_statusNode.className = 'xu_status xu_status--' + (xu_type || 'info') + (xu_visible === false ? ' xu_hide' : '');
  }

  /* ---------- 搜索历史 ---------- */
  /**
   * 读取搜索历史
   * @returns {string[]}
   */
  function xu_readHistory() {
    try {
      var xu_raw = window.localStorage.getItem(xu_historyKey);
      var xu_parsed = xu_raw ? JSON.parse(xu_raw) : [];
      if (!Array.isArray(xu_parsed)) {
        return [];
      }
      return xu_parsed.filter(function (xu_item) {
        return typeof xu_item === 'string' && xu_item;
      }).slice(0, xu_historyMax);
    } catch (xu_error) {
      console.error('[xu_search] 读取搜索历史失败：', xu_error);
      return [];
    }
  }

  /**
   * 写入搜索历史
   * @param {string[]} xu_list 历史数组
   */
  function xu_writeHistory(xu_list) {
    try {
      window.localStorage.setItem(xu_historyKey, JSON.stringify(xu_list.slice(0, xu_historyMax)));
    } catch (xu_error) {
      console.error('[xu_search] 保存搜索历史失败：', xu_error);
    }
  }

  /**
   * 记录一条搜索关键词
   * @param {string} xu_keyword 关键词
   */
  function xu_addHistory(xu_keyword) {
    if (!xu_keyword) {
      return;
    }
    var xu_list = xu_readHistory().filter(function (xu_item) {
      return xu_item !== xu_keyword;
    });
    xu_list.unshift(xu_keyword);
    xu_writeHistory(xu_list);
    xu_renderHistory();
  }

  /**
   * 渲染搜索历史
   */
  function xu_renderHistory() {
    if (!xu_historyNode) {
      return;
    }
    var xu_list = xu_readHistory();
    if (!xu_list.length) {
      xu_historyNode.innerHTML = '';
      if (xu_historyEmpty) {
        xu_historyEmpty.classList.remove('xu_hide');
      }
      return;
    }
    if (xu_historyEmpty) {
      xu_historyEmpty.classList.add('xu_hide');
    }
    xu_historyNode.innerHTML = xu_list.map(function (xu_keyword) {
      return '<button class="xu_history-chip" type="button" data-xu-kw="' + xu_escape(xu_keyword) + '"><span>' + xu_escape(xu_keyword) + '</span></button>';
    }).join('');
  }

  /* ---------- 搜索结果 ---------- */
  /**
   * 执行搜索
   * @param {string} xu_keyword 关键词
   * @param {boolean} xu_reset 是否重置分页
   */
  function xu_search(xu_keyword, xu_reset) {
    var xu_word = String(xu_keyword || '').trim();
    if (!xu_word) {
      if (window.xu_toast) {
        window.xu_toast('请输入搜索关键词', 'error');
      }
      if (xu_input) {
        xu_input.focus();
      }
      return;
    }

    xu_loading = true;
    xu_requestSeq += 1;
    var xu_seq = xu_requestSeq;

    xu_state.kw = xu_word;
    if (xu_reset) {
      xu_state.page = 1;
    }
    if (xu_input) {
      xu_input.value = xu_word;
    }
    if (xu_kwNode) {
      xu_kwNode.textContent = '“' + xu_word + '”';
    }

    if (xu_reset) {
      if (xu_resultsNode) {
        xu_resultsNode.innerHTML = '';
      }
      if (xu_emptyNode) {
        xu_emptyNode.classList.add('xu_hide');
      }
    }
    if (xu_moreBtn) {
      xu_moreBtn.disabled = true;
      xu_moreBtn.classList.add('xu_hide');
    }
    xu_setStatus(xu_reset ? '正在搜索…' : '正在加载更多…', 'info', true);

    var xu_url = '/api/items/search?kw=' + encodeURIComponent(xu_word) +
      '&page=' + xu_state.page + '&size=' + xu_state.size;

    window.xu_api(xu_url).then(function (xu_data) {
      if (xu_seq !== xu_requestSeq) {
        return;
      }
      xu_loading = false;

      var xu_list = xu_data && Array.isArray(xu_data.list) ? xu_data.list : [];
      xu_state.total = xu_data && xu_data.total !== undefined ? Number(xu_data.total) : xu_list.length;

      if (xu_totalNode) {
        xu_totalNode.textContent = '共 ' + xu_state.total + ' 件';
      }

      if (!xu_list.length) {
        if (xu_reset) {
          xu_setStatus('', 'info', false);
          if (xu_emptyNode) {
            xu_emptyNode.classList.remove('xu_hide');
          }
        } else if (xu_moreBtn) {
          xu_moreBtn.textContent = '没有更多了';
          xu_moreBtn.disabled = true;
        }
        console.log('[xu_search] 无搜索结果：' + xu_word);
        return;
      }

      if (xu_emptyNode) {
        xu_emptyNode.classList.add('xu_hide');
      }
      if (xu_resultsNode) {
        xu_resultsNode.insertAdjacentHTML('beforeend', xu_list.map(xu_cardHtml).join(''));
        xu_bindImageFallback(xu_resultsNode);
      }
      xu_setStatus('', 'info', false);

      var xu_hasMore = xu_state.page * xu_state.size < xu_state.total;
      if (xu_moreBtn) {
        xu_moreBtn.disabled = false;
        xu_moreBtn.classList.toggle('xu_hide', !xu_hasMore);
        xu_moreBtn.textContent = xu_hasMore
          ? '加载更多（已显示 ' + (xu_state.page * xu_state.size > xu_state.total ? xu_state.total : xu_state.page * xu_state.size) + '/' + xu_state.total + '）'
          : '没有更多了';
      }

      console.log('[xu_search] 搜索“' + xu_word + '”第 ' + xu_state.page + ' 页完成：', xu_data);
    }).catch(function (xu_error) {
      if (xu_seq !== xu_requestSeq) {
        return;
      }
      xu_loading = false;
      console.error('[xu_search] 搜索失败：', xu_error);
      if (!xu_reset && xu_state.page > 1) {
        xu_state.page -= 1;
      }
      xu_setStatus('搜索失败：' + (xu_error.message || '网络异常') + '，请稍后重试', 'error', true);
      if (xu_moreBtn) {
        xu_moreBtn.disabled = false;
      }
    });
  }

  /**
   * 更新地址栏关键词
   * @param {string} xu_keyword 关键词
   */
  function xu_syncUrl(xu_keyword) {
    try {
      var xu_newUrl = window.location.pathname + (xu_keyword ? '?kw=' + encodeURIComponent(xu_keyword) : '');
      window.history.replaceState(null, '', xu_newUrl);
    } catch (xu_error) {
      console.error('[xu_search] 更新地址栏失败：', xu_error);
    }
  }

  /**
   * 触发一次新搜索
   * @param {string} xu_keyword 关键词
   */
  function xu_startSearch(xu_keyword) {
    xu_syncUrl(xu_keyword);
    xu_state.page = 1;
    xu_addHistory(xu_keyword);
    xu_search(xu_keyword, true);
  }

  /* ---------- 事件 ---------- */
  if (xu_form) {
    xu_form.addEventListener('submit', function (xu_event) {
      xu_event.preventDefault();
      var xu_keyword = xu_input ? xu_input.value.trim() : '';
      if (!xu_keyword) {
        if (window.xu_toast) {
          window.xu_toast('请输入搜索关键词', 'error');
        }
        if (xu_input) {
          xu_input.focus();
        }
        return;
      }
      xu_startSearch(xu_keyword);
      if (xu_input) {
        xu_input.blur();
      }
    });
  }

  if (xu_hotNode) {
    xu_hotNode.addEventListener('click', function (xu_event) {
      var xu_chip = xu_event.target.closest('[data-xu-kw]');
      if (!xu_chip) {
        return;
      }
      xu_startSearch(xu_chip.getAttribute('data-xu-kw') || '');
    });
  }

  if (xu_historyNode) {
    xu_historyNode.addEventListener('click', function (xu_event) {
      var xu_chip = xu_event.target.closest('[data-xu-kw]');
      if (!xu_chip) {
        return;
      }
      xu_startSearch(xu_chip.getAttribute('data-xu-kw') || '');
    });
  }

  if (xu_historyClear) {
    xu_historyClear.addEventListener('click', function () {
      try {
        window.localStorage.removeItem(xu_historyKey);
      } catch (xu_error) {
        console.error('[xu_search] 清空搜索历史失败：', xu_error);
      }
      xu_renderHistory();
      if (window.xu_toast) {
        window.xu_toast('已清空搜索历史', 'success');
      }
    });
  }

  if (xu_moreBtn) {
    xu_moreBtn.addEventListener('click', function () {
      xu_state.page += 1;
      xu_search(xu_state.kw, false);
    });
  }

  /* ---------- 初始化 ---------- */
  xu_renderHistory();

  (function () {
    var xu_initKeyword = window.xu_query ? window.xu_query('kw') : '';
    if (xu_initKeyword) {
      if (xu_input) {
        xu_input.value = xu_initKeyword;
      }
      xu_state.page = 1;
      xu_search(xu_initKeyword, true);
    } else {
      xu_setStatus('输入关键词开始搜索，或点击热门关键词。', 'info', true);
    }
  })();

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('list');
  }

  console.log('[xu_search] 搜索页初始化完成');
})();
