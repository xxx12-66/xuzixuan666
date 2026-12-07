// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function (xu_window, xu_document) {
  'use strict';

  var xu_tokenKey = 'xu_token';
  var xu_userKey = 'xu_user';
  var xu_loginPage = '../login.html';
  var xu_redirectTarget = 'admin/index.html';
  var xu_toastTimer = 0;
  var xu_authChecked = false;
  var xu_authAllowed = false;

  var xu_itemStatusText = { available: '可互助', matched: '已匹配', done: '已完成' };
  var xu_matchStatusText = { success: '成功', failed: '失败', pending: '待处理' };
  var xu_roleText = { admin: '管理员', user: '普通用户' };

  /**
   * 后台日志输出
   */
  function xu_admin_log() {
    var xu_args = Array.prototype.slice.call(arguments);
    console.log.apply(console, ['[xu_admin]'].concat(xu_args));
  }

  /**
   * 读取本地 token
   * @returns {string}
   */
  function xu_admin_getToken() {
    try {
      return xu_window.localStorage.getItem(xu_tokenKey) || '';
    } catch (xu_error) {
      console.error('[xu_admin] 读取 token 失败：', xu_error);
      return '';
    }
  }

  /**
   * 读取本地用户信息
   * @returns {object|null}
   */
  function xu_admin_getUser() {
    try {
      var xu_raw = xu_window.localStorage.getItem(xu_userKey);
      if (!xu_raw) {
        return null;
      }
      var xu_user = JSON.parse(xu_raw);
      return xu_user && typeof xu_user === 'object' ? xu_user : null;
    } catch (xu_error) {
      console.error('[xu_admin] 解析 xu_user 失败：', xu_error);
      return null;
    }
  }

  /**
   * 清除本地登录信息
   */
  function xu_admin_clearAuth() {
    try {
      xu_window.localStorage.removeItem(xu_tokenKey);
      xu_window.localStorage.removeItem(xu_userKey);
    } catch (xu_error) {
      console.error('[xu_admin] 清除登录信息失败：', xu_error);
    }
  }

  /**
   * 跳转登录页
   * @param {string} xu_reason 跳转原因
   */
  function xu_admin_redirectLogin(xu_reason) {
    var xu_url = xu_loginPage + '?redirect=' + encodeURIComponent(xu_redirectTarget);
    console.warn('[xu_admin] ' + (xu_reason || '需要管理员登录') + '，即将跳转：' + xu_url);
    xu_window.location.replace(xu_url);
  }

  /**
   * 管理员鉴权：未登录或非 admin 跳转登录页
   * @returns {boolean}
   */
  function xu_admin_requireAdmin() {
    if (xu_authChecked) {
      return xu_authAllowed;
    }
    var xu_token = xu_admin_getToken();
    var xu_user = xu_admin_getUser();
    xu_authAllowed = !!(xu_token && xu_user && xu_user.role === 'admin');
    xu_authChecked = true;

    if (!xu_authAllowed) {
      var xu_reason = !xu_token ? '未登录' : (!xu_user ? '登录信息缺失' : '当前账号不是管理员');
      xu_admin_redirectLogin(xu_reason);
      return false;
    }
    xu_admin_log('管理员已登录：' + (xu_user.nickname || xu_user.username || ''));
    return true;
  }

  /**
   * 统一后台请求：附带 Authorization，统一处理 { code, message, data }
   * @param {string} xu_path 接口路径
   * @param {object} xu_options fetch 配置
   * @returns {Promise<any>} 返回 data
   */
  function xu_admin_api(xu_path, xu_options) {
    var xu_config = xu_options || {};
    var xu_method = (xu_config.method || 'GET').toUpperCase();
    var xu_headers = Object.assign({}, xu_config.headers || {});
    var xu_body = xu_config.body;

    var xu_isFormData = typeof xu_window.FormData === 'function' && xu_body instanceof xu_window.FormData;
    if (xu_body && typeof xu_body === 'object' && !xu_isFormData) {
      xu_headers['Content-Type'] = 'application/json';
      xu_body = JSON.stringify(xu_body);
    }

    var xu_token = xu_admin_getToken();
    if (xu_token) {
      xu_headers.Authorization = 'Bearer ' + xu_token;
    }

    return xu_window.fetch(xu_path, {
      method: xu_method,
      headers: xu_headers,
      body: xu_body,
      cache: 'no-store'
    })
      .then(function (xu_response) {
        return xu_response.text().then(function (xu_text) {
          var xu_result = null;
          try {
            xu_result = xu_text ? JSON.parse(xu_text) : null;
          } catch (xu_parseError) {
            console.error('[xu_admin_api] 响应不是合法 JSON：' + xu_path, xu_parseError, xu_text);
            throw new Error('服务器返回格式错误');
          }

          console.log('[xu_admin_api] ' + xu_method + ' ' + xu_path + ' -> HTTP ' + xu_response.status, xu_result);

          if (xu_response.status === 401 || (xu_result && Number(xu_result.code) === 401)) {
            xu_admin_clearAuth();
            xu_admin_redirectLogin((xu_result && xu_result.message) || '登录已过期');
            var xu_401 = new Error((xu_result && xu_result.message) || '登录已过期');
            xu_401.code = 401;
            throw xu_401;
          }

          if (!xu_result || typeof xu_result !== 'object') {
            throw new Error('服务器返回数据为空');
          }
          if (xu_result.code !== undefined && Number(xu_result.code) !== 0 && Number(xu_result.code) !== 200) {
            var xu_error = new Error(xu_result.message || '请求失败');
            xu_error.code = xu_result.code;
            xu_error.data = xu_result.data;
            console.error('[xu_admin_api] 业务错误：' + xu_path, xu_error);
            throw xu_error;
          }
          return xu_result.data;
        });
      })
      .catch(function (xu_error) {
        if (xu_error.code !== 401) {
          console.error('[xu_admin_api] 请求失败：' + xu_path, xu_error);
        }
        throw xu_error;
      });
  }

  /**
   * 退出登录
   */
  function xu_admin_logout() {
    xu_admin_clearAuth();
    xu_admin_log('已退出登录，返回登录页');
    xu_window.location.replace(xu_loginPage);
  }

  /**
   * 轻提示
   * @param {string} xu_message 内容
   * @param {string} xu_type info / success / error
   */
  function xu_admin_toast(xu_message, xu_type) {
    if (!xu_message) {
      return;
    }
    var xu_node = xu_document.getElementById('xu_admin_toast');
    if (!xu_node) {
      xu_node = xu_document.createElement('div');
      xu_node.id = 'xu_admin_toast';
      xu_node.className = 'xu_admin-toast';
      xu_node.setAttribute('role', 'status');
      xu_node.setAttribute('aria-live', 'polite');
      xu_document.body.appendChild(xu_node);
    }
    xu_node.className = 'xu_admin-toast xu_admin-toast--show' + (xu_type ? ' xu_admin-toast--' + xu_type : '');
    xu_node.textContent = xu_message;
    xu_window.clearTimeout(xu_toastTimer);
    xu_toastTimer = xu_window.setTimeout(function () {
      xu_node.className = 'xu_admin-toast';
    }, 2400);
  }

  /**
   * HTML 转义
   * @param {*} xu_value 原始值
   * @returns {string}
   */
  function xu_admin_escape(xu_value) {
    return String(xu_value === null || xu_value === undefined ? '' : xu_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 补零
   * @param {number} xu_value 数字
   * @returns {string}
   */
  function xu_admin_pad(xu_value) {
    return xu_value < 10 ? '0' + xu_value : String(xu_value);
  }

  /**
   * 格式化时间
   * @param {string|number|Date} xu_input 时间
   * @returns {string}
   */
  function xu_admin_formatTime(xu_input) {
    if (!xu_input) {
      return '';
    }
    var xu_date = xu_input instanceof Date ? xu_input : new Date(xu_input);
    if (isNaN(xu_date.getTime())) {
      return String(xu_input);
    }
    return xu_date.getFullYear() + '-' + xu_admin_pad(xu_date.getMonth() + 1) + '-' + xu_admin_pad(xu_date.getDate()) +
      ' ' + xu_admin_pad(xu_date.getHours()) + ':' + xu_admin_pad(xu_date.getMinutes());
  }

  /**
   * 物品状态文案
   * @param {string} xu_status 状态值
   * @returns {string}
   */
  function xu_admin_itemStatus(xu_status) {
    return xu_itemStatusText[xu_status] || xu_status || '未知';
  }

  /**
   * 匹配状态文案
   * @param {string} xu_status 状态值
   * @returns {string}
   */
  function xu_admin_matchStatus(xu_status) {
    return xu_matchStatusText[xu_status] || xu_status || '未知';
  }

  /**
   * 用户角色文案
   * @param {string} xu_role 角色值
   * @returns {string}
   */
  function xu_admin_role(xu_role) {
    return xu_roleText[xu_role] || xu_role || '未知';
  }

  /**
   * 设置状态提示
   * @param {Element} xu_node 目标节点
   * @param {string} xu_type info / success / error
   * @param {string} xu_message 内容（允许 HTML）
   */
  function xu_admin_setStatus(xu_node, xu_type, xu_message) {
    if (!xu_node) {
      return;
    }
    if (!xu_message) {
      xu_node.hidden = true;
      xu_node.innerHTML = '';
      return;
    }
    xu_node.hidden = false;
    xu_node.className = 'xu_admin-status xu_admin-status--' + xu_type;
    xu_node.innerHTML = xu_message;
  }

  /**
   * 加载中占位 HTML
   * @param {string} xu_text 文案
   * @returns {string}
   */
  function xu_admin_loadingHtml(xu_text) {
    return '<div class="xu_admin-loading">' + xu_admin_escape(xu_text || '数据加载中…') + '</div>';
  }

  /**
   * 空状态 HTML
   * @param {string} xu_text 文案
   * @returns {string}
   */
  function xu_admin_emptyHtml(xu_text) {
    return '<div class="xu_admin-empty"><i class="xu_icon">inbox</i><p>' + xu_admin_escape(xu_text || '暂无数据') + '</p></div>';
  }

  /**
   * 填充下拉框
   * @param {Element} xu_select select 元素
   * @param {Array} xu_list 选项，元素可为字符串或 {value,label}
   * @param {*} xu_selected 选中值
   */
  function xu_admin_fillSelect(xu_select, xu_list, xu_selected) {
    if (!xu_select) {
      return;
    }
    xu_select.innerHTML = (xu_list || []).map(function (xu_item) {
      var xu_value = (xu_item && typeof xu_item === 'object') ? xu_item.value : xu_item;
      var xu_label = (xu_item && typeof xu_item === 'object') ? xu_item.label : xu_item;
      var xu_checked = String(xu_value) === String(xu_selected) ? ' selected' : '';
      return '<option value="' + xu_admin_escape(xu_value) + '"' + xu_checked + '>' + xu_admin_escape(xu_label) + '</option>';
    }).join('');
  }

  /**
   * 打开弹窗
   * @param {string} xu_id 弹窗 ID
   */
  function xu_admin_openModal(xu_id) {
    var xu_node = xu_document.getElementById(xu_id);
    if (!xu_node) {
      return;
    }
    xu_node.classList.add('xu_admin-modal--open');
    xu_node.setAttribute('aria-hidden', 'false');
    xu_document.body.classList.add('xu_admin-modal-open');
    xu_window.setTimeout(function () {
      var xu_first = xu_node.querySelector('input, select, textarea, button');
      if (xu_first) {
        try {
          xu_first.focus();
        } catch (xu_error) {
          console.warn('[xu_admin] 弹窗聚焦失败：', xu_error);
        }
      }
    }, 120);
  }

  /**
   * 关闭弹窗
   * @param {string} xu_id 弹窗 ID
   */
  function xu_admin_closeModal(xu_id) {
    var xu_node = xu_document.getElementById(xu_id);
    if (!xu_node) {
      return;
    }
    xu_node.classList.remove('xu_admin-modal--open');
    xu_node.setAttribute('aria-hidden', 'true');
    if (!xu_document.querySelector('.xu_admin-modal--open')) {
      xu_document.body.classList.remove('xu_admin-modal-open');
    }
  }

  /**
   * 确认对话框
   * @param {string} xu_message 提示内容
   * @param {string} xu_title 标题
   * @returns {Promise<boolean>}
   */
  function xu_admin_confirm(xu_message, xu_title) {
    return new Promise(function (xu_resolve) {
      var xu_overlay = xu_document.createElement('div');
      xu_overlay.className = 'xu_admin-confirm';
      xu_overlay.innerHTML =
        '<div class="xu_admin-confirm-panel" role="dialog" aria-modal="true">' +
        '<p class="xu_admin-confirm-title">' + xu_admin_escape(xu_title || '操作确认') + '</p>' +
        '<p class="xu_admin-confirm-text">' + xu_admin_escape(xu_message || '确定执行该操作吗？') + '</p>' +
        '<div class="xu_admin-confirm-actions">' +
        '<button type="button" class="xu_btn xu_btn--ghost" data-xu-confirm="0">取消</button>' +
        '<button type="button" class="xu_btn xu_btn--danger" data-xu-confirm="1">确定</button>' +
        '</div></div>';
      xu_document.body.appendChild(xu_overlay);

      xu_window.requestAnimationFrame(function () {
        xu_overlay.classList.add('xu_admin-confirm--show');
      });

      function xu_finish(xu_value) {
        xu_overlay.classList.remove('xu_admin-confirm--show');
        xu_window.setTimeout(function () {
          if (xu_overlay.parentNode) {
            xu_overlay.parentNode.removeChild(xu_overlay);
          }
        }, 200);
        xu_resolve(xu_value);
      }

      xu_overlay.addEventListener('click', function (xu_event) {
        var xu_btn = xu_event.target.closest('[data-xu-confirm]');
        if (xu_btn) {
          xu_finish(xu_btn.getAttribute('data-xu-confirm') === '1');
          return;
        }
        if (xu_event.target === xu_overlay) {
          xu_finish(false);
        }
      });
    });
  }

  /**
   * 渲染分页
   * @param {Element} xu_container 分页容器
   * @param {object} xu_info { total, page, size }
   * @param {Function} xu_onChange 翻页回调，参数为目标页码
   */
  function xu_admin_renderPager(xu_container, xu_info, xu_onChange) {
    if (!xu_container) {
      return;
    }
    var xu_total = Number(xu_info.total) || 0;
    var xu_size = Number(xu_info.size) || 8;
    var xu_page = Number(xu_info.page) || 1;
    var xu_pages = Math.max(1, Math.ceil(xu_total / xu_size));
    if (xu_page > xu_pages) {
      xu_page = xu_pages;
    }

    xu_container.innerHTML =
      '<button type="button" class="xu_admin-page-btn" data-xu-page="prev"' + (xu_page <= 1 ? ' disabled' : '') + '>' +
      '<i class="xu_icon xu_icon--sm">chevron_left</i>上一页</button>' +
      '<span class="xu_admin-page-info">第 ' + xu_page + ' / ' + xu_pages + ' 页 · 共 ' + xu_total + ' 条</span>' +
      '<button type="button" class="xu_admin-page-btn" data-xu-page="next"' + (xu_page >= xu_pages ? ' disabled' : '') + '>' +
      '下一页<i class="xu_icon xu_icon--sm">chevron_right</i></button>';

    xu_container.onclick = function (xu_event) {
      var xu_btn = xu_event.target.closest('[data-xu-page]');
      if (!xu_btn || xu_btn.disabled) {
        return;
      }
      var xu_next = xu_btn.getAttribute('data-xu-page') === 'prev' ? xu_page - 1 : xu_page + 1;
      if (xu_next < 1 || xu_next > xu_pages) {
        return;
      }
      xu_onChange(xu_next);
    };
  }

  /**
   * 防抖
   * @param {Function} xu_fn 原函数
   * @param {number} xu_delay 延迟毫秒
   * @returns {Function}
   */
  function xu_admin_debounce(xu_fn, xu_delay) {
    var xu_timer = 0;
    return function () {
      var xu_context = this;
      var xu_args = arguments;
      xu_window.clearTimeout(xu_timer);
      xu_timer = xu_window.setTimeout(function () {
        xu_fn.apply(xu_context, xu_args);
      }, xu_delay || 320);
    };
  }

  /**
   * 渲染公共导航
   * @param {object} xu_options { active: dashboard|items|categories|users|matches }
   */
  function xu_admin_initLayout(xu_options) {
    var xu_config = xu_options || {};
    var xu_active = xu_config.active || 'dashboard';
    var xu_host = xu_document.getElementById('xu_admin_nav');
    var xu_user = xu_admin_getUser() || {};
    var xu_links = [
      { key: 'dashboard', href: 'index.html', icon: 'dashboard', label: '首页' },
      { key: 'items', href: 'items.html', icon: 'inventory_2', label: '物品' },
      { key: 'categories', href: 'categories.html', icon: 'category', label: '分类' },
      { key: 'users', href: 'users.html', icon: 'group', label: '用户' },
      { key: 'matches', href: 'matches.html', icon: 'auto_awesome', label: '匹配' }
    ];

    var xu_html =
      '<div class="xu_admin-navigate">' +
      '<header class="xu_admin-topbar">' +
      '<div class="xu_admin-brand">' +
      '<span class="xu_admin-logo"><i class="xu_icon">admin_panel_settings</i></span>' +
      '<div class="xu_admin-brand-text"><strong>管理后台</strong><small>校园物品互助平台</small></div>' +
      '</div>' +
      '<span class="xu_admin-topbar-user">' + xu_admin_escape(xu_user.nickname || xu_user.username || '管理员') + '</span>' +
      '</header>' +
      '<nav class="xu_admin-tabs" aria-label="后台导航">' +
      xu_links.map(function (xu_link) {
        return '<a class="xu_admin-tab' + (xu_link.key === xu_active ? ' xu_admin-tab--active' : '') + '" href="' + xu_link.href + '">' +
          '<i class="xu_icon">' + xu_link.icon + '</i><span>' + xu_link.label + '</span></a>';
      }).join('') +
      '<button type="button" class="xu_admin-tab xu_admin-tab--logout" id="xu_admin_logout">' +
      '<i class="xu_icon">logout</i><span>退出</span></button>' +
      '</nav></div>';

    if (xu_host) {
      xu_host.innerHTML = xu_html;
    }

    var xu_logoutBtn = xu_document.getElementById('xu_admin_logout');
    if (xu_logoutBtn) {
      xu_logoutBtn.addEventListener('click', xu_admin_logout);
    }
    xu_admin_log('导航初始化完成，当前页：' + xu_active);
  }

  /**
   * 关闭弹窗事件委托
   */
  xu_document.addEventListener('click', function (xu_event) {
    var xu_closer = xu_event.target.closest('[data-xu-admin-close]');
    if (xu_closer) {
      var xu_modal = xu_closer.closest('.xu_admin-modal');
      if (xu_modal) {
        xu_admin_closeModal(xu_modal.id);
      }
      return;
    }
    if (xu_event.target.classList && xu_event.target.classList.contains('xu_admin-modal')) {
      xu_admin_closeModal(xu_event.target.id);
    }
  });

  xu_window.xu_admin_getToken = xu_admin_getToken;
  xu_window.xu_admin_getUser = xu_admin_getUser;
  xu_window.xu_admin_clearAuth = xu_admin_clearAuth;
  xu_window.xu_admin_requireAdmin = xu_admin_requireAdmin;
  xu_window.xu_admin_api = xu_admin_api;
  xu_window.xu_admin_logout = xu_admin_logout;
  xu_window.xu_admin_toast = xu_admin_toast;
  xu_window.xu_admin_escape = xu_admin_escape;
  xu_window.xu_admin_formatTime = xu_admin_formatTime;
  xu_window.xu_admin_itemStatus = xu_admin_itemStatus;
  xu_window.xu_admin_matchStatus = xu_admin_matchStatus;
  xu_window.xu_admin_role = xu_admin_role;
  xu_window.xu_admin_setStatus = xu_admin_setStatus;
  xu_window.xu_admin_loadingHtml = xu_admin_loadingHtml;
  xu_window.xu_admin_emptyHtml = xu_admin_emptyHtml;
  xu_window.xu_admin_fillSelect = xu_admin_fillSelect;
  xu_window.xu_admin_openModal = xu_admin_openModal;
  xu_window.xu_admin_closeModal = xu_admin_closeModal;
  xu_window.xu_admin_confirm = xu_admin_confirm;
  xu_window.xu_admin_renderPager = xu_admin_renderPager;
  xu_window.xu_admin_debounce = xu_admin_debounce;
  xu_window.xu_admin_initLayout = xu_admin_initLayout;

  console.log('[xu_admin_common] 后台公共脚本已加载');
})(window, document);
