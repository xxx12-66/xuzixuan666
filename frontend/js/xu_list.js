// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_fallbackImage = '/images/item-other.svg';
  var xu_state = {
    page: 1,
    size: 20,
    total: 0,
    categoryId: '',
    keyword: '',
    condition: '',
    exchangeType: '',
    distance: '',
    sort: 'latest'
  };
  var xu_requestSeq = 0;
  var xu_loading = false;

  var xu_itemsNode = document.getElementById('xu_list_items');
  var xu_statusNode = document.getElementById('xu_list_status');
  var xu_emptyNode = document.getElementById('xu_list_empty');
  var xu_moreBtn = document.getElementById('xu_list_more');
  var xu_totalNode = document.getElementById('xu_list_total');
  var xu_tabsNode = document.getElementById('xu_list_tabs');
  var xu_keywordForm = document.getElementById('xu_list_keyword_form');
  var xu_keywordInput = document.getElementById('xu_list_keyword');
  var xu_sortSelect = document.getElementById('xu_list_sort');
  var xu_backtop = document.getElementById('xu_backtop');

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
   * 绑定图片失败占位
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
   * 显示状态提示
   * @param {string} xu_text 文本
   * @param {string} xu_type info / error
   */
  function xu_showStatus(xu_text, xu_type) {
    if (!xu_statusNode) {
      return;
    }
    xu_statusNode.textContent = xu_text;
    xu_statusNode.className = 'xu_status xu_status--' + (xu_type || 'info');
  }

  /**
   * 隐藏状态提示
   */
  function xu_hideStatus() {
    if (xu_statusNode) {
      xu_statusNode.className = 'xu_status xu_status--info xu_hide';
    }
  }

  /**
   * 构造查询字符串
   * @returns {string}
   */
  function xu_buildQuery() {
    var xu_params = new URLSearchParams();
    xu_params.set('page', String(xu_state.page));
    xu_params.set('size', String(xu_state.size));
    if (xu_state.categoryId) {
      xu_params.set('categoryId', xu_state.categoryId);
    }
    if (xu_state.keyword) {
      xu_params.set('keyword', xu_state.keyword);
    }
    if (xu_state.condition) {
      xu_params.set('condition', xu_state.condition);
    }
    if (xu_state.exchangeType) {
      xu_params.set('exchangeType', xu_state.exchangeType);
    }
    if (xu_state.distance) {
      xu_params.set('distance', xu_state.distance);
    }
    if (xu_state.sort && xu_state.sort !== 'latest') {
      xu_params.set('sort', xu_state.sort);
    }
    return xu_params.toString();
  }

  /**
   * 更新地址栏参数（不刷新页面）
   */
  function xu_syncUrl() {
    try {
      var xu_params = new URLSearchParams();
      if (xu_state.categoryId) {
        xu_params.set('categoryId', xu_state.categoryId);
      }
      if (xu_state.keyword) {
        xu_params.set('keyword', xu_state.keyword);
      }
      if (xu_state.sort && xu_state.sort !== 'latest') {
        xu_params.set('sort', xu_state.sort);
      }
      var xu_queryText = xu_params.toString();
      var xu_newUrl = window.location.pathname + (xu_queryText ? '?' + xu_queryText : '');
      window.history.replaceState(null, '', xu_newUrl);
    } catch (xu_error) {
      console.error('[xu_list] 更新地址栏失败：', xu_error);
    }
  }

  /**
   * 加载物品列表
   * @param {boolean} xu_reset 是否重置分页
   */
  function xu_loadItems(xu_reset) {
    xu_loading = true;
    xu_requestSeq += 1;
    var xu_seq = xu_requestSeq;

    if (xu_reset) {
      xu_state.page = 1;
      if (xu_itemsNode) {
        xu_itemsNode.innerHTML = '';
      }
      if (xu_emptyNode) {
        xu_emptyNode.classList.add('xu_hide');
      }
    }

    if (xu_moreBtn) {
      xu_moreBtn.disabled = true;
      xu_moreBtn.classList.add('xu_hide');
    }
    xu_showStatus(xu_reset ? '正在加载物品…' : '正在加载更多…', 'info');

    window.xu_api('/api/items?' + xu_buildQuery()).then(function (xu_data) {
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
        if (xu_reset && xu_itemsNode) {
          xu_itemsNode.innerHTML = '';
          if (xu_emptyNode) {
            xu_emptyNode.classList.remove('xu_hide');
          }
        }
        xu_hideStatus();
        if (!xu_reset && xu_moreBtn) {
          xu_moreBtn.textContent = '没有更多了';
          xu_moreBtn.classList.add('xu_hide');
          xu_moreBtn.disabled = true;
        }
        console.log('[xu_list] 当前条件下没有更多物品', xu_state);
        return;
      }

      if (xu_emptyNode) {
        xu_emptyNode.classList.add('xu_hide');
      }
      if (xu_itemsNode) {
        xu_itemsNode.insertAdjacentHTML('beforeend', xu_list.map(xu_cardHtml).join(''));
        xu_bindImageFallback(xu_itemsNode);
      }

      xu_hideStatus();

      var xu_hasMore = xu_state.page * xu_state.size < xu_state.total;
      if (xu_moreBtn) {
        xu_moreBtn.disabled = false;
        xu_moreBtn.classList.toggle('xu_hide', !xu_hasMore);
        xu_moreBtn.textContent = xu_hasMore
          ? '加载更多（已显示 ' + (xu_state.page * xu_state.size > xu_state.total ? xu_state.total : xu_state.page * xu_state.size) + '/' + xu_state.total + '）'
          : '没有更多了';
      }

      console.log('[xu_list] 第 ' + xu_state.page + ' 页加载完成：', xu_data);
    }).catch(function (xu_error) {
      if (xu_seq !== xu_requestSeq) {
        return;
      }
      xu_loading = false;
      console.error('[xu_list] 物品加载失败：', xu_error);
      if (!xu_reset && xu_state.page > 1) {
        xu_state.page -= 1;
      }
      xu_showStatus('物品加载失败：' + (xu_error.message || '网络异常') + '，请稍后重试', 'error');
      if (xu_moreBtn) {
        xu_moreBtn.disabled = false;
        xu_moreBtn.classList.toggle('xu_hide', xu_reset);
      }
    });
  }

  /**
   * 渲染分类 tab
   * @param {Array} xu_list 分类列表
   */
  function xu_renderTabs(xu_list) {
    if (!xu_tabsNode) {
      return;
    }
    var xu_html = '<button class="xu_cat-tab' + (xu_state.categoryId ? '' : ' xu_cat-tab--active') + '" type="button" data-xu-cat="">全部</button>';
    xu_html += xu_list.map(function (xu_category) {
      var xu_active = String(xu_category.id) === String(xu_state.categoryId);
      return '<button class="xu_cat-tab' + (xu_active ? ' xu_cat-tab--active' : '') + '" type="button" data-xu-cat="' + encodeURIComponent(xu_category.id) + '">' + xu_escape(xu_category.name) + '</button>';
    }).join('');
    xu_tabsNode.innerHTML = xu_html;
  }

  /**
   * 加载分类
   */
  function xu_loadCategories() {
    window.xu_api('/api/categories').then(function (xu_list) {
      var xu_categories = Array.isArray(xu_list) ? xu_list : [];
      xu_renderTabs(xu_categories);
      console.log('[xu_list] 分类加载完成：', xu_categories);
    }).catch(function (xu_error) {
      console.error('[xu_list] 分类加载失败：', xu_error);
      if (window.xu_toast) {
        window.xu_toast('分类加载失败，已显示全部物品', 'error');
      }
    });
  }

  /**
   * 重置筛选并重新加载
   */
  function xu_reload() {
    xu_syncUrl();
    xu_loadItems(true);
  }

  /* ---------- 事件绑定 ---------- */
  function xu_bindEvents() {
    if (xu_keywordForm) {
      xu_keywordForm.addEventListener('submit', function (xu_event) {
        xu_event.preventDefault();
        xu_state.keyword = xu_keywordInput ? xu_keywordInput.value.trim() : '';
        xu_reload();
        if (xu_keywordInput) {
          xu_keywordInput.blur();
        }
      });
    }

    if (xu_tabsNode) {
      xu_tabsNode.addEventListener('click', function (xu_event) {
        var xu_tab = xu_event.target.closest('.xu_cat-tab');
        if (!xu_tab) {
          return;
        }
        xu_state.categoryId = decodeURIComponent(xu_tab.getAttribute('data-xu-cat') || '');
        Array.prototype.forEach.call(xu_tabsNode.querySelectorAll('.xu_cat-tab'), function (xu_node) {
          xu_node.classList.toggle('xu_cat-tab--active', xu_node === xu_tab);
        });
        xu_reload();
      });
    }

    if (xu_sortSelect) {
      xu_sortSelect.addEventListener('change', function () {
        xu_state.sort = xu_sortSelect.value || 'latest';
        xu_reload();
      });
    }

    var xu_groups = document.querySelectorAll('.xu_filter-group');
    Array.prototype.forEach.call(xu_groups, function (xu_group) {
      xu_group.addEventListener('click', function (xu_event) {
        var xu_chip = xu_event.target.closest('.xu_chip');
        if (!xu_chip) {
          return;
        }
        var xu_field = xu_group.getAttribute('data-xu-filter');
        xu_state[xu_field] = xu_chip.getAttribute('data-xu-value') || '';
        Array.prototype.forEach.call(xu_group.querySelectorAll('.xu_chip'), function (xu_node) {
          xu_node.classList.toggle('xu_chip--active', xu_node === xu_chip);
        });
        xu_reload();
      });
    });

    if (xu_moreBtn) {
      xu_moreBtn.addEventListener('click', function () {
        xu_state.page += 1;
        xu_loadItems(false);
      });
    }

    if (xu_backtop) {
      window.addEventListener('scroll', function () {
        var xu_visible = window.scrollY > 380;
        xu_backtop.classList.toggle('xu_backtop--show', xu_visible);
      }, { passive: true });

      xu_backtop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /**
   * 从 URL 读取初始条件
   */
  function xu_initFromUrl() {
    if (window.xu_query) {
      var xu_categoryId = window.xu_query('categoryId');
      var xu_keyword = window.xu_query('keyword');
      var xu_sort = window.xu_query('sort');
      if (/^\d+$/.test(xu_categoryId)) {
        xu_state.categoryId = xu_categoryId;
      }
      if (xu_keyword) {
        xu_state.keyword = xu_keyword;
        if (xu_keywordInput) {
          xu_keywordInput.value = xu_keyword;
        }
      }
      if (xu_sort === 'hot' || xu_sort === 'wanted' || xu_sort === 'latest') {
        xu_state.sort = xu_sort;
        if (xu_sortSelect) {
          xu_sortSelect.value = xu_sort;
        }
      }
    }
  }

  xu_initFromUrl();
  xu_bindEvents();
  xu_loadCategories();
  xu_loadItems(true);

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('list');
  }

  console.log('[xu_list] 列表页初始化完成', xu_state);
})();
