// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function (xu_window, xu_document) {
  'use strict';

  var xu_tokenKey = 'xu_token';
  var xu_userKey = 'xu_user';
  var xu_toastTimer = 0;

  /**
   * 读取本地登录 token
   * @returns {string}
   */
  function xu_getToken() {
    try {
      return xu_window.localStorage.getItem(xu_tokenKey) || '';
    } catch (xu_error) {
      console.error('[xu_common] 读取 token 失败：', xu_error);
      return '';
    }
  }

  /**
   * 保存登录 token
   * @param {string} xu_token 登录令牌
   */
  function xu_setToken(xu_token) {
    try {
      xu_window.localStorage.setItem(xu_tokenKey, xu_token || '');
    } catch (xu_error) {
      console.error('[xu_common] 保存 token 失败：', xu_error);
    }
  }

  /**
   * 清除登录 token
   */
  function xu_clearToken() {
    try {
      xu_window.localStorage.removeItem(xu_tokenKey);
    } catch (xu_error) {
      console.error('[xu_common] 清除 token 失败：', xu_error);
    }
  }

  /**
   * 读取本地保存的当前用户信息
   * @returns {object|null}
   */
  function xu_getUser() {
    try {
      var xu_raw = xu_window.localStorage.getItem(xu_userKey);
      if (!xu_raw) {
        return null;
      }
      var xu_parsed = JSON.parse(xu_raw);
      return xu_parsed && typeof xu_parsed === 'object' ? xu_parsed : null;
    } catch (xu_error) {
      console.error('[xu_common] 读取用户信息失败：', xu_error);
      return null;
    }
  }

  /**
   * 保存当前用户信息
   * @param {object} xu_user 用户信息
   */
  function xu_setUser(xu_user) {
    try {
      xu_window.localStorage.setItem(xu_userKey, JSON.stringify(xu_user || null));
    } catch (xu_error) {
      console.error('[xu_common] 保存用户信息失败：', xu_error);
    }
  }

  /**
   * 清除当前用户信息
   */
  function xu_clearUser() {
    try {
      xu_window.localStorage.removeItem(xu_userKey);
    } catch (xu_error) {
      console.error('[xu_common] 清除用户信息失败：', xu_error);
    }
  }

  /**
   * 是否处于登录/注册页
   * @returns {boolean}
   */
  function xu_isAuthPage() {
    var xu_path = String(xu_window.location.pathname || '').toLowerCase();
    return xu_path.indexOf('login.html') > -1 || xu_path.indexOf('register.html') > -1;
  }

  /**
   * 跳转到登录页并携带返回地址
   * @param {string} xu_reason 跳转原因（输出到控制台）
   */
  function xu_redirectLogin(xu_reason) {
    if (xu_isAuthPage()) {
      return;
    }
    var xu_current = xu_window.location.pathname + xu_window.location.search;
    var xu_target = 'login.html?redirect=' + encodeURIComponent(xu_current);
    console.warn('[xu_common] ' + (xu_reason || '需要登录') + '，即将跳转：' + xu_target);
    xu_window.location.href = xu_target;
  }

  /**
   * 要求已登录，未登录时跳转登录页
   * @param {boolean} xu_silent 为 true 时不自动跳转
   * @returns {boolean} 是否已登录
   */
  function xu_requireLogin(xu_silent) {
    if (xu_getToken()) {
      return true;
    }
    if (!xu_silent) {
      xu_redirectLogin('未登录');
    }
    return false;
  }

  /**
   * 读取 URL 查询参数
   * @param {string} xu_name 参数名
   * @returns {string}
   */
  function xu_query(xu_name) {
    var xu_params = new URLSearchParams(xu_window.location.search);
    return xu_params.get(xu_name) || '';
  }

  /**
   * 补零
   * @param {number} xu_value 数值
   * @returns {string}
   */
  function xu_pad(xu_value) {
    return xu_value < 10 ? '0' + xu_value : String(xu_value);
  }

  /**
   * 格式化时间
   * @param {string|number|Date} xu_input 时间戳或日期字符串
   * @returns {string}
   */
  function xu_formatTime(xu_input) {
    if (!xu_input) {
      return '';
    }
    var xu_date = xu_input instanceof Date ? xu_input : new Date(xu_input);
    if (isNaN(xu_date.getTime())) {
      return String(xu_input);
    }
    var xu_now = new Date();
    var xu_diff = xu_now.getTime() - xu_date.getTime();
    if (xu_diff >= 0 && xu_diff < 60 * 1000) {
      return '刚刚';
    }
    if (xu_diff >= 0 && xu_diff < 60 * 60 * 1000) {
      return Math.floor(xu_diff / 60000) + ' 分钟前';
    }
    var xu_clock = xu_pad(xu_date.getHours()) + ':' + xu_pad(xu_date.getMinutes());
    if (xu_date.toDateString() === xu_now.toDateString()) {
      return '今天 ' + xu_clock;
    }
    var xu_yesterday = new Date(xu_now.getTime() - 24 * 60 * 60 * 1000);
    if (xu_date.toDateString() === xu_yesterday.toDateString()) {
      return '昨天 ' + xu_clock;
    }
    return xu_date.getFullYear() + '-' + xu_pad(xu_date.getMonth() + 1) + '-' + xu_pad(xu_date.getDate()) + ' ' + xu_clock;
  }

  /**
   * 顶部/底部轻提示
   * @param {string} xu_message 提示内容
   * @param {string} xu_type info / success / error
   * @param {number} xu_duration 显示时长（毫秒）
   */
  function xu_toast(xu_message, xu_type, xu_duration) {
    if (!xu_message) {
      return;
    }
    var xu_node = xu_document.getElementById('xu_toast');
    if (!xu_node) {
      xu_node = xu_document.createElement('div');
      xu_node.id = 'xu_toast';
      xu_node.className = 'xu_toast';
      xu_node.setAttribute('role', 'status');
      xu_node.setAttribute('aria-live', 'polite');
      xu_document.body.appendChild(xu_node);
    }
    xu_node.className = 'xu_toast xu_toast--show' + (xu_type && xu_type !== 'info' ? ' xu_toast--' + xu_type : '');
    xu_node.textContent = xu_message;

    xu_window.clearTimeout(xu_toastTimer);
    xu_toastTimer = xu_window.setTimeout(function () {
      xu_node.className = 'xu_toast';
    }, xu_duration || 2200);
  }

  /**
   * 统一请求封装
   * @param {string} xu_path 接口路径，如 /api/items
   * @param {object} xu_options fetch 配置
   * @returns {Promise<any>} 解析后的 data
   */
  function xu_api(xu_path, xu_options) {
    var xu_config = xu_options || {};
    var xu_method = xu_config.method || 'GET';
    var xu_headers = Object.assign({}, xu_config.headers || {});
    var xu_body = xu_config.body;

    if (xu_body && typeof xu_body === 'object' && !(xu_body instanceof FormData)) {
      xu_headers['Content-Type'] = 'application/json';
      xu_body = JSON.stringify(xu_body);
    }

    var xu_token = xu_getToken();
    if (xu_token && !xu_headers.Authorization) {
      xu_headers.Authorization = 'Bearer ' + xu_token;
    }

    return xu_window.fetch(xu_path, {
      method: xu_method,
      headers: xu_headers,
      body: xu_body,
      cache: xu_config.cache || 'no-store'
    })
      .then(function (xu_response) {
        return xu_response.text().then(function (xu_text) {
          var xu_result = null;
          try {
            xu_result = xu_text ? JSON.parse(xu_text) : null;
          } catch (xu_parseError) {
            console.error('[xu_api] 响应不是合法 JSON：' + xu_path, xu_parseError, xu_text);
            throw new Error('服务器返回格式错误');
          }
          console.log('[xu_api] ' + xu_method + ' ' + xu_path + ' -> HTTP ' + xu_response.status, xu_result);

          if (xu_response.status === 401 || (xu_result && xu_result.code === 401)) {
            xu_clearToken();
            xu_redirectLogin((xu_result && xu_result.message) || '登录已过期');
          }

          if (!xu_result || typeof xu_result !== 'object') {
            throw new Error('服务器返回数据为空');
          }
          if (xu_result.code !== undefined && Number(xu_result.code) !== 0 && Number(xu_result.code) !== 200) {
            var xu_error = new Error(xu_result.message || '请求失败');
            xu_error.code = xu_result.code;
            xu_error.data = xu_result.data;
            console.error('[xu_api] 业务错误：' + xu_path, xu_error);
            throw xu_error;
          }
          return xu_result.data;
        });
      })
      .catch(function (xu_error) {
        console.error('[xu_api] 请求失败：' + xu_path, xu_error);
        throw xu_error;
      });
  }

  /**
   * 初始化底部导航高亮
   * @param {string} xu_active 当前导航标识：index / list / match / profile
   */
  function xu_initBottomNav(xu_active) {
    var xu_items = xu_document.querySelectorAll('.xu_tabbar-item');
    if (!xu_items.length) {
      return;
    }
    var xu_key = xu_active;
    if (!xu_key) {
      var xu_path = String(xu_window.location.pathname || '').toLowerCase();
      if (xu_path.indexOf('list') > -1 || xu_path.indexOf('search') > -1 || xu_path.indexOf('detail') > -1) {
        xu_key = 'list';
      } else if (xu_path.indexOf('match') > -1) {
        xu_key = 'match';
      } else if (xu_path.indexOf('profile') > -1) {
        xu_key = 'profile';
      } else {
        xu_key = 'index';
      }
    }
    Array.prototype.forEach.call(xu_items, function (xu_item) {
      var xu_name = xu_item.getAttribute('data-xu-nav');
      xu_item.classList.toggle('xu_tabbar-item--active', xu_name === xu_key);
    });
  }

  xu_window.xu_getToken = xu_getToken;
  xu_window.xu_setToken = xu_setToken;
  xu_window.xu_clearToken = xu_clearToken;
  xu_window.xu_getUser = xu_getUser;
  xu_window.xu_setUser = xu_setUser;
  xu_window.xu_clearUser = xu_clearUser;
  xu_window.xu_requireLogin = xu_requireLogin;
  xu_window.xu_toast = xu_toast;
  xu_window.xu_api = xu_api;
  xu_window.xu_query = xu_query;
  xu_window.xu_formatTime = xu_formatTime;
  xu_window.xu_initBottomNav = xu_initBottomNav;

  console.log('[xu_common] 公共脚本已加载');
})(window, document);
