// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  if (!window.xu_requireLogin()) {
    console.warn('[xu_profile] 未登录，已跳转登录页');
    return;
  }

  /* ========== 用户信息 ========== */
  var xu_user = xu_getUser();

  /**
   * 本地没有用户信息时，从 JWT 载荷中解析兜底信息
   * @returns {object|null}
   */
  function xu_profDecodeToken() {
    var xu_token = xu_getToken();
    if (!xu_token) {
      return null;
    }
    var xu_parts = xu_token.split('.');
    if (xu_parts.length < 2) {
      return null;
    }
    try {
      var xu_base = xu_parts[1].replace(/-/g, '+').replace(/_/g, '/');
      while (xu_base.length % 4 !== 0) {
        xu_base += '=';
      }
      var xu_json = decodeURIComponent(window.atob(xu_base).split('').map(function (xu_char) {
        return '%' + ('00' + xu_char.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(xu_json);
    } catch (xu_error) {
      console.error('[xu_profile] token 解析失败：', xu_error);
      return null;
    }
  }

  if (!xu_user) {
    var xu_payload = xu_profDecodeToken();
    if (xu_payload) {
      xu_user = {
        id: xu_payload.id,
        username: xu_payload.username,
        nickname: xu_payload.nickname,
        role: xu_payload.role
      };
      console.warn('[xu_profile] 本地用户信息缺失，已从 token 兜底解析');
    }
  }
  xu_user = xu_user || {};

  var xu_isAdmin = xu_user.role === 'admin';

  /**
   * 渲染账号信息卡片
   */
  function xu_profRenderUser() {
    var xu_avatar = document.getElementById('xu_prof_avatar');
    var xu_nickname = document.getElementById('xu_prof_nickname');
    var xu_account = document.getElementById('xu_prof_account');
    var xu_role = document.getElementById('xu_prof_role');

    if (xu_avatar) {
      xu_avatar.src = xu_user.avatar || 'images/avatar-default.svg';
    }
    if (xu_nickname) {
      xu_nickname.textContent = xu_user.nickname || xu_user.username || '校园用户';
    }
    if (xu_account) {
      xu_account.textContent = '@' + (xu_user.username || 'unknown');
    }
    if (xu_role) {
      xu_role.textContent = xu_isAdmin ? '管理员' : '普通用户';
      xu_role.className = 'xu_tag ' + (xu_isAdmin ? 'xu_tag--dark' : 'xu_tag--primary');
    }
    console.log('[xu_profile] 当前用户：', xu_user);
  }

  /* ========== 管理端入口 ========== */
  var xu_adminUrl = window.location.origin + '/admin/index.html';
  var xu_adminUrlEl = document.getElementById('xu_prof_admin_url');
  var xu_copyBtn = document.getElementById('xu_prof_copy');
  var xu_enterBtn = document.getElementById('xu_prof_admin_enter');

  if (xu_adminUrlEl) {
    xu_adminUrlEl.textContent = xu_adminUrl;
  }

  /**
   * 旧浏览器复制兜底方案
   * @param {string} xu_text 待复制文本
   * @returns {boolean}
   */
  function xu_profLegacyCopy(xu_text) {
    var xu_area = document.createElement('textarea');
    xu_area.value = xu_text;
    xu_area.setAttribute('readonly', 'readonly');
    xu_area.style.position = 'fixed';
    xu_area.style.top = '-9999px';
    document.body.appendChild(xu_area);
    xu_area.select();
    var xu_ok = false;
    try {
      xu_ok = document.execCommand('copy');
    } catch (xu_error) {
      console.error('[xu_profile] 复制失败：', xu_error);
    }
    document.body.removeChild(xu_area);
    return xu_ok;
  }

  if (xu_copyBtn) {
    xu_copyBtn.addEventListener('click', function () {
      /**
       * 复制成功提示
       */
      function xu_copyOk() {
        xu_toast('管理端地址已复制', 'success');
        console.log('[xu_profile] 已复制管理端地址：' + xu_adminUrl);
      }

      /**
       * 复制失败提示
       */
      function xu_copyFail() {
        xu_toast('复制失败，请长按地址手动复制', 'error');
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(xu_adminUrl).then(xu_copyOk).catch(function () {
          if (xu_profLegacyCopy(xu_adminUrl)) {
            xu_copyOk();
          } else {
            xu_copyFail();
          }
        });
      } else if (xu_profLegacyCopy(xu_adminUrl)) {
        xu_copyOk();
      } else {
        xu_copyFail();
      }
    });
  }

  if (xu_enterBtn) {
    xu_enterBtn.addEventListener('click', function () {
      if (xu_isAdmin) {
        console.log('[xu_profile] 管理员进入管理端：' + xu_adminUrl);
        window.location.href = 'admin/index.html';
        return;
      }
      console.warn('[xu_profile] 非管理员尝试进入管理端');
      xu_toast('请使用管理员账号登录', 'error');
      window.setTimeout(function () {
        window.location.href = 'login.html?redirect=' + encodeURIComponent('admin/index.html');
      }, 1000);
    });
  }

  /* ========== 退出登录 ========== */
  var xu_logoutBtn = document.getElementById('xu_prof_logout');
  if (xu_logoutBtn) {
    xu_logoutBtn.addEventListener('click', function () {
      xu_clearToken();
      xu_clearUser();
      console.log('[xu_profile] 已退出登录');
      xu_toast('已退出登录', 'success', 1200);
      window.setTimeout(function () {
        window.location.href = 'login.html';
      }, 420);
    });
  }

  /* ========== 数据列表 ========== */
  var xu_profUrlMap = {
    items: '/api/user/items',
    matches: '/api/user/matches',
    favorites: '/api/user/favorites'
  };

  var xu_profState = {
    items: { page: 1, size: 10, total: 0, loadedCount: 0, hasMore: true, loading: false, loaded: false },
    matches: { page: 1, size: 10, total: 0, loadedCount: 0, hasMore: true, loading: false, loaded: false },
    favorites: { page: 1, size: 10, total: 0, loadedCount: 0, hasMore: true, loading: false, loaded: false }
  };

  /**
   * HTML 转义
   * @param {*} xu_value 原始值
   * @returns {string}
   */
  function xu_profEsc(xu_value) {
    return String(xu_value === null || xu_value === undefined ? '' : xu_value).replace(/[&<>"']/g, function (xu_char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[xu_char];
    });
  }

  /**
   * 获取页面元素
   * @param {string} xu_suffix 元素后缀
   * @returns {HTMLElement|null}
   */
  function xu_profEl(xu_suffix) {
    return document.getElementById('xu_prof_' + xu_suffix);
  }

  /**
   * 更新统计数字
   * @param {string} xu_tab 标签
   * @param {number} xu_total 总数
   */
  function xu_profUpdateCount(xu_tab, xu_total) {
    var xu_node = xu_profEl('count_' + xu_tab);
    if (xu_node) {
      xu_node.textContent = String(xu_total);
    }
  }

  /**
   * 渲染物品卡片
   * @param {object} xu_item 物品
   * @param {boolean} xu_removable 是否显示取消收藏按钮
   * @returns {string}
   */
  function xu_profRenderItem(xu_item, xu_removable) {
    var xu_tags = Array.isArray(xu_item.tags) ? xu_item.tags.slice(0, 3) : [];
    var xu_tagHtml = xu_tags.map(function (xu_tag) {
      return '<span class="xu_tag">' + xu_profEsc(xu_tag) + '</span>';
    }).join('');
    var xu_meta = [xu_item.categoryName, xu_item.conditionLevel, xu_item.exchangeType].filter(function (xu_part) {
      return !!xu_part;
    }).join(' · ');
    var xu_distance = Number(xu_item.distanceKm);
    var xu_distanceText = Number.isFinite(xu_distance) ? xu_distance + ' km' : '距离未知';
    var xu_button = xu_removable
      ? '<button class="xu_prof_remove" type="button" data-xu-remove="' + xu_profEsc(xu_item.id) + '">' +
        '<i class="xu_icon xu_icon--sm" aria-hidden="true">bookmark_remove</i>取消收藏</button>'
      : '';

    return '<article class="xu_prof_item" data-xu-item="' + xu_profEsc(xu_item.id) + '">' +
      '<a class="xu_prof_item-link" href="detail.html?id=' + encodeURIComponent(xu_item.id) + '">' +
      '<img class="xu_prof_item-img" src="' + xu_profEsc(xu_item.imagePath || 'images/item-other.svg') +
      '" alt="' + xu_profEsc(xu_item.title) + '" loading="lazy">' +
      '<div class="xu_prof_item-body">' +
      '<h3 class="xu_prof_item-title">' + xu_profEsc(xu_item.title) + '</h3>' +
      (xu_meta ? '<p class="xu_prof_item-meta">' + xu_profEsc(xu_meta) + '</p>' : '') +
      '<p class="xu_prof_item-meta"><i class="xu_icon xu_icon--sm" aria-hidden="true">place</i>' +
      xu_profEsc(xu_item.location || '校内') + ' · ' + xu_profEsc(xu_distanceText) + '</p>' +
      '<p class="xu_prof_item-meta"><i class="xu_icon xu_icon--sm" aria-hidden="true">schedule</i>' +
      xu_profEsc(xu_formatTime(xu_item.createdAt)) + '</p>' +
      (xu_tagHtml ? '<div class="xu_prof_item-tags">' + xu_tagHtml + '</div>' : '') +
      '</div>' +
      '</a>' +
      xu_button +
      '</article>';
  }

  /**
   * 渲染匹配记录卡片
   * @param {object} xu_record 匹配记录
   * @returns {string}
   */
  function xu_profRenderMatch(xu_record) {
    var xu_score = Math.max(0, Math.min(100, Math.round(Number(xu_record.matchScore) || 0)));
    var xu_title = xu_record.resultItemTitle || '匹配物品已下架';
    var xu_status = xu_record.status === 'failed' ? '匹配失败' : '匹配成功';
    var xu_demandTags = xu_record.demandFeatures && Array.isArray(xu_record.demandFeatures.tags)
      ? xu_record.demandFeatures.tags
      : [];
    var xu_tagHtml = xu_demandTags.slice(0, 5).map(function (xu_tag) {
      return '<span class="xu_tag xu_tag--outline">' + xu_profEsc(xu_tag) + '</span>';
    }).join('');
    var xu_explanation = String(xu_record.llmExplanation || '').trim();
    if (xu_explanation.length > 140) {
      xu_explanation = xu_explanation.slice(0, 140) + '…';
    }
    var xu_link = xu_record.resultItemId
      ? '<a class="xu_btn xu_btn--ghost xu_btn--sm xu_prof_match-link" href="detail.html?id=' +
        encodeURIComponent(xu_record.resultItemId) + '">查看匹配物品</a>'
      : '';

    return '<article class="xu_prof_match">' +
      '<div class="xu_prof_match-head">' +
      '<span class="xu_prof_score">' + xu_score + '%</span>' +
      '<h3 class="xu_prof_match-title">' + xu_profEsc(xu_title) + '</h3>' +
      '</div>' +
      '<div class="xu_prof_score-track"><span style="width:' + xu_score + '%"></span></div>' +
      (xu_explanation ? '<p class="xu_prof_match-llm">' + xu_profEsc(xu_explanation) + '</p>' : '') +
      (xu_tagHtml ? '<div class="xu_prof_match-tags">' + xu_tagHtml + '</div>' : '') +
      xu_link +
      '<p class="xu_prof_match-foot">' + xu_profEsc(xu_formatTime(xu_record.createdAt)) + ' · ' + xu_status + '</p>' +
      '</article>';
  }

  /**
   * 加载某个标签页数据
   * @param {string} xu_tab 标签
   * @param {boolean} xu_reset 是否重置
   */
  function xu_profLoad(xu_tab, xu_reset) {
    var xu_state = xu_profState[xu_tab];
    var xu_listEl = xu_profEl('list_' + xu_tab);
    var xu_emptyEl = xu_profEl('empty_' + xu_tab);
    var xu_errorEl = xu_profEl('error_' + xu_tab);
    var xu_moreEl = xu_profEl('more_' + xu_tab);
    if (!xu_state || !xu_listEl) {
      return;
    }
    if (xu_state.loading) {
      return;
    }

    if (xu_reset) {
      xu_state.page = 1;
      xu_state.total = 0;
      xu_state.loadedCount = 0;
      xu_state.hasMore = true;
      xu_state.loaded = false;
      xu_listEl.innerHTML = '';
      if (xu_emptyEl) {
        xu_emptyEl.hidden = true;
      }
      if (xu_errorEl) {
        xu_errorEl.hidden = true;
      }
    }
    if (!xu_state.hasMore) {
      return;
    }

    xu_state.loading = true;
    if (xu_moreEl) {
      xu_moreEl.disabled = true;
      xu_moreEl.textContent = '加载中…';
    }

    var xu_url = xu_profUrlMap[xu_tab] + '?page=' + xu_state.page + '&size=' + xu_state.size;
    console.log('[xu_profile] 请求：' + xu_url);

    xu_api(xu_url).then(function (xu_data) {
      var xu_rows = xu_data && Array.isArray(xu_data.list) ? xu_data.list : [];
      xu_state.total = xu_data && xu_data.total !== undefined ? Number(xu_data.total) : xu_rows.length;
      xu_state.loadedCount += xu_rows.length;
      xu_state.page = (xu_data && Number(xu_data.page) ? Number(xu_data.page) : xu_state.page) + 1;
      xu_state.loaded = true;

      var xu_html = '';
      xu_rows.forEach(function (xu_row) {
        if (xu_tab === 'matches') {
          xu_html += xu_profRenderMatch(xu_row);
        } else {
          xu_html += xu_profRenderItem(xu_row, xu_tab === 'favorites');
        }
      });
      if (xu_html) {
        xu_listEl.insertAdjacentHTML('beforeend', xu_html);
      }

      xu_state.hasMore = xu_state.loadedCount < xu_state.total && xu_rows.length > 0;
      if (xu_emptyEl) {
        xu_emptyEl.hidden = xu_state.total !== 0;
      }
      if (xu_moreEl) {
        xu_moreEl.hidden = !xu_state.hasMore;
      }
      xu_profUpdateCount(xu_tab, xu_state.total);
      console.log('[xu_profile] ' + xu_tab + ' 加载完成：共 ' + xu_state.total + ' 条，已加载 ' + xu_state.loadedCount + ' 条');
    }).catch(function (xu_error) {
      if (xu_error && Number(xu_error.code) === 401) {
        xu_clearUser();
      }
      if (xu_errorEl) {
        xu_errorEl.textContent = '加载失败：' + ((xu_error && xu_error.message) || '网络异常，请稍后重试');
        xu_errorEl.hidden = false;
      }
      console.error('[xu_profile] ' + xu_tab + ' 加载失败：', xu_error);
    }).then(function () {
      xu_state.loading = false;
      if (xu_moreEl) {
        xu_moreEl.disabled = false;
        xu_moreEl.textContent = '加载更多';
      }
    });
  }

  /* ========== 标签切换 ========== */
  var xu_tabButtons = document.querySelectorAll('[data-xu-tab]');

  Array.prototype.forEach.call(xu_tabButtons, function (xu_button) {
    xu_button.addEventListener('click', function () {
      var xu_tab = xu_button.getAttribute('data-xu-tab');
      if (!xu_profState[xu_tab]) {
        return;
      }
      Array.prototype.forEach.call(xu_tabButtons, function (xu_item) {
        var xu_on = xu_item === xu_button;
        xu_item.classList.toggle('xu_prof-tab--on', xu_on);
        xu_item.setAttribute('aria-selected', xu_on ? 'true' : 'false');
      });
      ['items', 'matches', 'favorites'].forEach(function (xu_name) {
        var xu_panel = xu_profEl('panel_' + xu_name);
        if (xu_panel) {
          xu_panel.hidden = xu_name !== xu_tab;
        }
      });
      if (!xu_profState[xu_tab].loaded) {
        xu_profLoad(xu_tab, true);
      }
      console.log('[xu_profile] 切换到标签：' + xu_tab);
    });
  });

  /* ========== 加载更多 ========== */
  ['items', 'matches', 'favorites'].forEach(function (xu_tab) {
    var xu_moreEl = xu_profEl('more_' + xu_tab);
    if (xu_moreEl) {
      xu_moreEl.addEventListener('click', function () {
        xu_profLoad(xu_tab, false);
      });
    }
  });

  /* ========== 取消收藏 ========== */
  var xu_favList = xu_profEl('list_favorites');
  if (xu_favList) {
    xu_favList.addEventListener('click', function (xu_event) {
      var xu_button = xu_event.target.closest('[data-xu-remove]');
      if (!xu_button) {
        return;
      }
      xu_event.preventDefault();
      var xu_itemId = xu_button.getAttribute('data-xu-remove');
      if (!xu_itemId || xu_button.disabled) {
        return;
      }
      xu_button.disabled = true;
      xu_button.textContent = '取消中…';

      xu_api('/api/user/favorites/' + encodeURIComponent(xu_itemId), {
        method: 'DELETE'
      }).then(function (xu_data) {
        console.log('[xu_profile] 取消收藏成功：', xu_data);
        var xu_card = xu_button.closest('.xu_prof_item');
        if (xu_card) {
          xu_card.classList.add('xu_prof_item--out');
          window.setTimeout(function () {
            if (xu_card.parentNode) {
              xu_card.parentNode.removeChild(xu_card);
            }
          }, 260);
        }
        var xu_state = xu_profState.favorites;
        xu_state.total = Math.max(0, xu_state.total - 1);
        xu_state.loadedCount = Math.max(0, xu_state.loadedCount - 1);
        xu_state.hasMore = xu_state.loadedCount < xu_state.total;
        xu_profUpdateCount('favorites', xu_state.total);
        var xu_moreEl = xu_profEl('more_favorites');
        if (xu_moreEl) {
          xu_moreEl.hidden = !xu_state.hasMore;
        }
        var xu_emptyEl = xu_profEl('empty_favorites');
        if (xu_emptyEl) {
          xu_emptyEl.hidden = xu_state.total !== 0;
        }
        if (xu_state.total > 0 && xu_state.loadedCount === 0) {
          xu_profLoad('favorites', true);
        }
        xu_toast('已取消收藏', 'success');
      }).catch(function (xu_error) {
        xu_button.disabled = false;
        xu_button.innerHTML = '<i class="xu_icon xu_icon--sm" aria-hidden="true">bookmark_remove</i>取消收藏';
        xu_toast((xu_error && xu_error.message) || '取消收藏失败', 'error');
        console.error('[xu_profile] 取消收藏失败：', xu_error);
      });
    });
  }

  /* ========== 初始化 ========== */
  xu_profRenderUser();

  ['items', 'matches', 'favorites'].forEach(function (xu_tab) {
    xu_profLoad(xu_tab, true);
  });

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('profile');
  }

  console.log('[xu_profile] 个人中心初始化完成，管理端地址：' + xu_adminUrl);
})();
