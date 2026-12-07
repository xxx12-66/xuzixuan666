// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_canvas = document.getElementById('xu_canvas');
  var xu_pageCountLabel = document.getElementById('xu_page_count');
  var xu_recentItemsKey = 'xu_recent_items';
  var xu_recentMatchesKey = 'xu_recent_matches';
  var xu_fallbackImage = '/images/item-other.svg';
  var xu_categoryIconMap = {
    '数码': 'devices',
    '书籍': 'menu_book',
    '衣物': 'checkroom',
    '生活用品': 'home',
    '运动户外': 'sports_soccer',
    '其他': 'category'
  };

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
   * 读取物品图片地址
   * @param {object} xu_item 物品对象
   * @returns {string}
   */
  function xu_itemImage(xu_item) {
    return (xu_item && xu_item.imagePath) || xu_fallbackImage;
  }

  /**
   * 更新导航区页面数量
   */
  function xu_updatePageCount() {
    var xu_cards = document.querySelectorAll('.xu_nav .xu_card');
    if (xu_pageCountLabel) {
      xu_pageCountLabel.textContent = '共 ' + xu_cards.length + ' 个页面';
    }
  }

  /* ==================== 画布背景动画 ==================== */
  function xu_initCanvas() {
    if (!xu_canvas || !xu_canvas.getContext) {
      return;
    }

    var xu_ctx = xu_canvas.getContext('2d');
    var xu_reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var xu_colors = [
      'rgba(245, 196, 0, ',
      'rgba(26, 26, 26, ',
      'rgba(255, 159, 67, '
    ];
    var xu_width = 0;
    var xu_height = 0;
    var xu_dpr = 1;
    var xu_particles = [];
    var xu_mouse = { x: -9999, y: -9999, active: false };

    /**
     * 生成区间随机数
     * @param {number} xu_min 最小值
     * @param {number} xu_max 最大值
     * @returns {number}
     */
    function xu_randomBetween(xu_min, xu_max) {
      return Math.random() * (xu_max - xu_min) + xu_min;
    }

    /**
     * 创建一个背景粒子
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
     * 按画布尺寸重建粒子集合
     */
    function xu_buildParticles() {
      var xu_count = Math.min(120, Math.max(36, Math.floor((xu_width * xu_height) / 18000)));
      var xu_i;
      xu_particles = [];
      for (xu_i = 0; xu_i < xu_count; xu_i += 1) {
        xu_particles.push(xu_createParticle());
      }
    }

    /**
     * 绘制一帧：连线 + 粒子
     */
    function xu_drawFrame() {
      var xu_linkDistance = 132;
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
            xu_ctx.strokeStyle = 'rgba(245, 196, 0, ' + xu_alpha.toFixed(3) + ')';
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
        xu_ctx.fillStyle = xu_dot.color + '0.72)';
        xu_ctx.arc(xu_dot.x, xu_dot.y, xu_dot.r, 0, Math.PI * 2);
        xu_ctx.fill();
      }
    }

    /**
     * 更新粒子位置并绘制，随后请求下一帧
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
          if (xu_distance < 120 && xu_distance > 0.1) {
            var xu_force = ((120 - xu_distance) / 120) * 0.55;
            xu_p.x += (xu_dx / xu_distance) * xu_force;
            xu_p.y += (xu_dy / xu_distance) * xu_force;
          }
        }
      }

      xu_drawFrame();
      window.requestAnimationFrame(xu_step);
    }

    /**
     * 同步画布尺寸与设备像素比
     */
    function xu_resizeCanvas() {
      xu_dpr = Math.min(window.devicePixelRatio || 1, 2);
      xu_width = window.innerWidth;
      xu_height = window.innerHeight;
      xu_canvas.width = Math.floor(xu_width * xu_dpr);
      xu_canvas.height = Math.floor(xu_height * xu_dpr);
      xu_canvas.style.width = xu_width + 'px';
      xu_canvas.style.height = xu_height + 'px';
      xu_ctx.setTransform(xu_dpr, 0, 0, xu_dpr, 0, 0);
      xu_buildParticles();
      xu_drawFrame();
    }

    window.addEventListener('resize', xu_resizeCanvas);

    window.addEventListener('pointermove', function (xu_event) {
      xu_mouse.x = xu_event.clientX;
      xu_mouse.y = xu_event.clientY;
      xu_mouse.active = true;
    });

    window.addEventListener('pointerleave', function () {
      xu_mouse.active = false;
      xu_mouse.x = -9999;
      xu_mouse.y = -9999;
    });

    xu_resizeCanvas();

    if (!xu_reducedMotion) {
      window.requestAnimationFrame(xu_step);
    }
  }

  /* ==================== 轮播 ==================== */
  function xu_initBanner() {
    var xu_banner = document.getElementById('xu_banner');
    var xu_track = document.getElementById('xu_banner_track');
    var xu_dotsBox = document.getElementById('xu_banner_dots');
    var xu_prev = document.getElementById('xu_banner_prev');
    var xu_next = document.getElementById('xu_banner_next');
    if (!xu_banner || !xu_track || !xu_dotsBox) {
      return;
    }

    var xu_slides = xu_track.querySelectorAll('.xu_banner-slide');
    var xu_total = xu_slides.length;
    var xu_index = 0;
    var xu_timer = 0;
    var xu_autoDelay = 4200;
    var xu_touchStartX = 0;
    var xu_touchStartY = 0;

    if (xu_total < 2) {
      if (xu_prev) {
        xu_prev.classList.add('xu_hide');
      }
      if (xu_next) {
        xu_next.classList.add('xu_hide');
      }
      return;
    }

    /**
     * 重新绘制指示点
     */
    function xu_buildDots() {
      xu_dotsBox.innerHTML = '';
      for (var xu_i = 0; xu_i < xu_total; xu_i += 1) {
        var xu_dotBtn = document.createElement('button');
        xu_dotBtn.type = 'button';
        xu_dotBtn.className = 'xu_banner-dot';
        xu_dotBtn.setAttribute('role', 'tab');
        xu_dotBtn.setAttribute('aria-label', '第 ' + (xu_i + 1) + ' 张');
        xu_dotBtn.setAttribute('data-xu-index', String(xu_i));
        xu_dotBtn.addEventListener('click', function (xu_event) {
          var xu_targetIndex = Number(xu_event.currentTarget.getAttribute('data-xu-index'));
          xu_goTo(xu_targetIndex, true);
        });
        xu_dotsBox.appendChild(xu_dotBtn);
      }
    }

    /**
     * 切换轮播到指定下标
     * @param {number} xu_target 目标下标
     * @param {boolean} xu_manual 是否手动切换
     */
    function xu_goTo(xu_target, xu_manual) {
      xu_index = (xu_target + xu_total) % xu_total;
      xu_track.style.transform = 'translateX(' + (-xu_index * 100) + '%)';
      var xu_dots = xu_dotsBox.querySelectorAll('.xu_banner-dot');
      Array.prototype.forEach.call(xu_dots, function (xu_dot, xu_dotIndex) {
        xu_dot.classList.toggle('xu_banner-dot--active', xu_dotIndex === xu_index);
        xu_dot.setAttribute('aria-selected', xu_dotIndex === xu_index ? 'true' : 'false');
      });
      if (xu_manual) {
        xu_restartAuto();
      }
    }

    /**
     * 启动自动播放
     */
    function xu_startAuto() {
      xu_stopAuto();
      xu_timer = window.setInterval(function () {
        xu_goTo(xu_index + 1, false);
      }, xu_autoDelay);
    }

    /**
     * 停止自动播放
     */
    function xu_stopAuto() {
      if (xu_timer) {
        window.clearInterval(xu_timer);
        xu_timer = 0;
      }
    }

    /**
     * 重新计时自动播放
     */
    function xu_restartAuto() {
      xu_startAuto();
    }

    if (xu_prev) {
      xu_prev.addEventListener('click', function () {
        xu_goTo(xu_index - 1, true);
      });
    }
    if (xu_next) {
      xu_next.addEventListener('click', function () {
        xu_goTo(xu_index + 1, true);
      });
    }

    xu_banner.addEventListener('touchstart', function (xu_event) {
      if (!xu_event.touches || !xu_event.touches.length) {
        return;
      }
      xu_touchStartX = xu_event.touches[0].clientX;
      xu_touchStartY = xu_event.touches[0].clientY;
      xu_stopAuto();
    }, { passive: true });

    xu_banner.addEventListener('touchend', function (xu_event) {
      if (!xu_event.changedTouches || !xu_event.changedTouches.length) {
        xu_startAuto();
        return;
      }
      var xu_dx = xu_event.changedTouches[0].clientX - xu_touchStartX;
      var xu_dy = xu_event.changedTouches[0].clientY - xu_touchStartY;
      if (Math.abs(xu_dx) > 40 && Math.abs(xu_dx) > Math.abs(xu_dy)) {
        xu_goTo(xu_dx < 0 ? xu_index + 1 : xu_index - 1, true);
      } else {
        xu_startAuto();
      }
    }, { passive: true });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        xu_stopAuto();
      } else {
        xu_startAuto();
      }
    });

    xu_buildDots();
    xu_goTo(0, false);
    xu_startAuto();
    console.log('[xu_index] 轮播初始化完成，共 ' + xu_total + ' 张');
  }

  /* ==================== 分类 ==================== */
  function xu_loadCategories() {
    var xu_grid = document.getElementById('xu_cat_grid');
    var xu_status = document.getElementById('xu_cat_status');
    if (!xu_grid || !xu_status) {
      return;
    }

    var xu_skeleton = '';
    for (var xu_i = 0; xu_i < 6; xu_i += 1) {
      xu_skeleton += '<div class="xu_cat-skeleton"></div>';
    }
    xu_grid.innerHTML = xu_skeleton;
    xu_status.classList.add('xu_hide');

    window.xu_api('/api/categories').then(function (xu_list) {
      var xu_categories = Array.isArray(xu_list) ? xu_list.slice(0, 6) : [];
      if (!xu_categories.length) {
        xu_grid.innerHTML = '';
        xu_status.textContent = '暂无分类数据';
        xu_status.className = 'xu_status xu_status--info';
        return;
      }

      xu_grid.innerHTML = xu_categories.map(function (xu_category) {
        var xu_iconName = xu_categoryIconMap[xu_category.name] || 'inventory_2';
        return '' +
          '<a class="xu_cat-item" href="list.html?categoryId=' + encodeURIComponent(xu_category.id) + '">' +
            '<span class="xu_cat-icon"><i class="xu_icon xu_icon--lg" aria-hidden="true">' + xu_iconName + '</i></span>' +
            '<span class="xu_cat-name">' + xu_escape(xu_category.name) + '</span>' +
            '<span class="xu_cat-count">' + xu_escape(xu_category.itemCount) + ' 件</span>' +
          '</a>';
      }).join('');

      console.log('[xu_index] 分类加载完成：', xu_categories);
    }).catch(function (xu_error) {
      console.error('[xu_index] 分类加载失败：', xu_error);
      xu_grid.innerHTML = '';
      xu_status.textContent = '分类加载失败，请稍后重试（' + (xu_error.message || '网络异常') + '）';
      xu_status.className = 'xu_status xu_status--error';
    });
  }

  /* ==================== 猜你喜欢 ==================== */
  function xu_loadRecommend() {
    var xu_grid = document.getElementById('xu_recommend_grid');
    var xu_status = document.getElementById('xu_recommend_status');
    if (!xu_grid || !xu_status) {
      return;
    }

    xu_status.classList.remove('xu_hide');
    xu_status.className = 'xu_status xu_status--info';
    xu_status.textContent = '正在加载推荐物品…';

    window.xu_api('/api/items?page=1&size=8').then(function (xu_data) {
      var xu_list = xu_data && Array.isArray(xu_data.list) ? xu_data.list : [];
      if (!xu_list.length) {
        xu_grid.innerHTML = '';
        xu_status.textContent = '暂无推荐物品，去列表页看看吧。';
        xu_status.className = 'xu_status xu_status--info';
        return;
      }

      xu_status.classList.add('xu_hide');
      xu_grid.innerHTML = xu_list.map(function (xu_item) {
        return '' +
          '<a class="xu_item-card" href="detail.html?id=' + encodeURIComponent(xu_item.id) + '">' +
            '<span class="xu_item-cover">' +
              '<img src="' + xu_escape(xu_itemImage(xu_item)) + '" alt="' + xu_escape(xu_item.title) + '" loading="lazy" data-xu-fallback="1">' +
            '</span>' +
            '<span class="xu_item-body">' +
              '<span class="xu_item-title">' + xu_escape(xu_item.title) + '</span>' +
              '<span class="xu_item-tags">' +
                '<span class="xu_tag xu_tag--primary">' + xu_escape(xu_item.conditionLevel) + '</span>' +
                '<span class="xu_tag">' + xu_escape(xu_item.exchangeType) + '</span>' +
              '</span>' +
              '<span class="xu_item-meta">' +
                '<span>' + xu_escape(xu_item.categoryName) + '</span>' +
                '<span class="xu_item-place"><i class="xu_icon xu_icon--sm" aria-hidden="true">place</i>' + xu_escape(xu_item.distanceKm) + 'km</span>' +
              '</span>' +
            '</span>' +
          '</a>';
      }).join('');

      xu_bindImageFallback(xu_grid);
      console.log('[xu_index] 推荐物品加载完成：', xu_list);
    }).catch(function (xu_error) {
      console.error('[xu_index] 推荐物品加载失败：', xu_error);
      xu_grid.innerHTML = '';
      xu_status.className = 'xu_status xu_status--error';
      xu_status.textContent = '推荐物品加载失败：' + (xu_error.message || '网络异常');
    });
  }

  /**
   * 图片加载失败时替换为本地占位图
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

  /* ==================== 本地存储 ==================== */
  /**
   * 读取本地数组
   * @param {string} xu_key 存储键
   * @returns {Array}
   */
  function xu_readStore(xu_key) {
    try {
      var xu_raw = window.localStorage.getItem(xu_key);
      var xu_parsed = xu_raw ? JSON.parse(xu_raw) : [];
      return Array.isArray(xu_parsed) ? xu_parsed : [];
    } catch (xu_error) {
      console.error('[xu_index] 读取本地记录失败：' + xu_key, xu_error);
      return [];
    }
  }

  /**
   * 清空本地记录
   * @param {string} xu_key 存储键
   */
  function xu_clearStore(xu_key) {
    try {
      window.localStorage.removeItem(xu_key);
    } catch (xu_error) {
      console.error('[xu_index] 清空本地记录失败：' + xu_key, xu_error);
    }
  }

  /**
   * 渲染最近浏览记录
   */
  function xu_renderRecentItems() {
    var xu_listNode = document.getElementById('xu_recent_items_list');
    var xu_empty = document.getElementById('xu_recent_items_empty');
    if (!xu_listNode || !xu_empty) {
      return;
    }

    var xu_records = xu_readStore(xu_recentItemsKey).filter(function (xu_record) {
      return xu_record && xu_record.id;
    }).slice(0, 6);
    if (!xu_records.length) {
      xu_listNode.innerHTML = '';
      xu_empty.classList.remove('xu_hide');
      return;
    }

    xu_empty.classList.add('xu_hide');
    xu_listNode.innerHTML = xu_records.map(function (xu_record) {
      return '' +
        '<li>' +
          '<a class="xu_recent-item" href="detail.html?id=' + encodeURIComponent(xu_record.id) + '">' +
            '<img class="xu_recent-thumb" src="' + xu_escape(xu_record.imagePath || xu_fallbackImage) + '" alt="' + xu_escape(xu_record.title) + '" loading="lazy" data-xu-fallback="1">' +
            '<span class="xu_recent-info">' +
              '<span class="xu_recent-title">' + xu_escape(xu_record.title) + '</span>' +
              '<span class="xu_recent-meta">' +
                '<span>' + xu_escape(xu_record.conditionLevel || '') + '</span>' +
                '<span>' + (xu_record.distanceKm !== undefined ? xu_escape(xu_record.distanceKm) + 'km' : '') + '</span>' +
              '</span>' +
            '</span>' +
            '<i class="xu_icon xu_recent-arrow" aria-hidden="true">chevron_right</i>' +
          '</a>' +
        '</li>';
    }).join('');

    xu_bindImageFallback(xu_listNode);
  }

  /**
   * 渲染最近匹配记录
   */
  function xu_renderRecentMatches() {
    var xu_listNode = document.getElementById('xu_recent_matches_list');
    var xu_empty = document.getElementById('xu_recent_matches_empty');
    if (!xu_listNode || !xu_empty) {
      return;
    }

    var xu_records = xu_readStore(xu_recentMatchesKey).slice(0, 6);
    if (!xu_records.length) {
      xu_listNode.innerHTML = '';
      xu_empty.classList.remove('xu_hide');
      return;
    }

    xu_empty.classList.add('xu_hide');
    xu_listNode.innerHTML = xu_records.map(function (xu_record) {
      var xu_title = xu_record.title || xu_record.resultItemTitle || '匹配记录';
      var xu_image = xu_record.imagePath || xu_record.resultItemImagePath || xu_fallbackImage;
      var xu_linkId = xu_record.resultItemId || xu_record.itemId || (xu_record.title ? xu_record.id : '');
      var xu_meta = xu_record.matchScore !== undefined
        ? '匹配度 ' + xu_record.matchScore
        : (xu_record.conditionLevel || '');
      var xu_inner = '' +
        '<img class="xu_recent-thumb" src="' + xu_escape(xu_image) + '" alt="' + xu_escape(xu_title) + '" loading="lazy" data-xu-fallback="1">' +
        '<span class="xu_recent-info">' +
          '<span class="xu_recent-title">' + xu_escape(xu_title) + '</span>' +
          '<span class="xu_recent-meta"><span>' + xu_escape(xu_meta) + '</span></span>' +
        '</span>' +
        (xu_linkId ? '<i class="xu_icon xu_recent-arrow" aria-hidden="true">chevron_right</i>' : '');

      if (xu_linkId) {
        return '<li><a class="xu_recent-item" href="detail.html?id=' + encodeURIComponent(xu_linkId) + '">' + xu_inner + '</a></li>';
      }
      return '<li><div class="xu_recent-item">' + xu_inner + '</div></li>';
    }).join('');

    xu_bindImageFallback(xu_listNode);
  }

  /**
   * 绑定清空按钮
   */
  function xu_bindClearButtons() {
    var xu_itemsClear = document.getElementById('xu_recent_items_clear');
    var xu_matchesClear = document.getElementById('xu_recent_matches_clear');

    if (xu_itemsClear) {
      xu_itemsClear.addEventListener('click', function () {
        xu_clearStore(xu_recentItemsKey);
        xu_renderRecentItems();
        if (window.xu_toast) {
          window.xu_toast('已清空最近浏览', 'success');
        }
      });
    }

    if (xu_matchesClear) {
      xu_matchesClear.addEventListener('click', function () {
        xu_clearStore(xu_recentMatchesKey);
        xu_renderRecentMatches();
        if (window.xu_toast) {
          window.xu_toast('已清空最近匹配', 'success');
        }
      });
    }
  }

  /* ==================== 初始化 ==================== */
  xu_initCanvas();
  xu_updatePageCount();
  xu_initBanner();
  xu_loadCategories();
  xu_loadRecommend();
  xu_renderRecentItems();
  xu_renderRecentMatches();
  xu_bindClearButtons();

  window.addEventListener('pageshow', function () {
    xu_renderRecentItems();
    xu_renderRecentMatches();
  });

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('index');
  }

  console.log('[xu_index] 首页初始化完成，页面导航共 ' + document.querySelectorAll('.xu_nav .xu_card').length + ' 个入口');
})();
