// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function (xu_window, xu_document) {
  'use strict';

  var xu_tokenKey = 'xu_token';
  var xu_filterKey = 'xu_index_filter';
  var xu_fallbackImage = '/images/item-other.svg';

  /* 当前筛选状态：左侧分类 / 主题卡 / 标签 / 关键词 */
  var xu_state = {
    catId: null,
    theme: '',
    tab: 'guess',
    kw: ''
  };

  var xu_items = [];
  var xu_categories = [];

  /* 左侧分类图标与子标签（按分类名映射） */
  var xu_categoryIconMap = {
    '数码': 'devices',
    '书籍': 'menu_book',
    '衣物': 'checkroom',
    '生活用品': 'home',
    '运动户外': 'sports_soccer',
    '其他': 'category'
  };
  var xu_categorySubMap = {
    '数码': ['手机', '电脑'],
    '书籍': ['教材', '考研'],
    '衣物': ['穿搭', '鞋包'],
    '生活用品': ['日用', '家电'],
    '运动户外': ['球类', '健身'],
    '其他': ['免费', '求助']
  };

  /* 主题卡筛选规则：分类名 + 交易方式 */
  var xu_themeFilter = {
    free: { catName: '', ways: ['赠送', '免费借用'] },
    digital: { catName: '数码', ways: null },
    book: { catName: '书籍', ways: null },
    life: { catName: '生活用品', ways: null }
  };

  var xu_validTabs = [
    'guess', 'free', 'swap', 'cheap',
    'cat:数码', 'cat:书籍', 'cat:衣物', 'cat:生活用品', 'cat:运动户外', 'cat:其他',
    'new', 'near'
  ];

  /**
   * HTML 转义，避免接口文本破坏结构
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
   * 物品图片地址
   * @param {object} xu_item 物品对象
   * @returns {string}
   */
  function xu_itemImage(xu_item) {
    return (xu_item && xu_item.imagePath) || xu_fallbackImage;
  }

  /**
   * 分类名（去空格）
   * @param {object} xu_item 物品对象
   * @returns {string}
   */
  function xu_itemCategory(xu_item) {
    return String((xu_item && xu_item.categoryName) || '').trim();
  }

  /**
   * 交易方式映射价格行文案
   * @param {string} xu_type 交易方式
   * @returns {string}
   */
  function xu_tradeLabel(xu_type) {
    if (xu_type === '赠送' || xu_type === '免费借用') {
      return '免费送';
    }
    if (xu_type === '物物交换') {
      return '可交换';
    }
    return '面议';
  }

  /**
   * 是否为免费类交易
   * @param {string} xu_type 交易方式
   * @returns {boolean}
   */
  function xu_isFree(xu_type) {
    return xu_type === '赠送' || xu_type === '免费借用';
  }

  /* ==================== 标签栏 ==================== */
  /**
   * 按当前状态重绘标签选中态
   */
  function xu_renderTabs() {
    var xu_box = xu_document.getElementById('xu_feed_tabs');
    if (!xu_box) {
      return;
    }
    var xu_buttons = xu_box.querySelectorAll('.xu_feed-tag');
    Array.prototype.forEach.call(xu_buttons, function (xu_btn) {
      var xu_on = xu_btn.getAttribute('data-xu-tag') === xu_state.tab;
      xu_btn.classList.toggle('xu_feed-tag--active', xu_on);
      xu_btn.setAttribute('aria-selected', xu_on ? 'true' : 'false');
    });
  }

  /**
   * 绑定标签点击
   */
  function xu_bindTabs() {
    var xu_box = xu_document.getElementById('xu_feed_tabs');
    if (!xu_box) {
      return;
    }
    xu_box.addEventListener('click', function (xu_event) {
      var xu_btn = xu_event.target.closest('.xu_feed-tag');
      if (!xu_btn) {
        return;
      }
      var xu_tag = xu_btn.getAttribute('data-xu-tag') || 'guess';
      xu_state.tab = xu_validTabs.indexOf(xu_tag) > -1 ? xu_tag : 'guess';
      xu_renderTabs();
      xu_renderGoods();
      xu_saveFilter();
    });
  }

  /* ==================== 左侧分类 ==================== */
  /**
   * 渲染左侧 6 行分类（图标 + 主分类/子分类）
   */
  function xu_renderCategories() {
    var xu_box = xu_document.getElementById('xu_cate_list');
    if (!xu_box) {
      return;
    }
    if (!xu_categories.length) {
      xu_box.innerHTML = '<div class="xu_cate-tip">分类加载中…</div>';
      return;
    }
    xu_box.innerHTML = xu_categories.map(function (xu_category) {
      var xu_name = String(xu_category.name || '').trim();
      var xu_icon = xu_categoryIconMap[xu_name] || 'inventory_2';
      var xu_subs = xu_categorySubMap[xu_name] || ['好物', '互助'];
      var xu_active = Number(xu_category.id) === xu_state.catId ? ' xu_cate-item--active' : '';
      return '' +
        '<div class="xu_cate-item' + xu_active + '" role="listitem" tabindex="0" data-xu-cat-id="' + xu_escape(xu_category.id) + '">' +
          '<span class="xu_cate-ico"><i class="xu_icon" aria-hidden="true">' + xu_icon + '</i></span>' +
          '<span class="xu_cate-name">' + xu_escape(xu_name) +
            '<span class="xu_cate-sep">/</span>' + xu_escape(xu_subs.join(' ')) +
          '</span>' +
        '</div>';
    }).join('');
  }

  /**
   * 切换分类（再次点击同一分类 = 取消）
   * @param {number} xu_id 分类 ID
   */
  function xu_toggleCategory(xu_id) {
    if (!xu_id) {
      return;
    }
    xu_state.catId = xu_state.catId === xu_id ? null : xu_id;
    xu_state.theme = '';
    xu_renderCategories();
    xu_renderThemes();
    xu_renderGoods();
    xu_saveFilter();
  }

  /**
   * 绑定分类点击与键盘操作
   */
  function xu_bindCategories() {
    var xu_box = xu_document.getElementById('xu_cate_list');
    if (!xu_box) {
      return;
    }
    xu_box.addEventListener('click', function (xu_event) {
      var xu_itemNode = xu_event.target.closest('.xu_cate-item');
      if (!xu_itemNode) {
        return;
      }
      xu_toggleCategory(Number(xu_itemNode.getAttribute('data-xu-cat-id')));
    });
    xu_box.addEventListener('keydown', function (xu_event) {
      if (xu_event.key !== 'Enter' && xu_event.key !== ' ') {
        return;
      }
      var xu_itemNode = xu_event.target.closest('.xu_cate-item');
      if (!xu_itemNode) {
        return;
      }
      xu_event.preventDefault();
      xu_toggleCategory(Number(xu_itemNode.getAttribute('data-xu-cat-id')));
    });
  }

  /**
   * 加载分类数据
   */
  function xu_loadCategories() {
    xu_window.xu_api('/api/categories').then(function (xu_list) {
      xu_categories = Array.isArray(xu_list) ? xu_list.slice(0, 6) : [];
      console.log('[xu_index] 分类加载完成：', xu_categories);
      xu_renderCategories();
    }).catch(function (xu_error) {
      console.error('[xu_index] 分类加载失败：', xu_error);
      var xu_box = xu_document.getElementById('xu_cate_list');
      if (xu_box) {
        xu_box.innerHTML = '<div class="xu_cate-tip">分类加载失败</div>';
      }
    });
  }

  /* ==================== 主题推荐卡 ==================== */
  /**
   * 按当前状态重绘主题卡选中态
   */
  function xu_renderThemes() {
    var xu_cards = xu_document.querySelectorAll('.xu_theme-card');
    Array.prototype.forEach.call(xu_cards, function (xu_card) {
      var xu_on = xu_card.getAttribute('data-xu-theme') === xu_state.theme;
      xu_card.classList.toggle('xu_theme-card--active', xu_on);
      xu_card.setAttribute('aria-pressed', xu_on ? 'true' : 'false');
    });
  }

  /**
   * 用真实物品填充主题卡的两张 mini 商品图与交易方式
   */
  function xu_renderThemeMinis() {
    var xu_group = xu_document.getElementById('xu_theme_group');
    if (!xu_group) {
      return;
    }
    var xu_cards = xu_group.querySelectorAll('.xu_theme-card');
    Array.prototype.forEach.call(xu_cards, function (xu_card) {
      var xu_key = xu_card.getAttribute('data-xu-theme');
      var xu_filter = xu_themeFilter[xu_key];
      if (!xu_filter) {
        return;
      }
      var xu_picks = xu_items.filter(function (xu_item) {
        if (xu_filter.catName && xu_itemCategory(xu_item) !== xu_filter.catName) {
          return false;
        }
        if (xu_filter.ways && xu_filter.ways.indexOf(xu_item.exchangeType) === -1) {
          return false;
        }
        return true;
      }).slice(0, 2);

      var xu_minis = xu_card.querySelectorAll('.xu_mini-goods');
      Array.prototype.forEach.call(xu_minis, function (xu_mini, xu_index) {
        var xu_img = xu_mini.querySelector('.xu_mini-img');
        var xu_price = xu_mini.querySelector('.xu_mini-price');
        var xu_pick = xu_picks[xu_index];
        if (xu_pick) {
          if (xu_img) {
            xu_img.setAttribute('src', xu_itemImage(xu_pick));
            xu_img.setAttribute('alt', xu_pick.title || '');
          }
          if (xu_price) {
            xu_price.textContent = xu_tradeLabel(xu_pick.exchangeType);
          }
        }
      });
    });
  }

  /**
   * 切换主题卡筛选（再次点击取消）
   * @param {string} xu_key 主题键
   */
  function xu_toggleTheme(xu_key) {
    if (!xu_themeFilter[xu_key]) {
      return;
    }
    xu_state.theme = xu_state.theme === xu_key ? '' : xu_key;
    xu_state.catId = null;
    xu_renderCategories();
    xu_renderThemes();
    xu_renderGoods();
    xu_saveFilter();
  }

  /**
   * 绑定主题卡点击与键盘操作
   */
  function xu_bindThemes() {
    var xu_group = xu_document.getElementById('xu_theme_group');
    if (!xu_group) {
      return;
    }
    xu_group.addEventListener('click', function (xu_event) {
      var xu_card = xu_event.target.closest('.xu_theme-card');
      if (!xu_card) {
        return;
      }
      xu_toggleTheme(xu_card.getAttribute('data-xu-theme'));
    });
    xu_group.addEventListener('keydown', function (xu_event) {
      if (xu_event.key !== 'Enter' && xu_event.key !== ' ') {
        return;
      }
      var xu_card = xu_event.target.closest('.xu_theme-card');
      if (!xu_card) {
        return;
      }
      xu_event.preventDefault();
      xu_toggleTheme(xu_card.getAttribute('data-xu-theme'));
    });
  }

  /* ==================== 商品过滤与渲染 ==================== */
  /**
   * 标签过滤
   * @param {object} xu_item 物品
   * @param {string} xu_tab 标签键
   * @returns {boolean}
   */
  function xu_matchTab(xu_item, xu_tab) {
    if (xu_tab === 'free') {
      return xu_isFree(xu_item.exchangeType);
    }
    if (xu_tab === 'swap') {
      return xu_item.exchangeType === '物物交换';
    }
    if (xu_tab === 'cheap') {
      return xu_item.exchangeType === '低价转让';
    }
    if (xu_tab.indexOf('cat:') === 0) {
      return xu_itemCategory(xu_item) === xu_tab.slice(4);
    }
    return true;
  }

  /**
   * 主题卡过滤
   * @param {object} xu_item 物品
   * @returns {boolean}
   */
  function xu_matchTheme(xu_item) {
    if (!xu_state.theme) {
      return true;
    }
    var xu_filter = xu_themeFilter[xu_state.theme];
    if (!xu_filter) {
      return true;
    }
    if (xu_filter.catName && xu_itemCategory(xu_item) !== xu_filter.catName) {
      return false;
    }
    if (xu_filter.ways && xu_filter.ways.indexOf(xu_item.exchangeType) === -1) {
      return false;
    }
    return true;
  }

  /**
   * 按分类 + 主题 + 标签 + 关键词过滤并排序
   * @returns {object[]}
   */
  function xu_filterItems() {
    var xu_list = xu_items.filter(function (xu_item) {
      if (xu_state.catId && Number(xu_item.categoryId) !== xu_state.catId) {
        return false;
      }
      if (!xu_matchTheme(xu_item)) {
        return false;
      }
      if (!xu_matchTab(xu_item, xu_state.tab)) {
        return false;
      }
      if (xu_state.kw) {
        var xu_text = [
          xu_item.title,
          xu_item.description,
          xu_item.location,
          xu_itemCategory(xu_item),
          (xu_item.tags || []).join(' ')
        ].join(' ').toLowerCase();
        if (xu_text.indexOf(xu_state.kw.toLowerCase()) === -1) {
          return false;
        }
      }
      return true;
    });

    if (xu_state.tab === 'near') {
      xu_list.sort(function (xu_a, xu_b) {
        return (Number(xu_a.distanceKm) || 0) - (Number(xu_b.distanceKm) || 0);
      });
    } else if (xu_state.tab === 'new') {
      xu_list.sort(function (xu_a, xu_b) {
        return new Date(xu_b.createdAt).getTime() - new Date(xu_a.createdAt).getTime();
      });
    }
    return xu_list;
  }

  /**
   * 生成单个商品卡
   * @param {object} xu_item 物品
   * @returns {string}
   */
  function xu_cardHtml(xu_item) {
    var xu_condition = xu_escape(xu_item.conditionLevel || '');
    var xu_category = xu_escape(xu_itemCategory(xu_item));
    var xu_condHtml = xu_condition && xu_category
      ? xu_condition + '<span class="xu_goods-sep">|</span>' + xu_category
      : (xu_condition || xu_category);

    var xu_priceHtml;
    if (xu_isFree(xu_item.exchangeType)) {
      xu_priceHtml = '<span class="xu_goods-price"><span class="xu_goods-unit">¥</span>0</span>' +
        '<span class="xu_goods-tag">免费送</span>';
    } else if (xu_item.exchangeType === '物物交换') {
      xu_priceHtml = '<span class="xu_goods-price xu_goods-price--text">可交换</span>';
    } else {
      xu_priceHtml = '<span class="xu_goods-price xu_goods-price--text">面议</span>';
    }

    var xu_wantCount = Number(xu_item.favoriteCount) || 0;
    var xu_wantText = xu_wantCount > 0 ? xu_wantCount + ' 人想要' : '新发布';

    return '' +
      '<a class="xu_goods-card" href="detail.html?id=' + encodeURIComponent(xu_item.id) + '" aria-label="' + xu_escape(xu_item.title) + '">' +
        '<img class="xu_goods-img" src="' + xu_escape(xu_itemImage(xu_item)) + '" alt="' + xu_escape(xu_item.title) + '" loading="lazy">' +
        '<span class="xu_goods-info">' +
          '<span class="xu_goods-title">' + xu_escape(xu_item.title) + '</span>' +
          '<span class="xu_goods-cond">' + xu_condHtml + '</span>' +
          '<span class="xu_goods-price-row">' +
            xu_priceHtml +
            '<span class="xu_goods-want">' + xu_escape(xu_wantText) + '</span>' +
          '</span>' +
          '<span class="xu_goods-seller">' +
            '<span class="xu_goods-seller-name">' + xu_escape(xu_item.ownerNickname || '校园同学') + '</span>' +
            '<span class="xu_goods-credit">校园认证</span>' +
          '</span>' +
          '<span class="xu_goods-place"><i class="xu_icon" aria-hidden="true">place</i><span>' + xu_escape(xu_item.location || '校内') + '</span></span>' +
        '</span>' +
      '</a>';
  }

  /**
   * 渲染商品信息流
   */
  function xu_renderGoods() {
    var xu_grid = xu_document.getElementById('xu_goods_grid');
    var xu_empty = xu_document.getElementById('xu_goods_empty');
    if (!xu_grid || !xu_empty) {
      return;
    }

    var xu_list = xu_filterItems();
    if (!xu_list.length) {
      xu_grid.innerHTML = '';
      xu_empty.textContent = xu_items.length
        ? '没有找到相关宝贝，换个分类或标签试试吧'
        : '暂时没有闲置物品，去发布第一条吧';
      xu_empty.classList.remove('xu_hide');
      return;
    }

    xu_empty.classList.add('xu_hide');
    xu_grid.innerHTML = xu_list.map(xu_cardHtml).join('');
    console.log('[xu_index] 信息流渲染完成：' + xu_list.length + ' 件', xu_state);
  }

  /**
   * 加载商品数据（含 favoriteCount）
   */
  function xu_loadItems() {
    xu_window.xu_api('/api/items?page=1&size=40').then(function (xu_data) {
      xu_items = xu_data && Array.isArray(xu_data.list) ? xu_data.list : [];
      console.log('[xu_index] 物品加载完成：', xu_items);
      xu_renderGoods();
      xu_renderThemeMinis();
    }).catch(function (xu_error) {
      console.error('[xu_index] 物品加载失败：', xu_error);
      var xu_grid = xu_document.getElementById('xu_goods_grid');
      var xu_empty = xu_document.getElementById('xu_goods_empty');
      if (xu_grid) {
        xu_grid.innerHTML = '';
      }
      if (xu_empty) {
        xu_empty.textContent = '物品加载失败，请稍后重试（' + (xu_error.message || '网络异常') + '）';
        xu_empty.classList.remove('xu_hide');
      }
    });
  }

  /**
   * 图片加载失败时回退到本地占位图
   * @param {HTMLElement} xu_box 容器
   */
  function xu_bindImageFallback(xu_box) {
    if (!xu_box) {
      return;
    }
    xu_box.addEventListener('error', function (xu_event) {
      var xu_img = xu_event.target;
      if (xu_img && xu_img.tagName === 'IMG' && xu_img.getAttribute('src') !== xu_fallbackImage) {
        xu_img.setAttribute('src', xu_fallbackImage);
      }
    }, true);
  }

  /* ==================== 最近筛选（localStorage） ==================== */
  /**
   * 保存最近筛选
   */
  function xu_saveFilter() {
    try {
      xu_window.localStorage.setItem(xu_filterKey, JSON.stringify({
        catId: xu_state.catId,
        theme: xu_state.theme,
        tab: xu_state.tab
      }));
    } catch (xu_error) {
      console.error('[xu_index] 保存最近筛选失败：', xu_error);
    }
  }

  /**
   * 恢复最近筛选
   */
  function xu_restoreFilter() {
    try {
      var xu_raw = xu_window.localStorage.getItem(xu_filterKey);
      if (!xu_raw) {
        return;
      }
      var xu_saved = JSON.parse(xu_raw);
      if (!xu_saved || typeof xu_saved !== 'object') {
        return;
      }
      if (xu_saved.theme && xu_themeFilter[xu_saved.theme]) {
        xu_state.theme = xu_saved.theme;
      }
      if (xu_saved.catId && Number(xu_saved.catId) > 0) {
        xu_state.catId = Number(xu_saved.catId);
      }
      if (xu_saved.tab && xu_validTabs.indexOf(xu_saved.tab) > -1) {
        xu_state.tab = xu_saved.tab;
      }
      if (xu_state.theme) {
        xu_state.catId = null;
      }
      console.log('[xu_index] 已恢复最近筛选：', xu_state);
    } catch (xu_error) {
      console.error('[xu_index] 恢复最近筛选失败：', xu_error);
    }
  }

  /* ==================== Banner canvas 粒子动画 ==================== */
  function xu_initCanvas() {
    var xu_canvas = xu_document.getElementById('xu_banner_canvas');
    var xu_banner = xu_document.getElementById('xu_big_banner');
    if (!xu_canvas || !xu_banner || !xu_canvas.getContext) {
      return;
    }

    var xu_ctx = xu_canvas.getContext('2d');
    var xu_reducedMotion = xu_window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var xu_colors = [
      'rgba(255, 230, 15, ',
      'rgba(255, 255, 255, ',
      'rgba(255, 255, 255, '
    ];
    var xu_width = 0;
    var xu_height = 0;
    var xu_dpr = 1;
    var xu_particles = [];
    var xu_mouse = { x: -9999, y: -9999, active: false };

    /**
     * 区间随机数
     * @param {number} xu_min 最小值
     * @param {number} xu_max 最大值
     * @returns {number}
     */
    function xu_randomBetween(xu_min, xu_max) {
      return Math.random() * (xu_max - xu_min) + xu_min;
    }

    /**
     * 创建粒子
     * @returns {object}
     */
    function xu_createParticle() {
      return {
        x: Math.random() * xu_width,
        y: Math.random() * xu_height,
        vx: xu_randomBetween(-0.22, 0.22),
        vy: xu_randomBetween(-0.22, 0.22),
        r: xu_randomBetween(0.8, 2.4),
        color: xu_colors[Math.floor(Math.random() * xu_colors.length)]
      };
    }

    /**
     * 按画布尺寸重建粒子
     */
    function xu_buildParticles() {
      var xu_count = Math.min(60, Math.max(18, Math.floor((xu_width * xu_height) / 12000)));
      var xu_i;
      xu_particles = [];
      for (xu_i = 0; xu_i < xu_count; xu_i += 1) {
        xu_particles.push(xu_createParticle());
      }
    }

    /**
     * 绘制一帧（连线 + 粒子）
     */
    function xu_drawFrame() {
      var xu_linkDistance = 104;
      var xu_i;
      var xu_j;

      xu_ctx.clearRect(0, 0, xu_width, xu_height);

      for (xu_i = 0; xu_i < xu_particles.length; xu_i += 1) {
        var xu_p = xu_particles[xu_i];
        for (xu_j = xu_i + 1; xu_j < xu_particles.length; xu_j += 1) {
          var xu_q = xu_particles[xu_j];
          var xu_dx = xu_p.x - xu_q.x;
          var xu_dy = xu_p.y - xu_q.y;
          var xu_distance = Math.sqrt(xu_dx * xu_dx + xu_dy * xu_dy);
          if (xu_distance < xu_linkDistance) {
            var xu_alpha = (1 - xu_distance / xu_linkDistance) * 0.22;
            xu_ctx.strokeStyle = 'rgba(255, 255, 255, ' + xu_alpha.toFixed(3) + ')';
            xu_ctx.lineWidth = 1;
            xu_ctx.beginPath();
            xu_ctx.moveTo(xu_p.x, xu_p.y);
            xu_ctx.lineTo(xu_q.x, xu_q.y);
            xu_ctx.stroke();
          }
        }
      }

      for (xu_i = 0; xu_i < xu_particles.length; xu_i += 1) {
        var xu_dot = xu_particles[xu_i];
        xu_ctx.beginPath();
        xu_ctx.fillStyle = xu_dot.color + '0.7)';
        xu_ctx.arc(xu_dot.x, xu_dot.y, xu_dot.r, 0, Math.PI * 2);
        xu_ctx.fill();
      }
    }

    /**
     * 更新粒子位置并请求下一帧
     */
    function xu_step() {
      var xu_i;
      for (xu_i = 0; xu_i < xu_particles.length; xu_i += 1) {
        var xu_p = xu_particles[xu_i];
        xu_p.x += xu_p.vx;
        xu_p.y += xu_p.vy;

        if (xu_p.x < -12) {
          xu_p.x = xu_width + 12;
        } else if (xu_p.x > xu_width + 12) {
          xu_p.x = -12;
        }
        if (xu_p.y < -12) {
          xu_p.y = xu_height + 12;
        } else if (xu_p.y > xu_height + 12) {
          xu_p.y = -12;
        }

        if (xu_mouse.active) {
          var xu_dx = xu_p.x - xu_mouse.x;
          var xu_dy = xu_p.y - xu_mouse.y;
          var xu_distance = Math.sqrt(xu_dx * xu_dx + xu_dy * xu_dy);
          if (xu_distance < 96 && xu_distance > 0.1) {
            var xu_force = ((96 - xu_distance) / 96) * 0.5;
            xu_p.x += (xu_dx / xu_distance) * xu_force;
            xu_p.y += (xu_dy / xu_distance) * xu_force;
          }
        }
      }

      xu_drawFrame();
      xu_window.requestAnimationFrame(xu_step);
    }

    /**
     * 同步画布尺寸与像素比
     */
    function xu_resizeCanvas() {
      xu_dpr = Math.min(xu_window.devicePixelRatio || 1, 2);
      xu_width = xu_banner.clientWidth;
      xu_height = xu_banner.clientHeight;
      if (!xu_width || !xu_height) {
        return;
      }
      xu_canvas.width = Math.floor(xu_width * xu_dpr);
      xu_canvas.height = Math.floor(xu_height * xu_dpr);
      xu_canvas.style.width = xu_width + 'px';
      xu_canvas.style.height = xu_height + 'px';
      xu_ctx.setTransform(xu_dpr, 0, 0, xu_dpr, 0, 0);
      xu_buildParticles();
      xu_drawFrame();
    }

    xu_banner.addEventListener('pointermove', function (xu_event) {
      var xu_rect = xu_banner.getBoundingClientRect();
      xu_mouse.x = xu_event.clientX - xu_rect.left;
      xu_mouse.y = xu_event.clientY - xu_rect.top;
      xu_mouse.active = true;
    });

    xu_banner.addEventListener('pointerleave', function () {
      xu_mouse.active = false;
      xu_mouse.x = -9999;
      xu_mouse.y = -9999;
    });

    xu_window.addEventListener('resize', xu_resizeCanvas);
    xu_resizeCanvas();

    if (!xu_reducedMotion) {
      xu_window.requestAnimationFrame(xu_step);
    }
  }

  /* ==================== 右侧悬浮工具栏 ==================== */
  function xu_bindFloatTool() {
    var xu_msg = xu_document.getElementById('xu_float_msg');
    var xu_token = '';
    try {
      xu_token = xu_window.localStorage.getItem(xu_tokenKey) || '';
    } catch (xu_error) {
      console.error('[xu_index] 读取登录状态失败：', xu_error);
    }
    if (xu_msg) {
      xu_msg.setAttribute('href', xu_token ? 'profile.html' : 'login.html');
    }

    var xu_top = xu_document.getElementById('xu_float_top');
    if (xu_top) {
      xu_top.addEventListener('click', function () {
        xu_window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ==================== 初始化 ==================== */
  xu_restoreFilter();
  xu_renderCategories();
  xu_renderTabs();
  xu_renderThemes();
  xu_bindCategories();
  xu_bindTabs();
  xu_bindThemes();
  xu_bindFloatTool();
  xu_bindImageFallback(xu_document.getElementById('xu_goods_grid'));
  xu_bindImageFallback(xu_document.getElementById('xu_theme_group'));
  xu_initCanvas();
  xu_loadCategories();
  xu_loadItems();

  console.log('[xu_index] 首页初始化完成');
})(window, document);
