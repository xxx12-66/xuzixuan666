// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function (xu_window, xu_document) {
  'use strict';

  var xu_tokenKey = 'xu_token';
  var xu_userKey = 'xu_user';
  var xu_hotWords = ['教材', '耳机', '单车', '台灯', '键盘', '篮球'];

  /**
   * HTML 转义
   * @param {*} xu_value 原始值
   * @returns {string}
   */
  function xu_pcEscape(xu_value) {
    return String(xu_value === undefined || xu_value === null ? '' : xu_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 读取本地登录信息
   * @returns {{token: string, user: object|null}}
   */
  function xu_pcReadAuth() {
    var xu_result = { token: '', user: null };
    try {
      xu_result.token = xu_window.localStorage.getItem(xu_tokenKey) || '';
      var xu_raw = xu_window.localStorage.getItem(xu_userKey);
      if (xu_raw) {
        var xu_parsed = JSON.parse(xu_raw);
        if (xu_parsed && typeof xu_parsed === 'object') {
          xu_result.user = xu_parsed;
        }
      }
    } catch (xu_error) {
      console.error('[xu_pc_nav] 读取登录信息失败：', xu_error);
    }
    return xu_result;
  }

  /**
   * 解析当前页面标识
   * @returns {string}
   */
  function xu_pcPageKey() {
    var xu_path = String(xu_window.location.pathname || '').toLowerCase();
    var xu_file = xu_path.split('/').pop() || 'index.html';

    if (xu_path.indexOf('/admin/') > -1) {
      return 'admin';
    }
    if (xu_file === '' || xu_file === 'index.html') {
      return 'index';
    }
    if (xu_file.indexOf('list') > -1 || xu_file.indexOf('detail') > -1 || xu_file.indexOf('search') > -1) {
      return 'list';
    }
    if (xu_file.indexOf('match') > -1) {
      return 'match';
    }
    if (xu_file.indexOf('publish') > -1) {
      return 'publish';
    }
    if (xu_file.indexOf('about') > -1) {
      return 'about';
    }
    if (xu_file.indexOf('profile') > -1) {
      return 'profile';
    }
    if (xu_file.indexOf('login') > -1) {
      return 'login';
    }
    if (xu_file.indexOf('register') > -1) {
      return 'register';
    }
    if (xu_file.indexOf('database') > -1) {
      return 'database';
    }
    return 'other';
  }

  /**
   * 生成右侧登录/用户区域
   * @param {object} xu_auth 登录信息
   * @returns {string}
   */
  function xu_pcUserHtml(xu_auth) {
    if (xu_auth.token) {
      var xu_user = xu_auth.user || {};
      var xu_nickname = xu_user.nickname || xu_user.username || '校园用户';
      return '' +
        '<div class="xu_pc_nav-user">' +
          '<span class="xu_pc_nav-nick">' + xu_pcEscape(xu_nickname) + '</span>' +
          '<a class="xu_pc_nav-mini" href="profile.html">我的</a>' +
          '<a class="xu_pc_nav-mini xu_pc_nav-mini--dark" href="admin/index.html">管理端</a>' +
        '</div>';
    }
    return '' +
      '<div class="xu_pc_nav-auth">' +
        '<a class="xu_pc_nav-auth-link" href="login.html">登录</a>' +
        '<a class="xu_pc_nav-auth-link xu_pc_nav-auth-link--primary" href="register.html">注册</a>' +
      '</div>';
  }

  /**
   * 生成热搜词 HTML
   * @returns {string}
   */
  function xu_pcHotHtml() {
    return '<span class="xu_pc_nav-hot-label">热搜</span>' + xu_hotWords.map(function (xu_word) {
      return '<a class="xu_pc_nav-hot-link" href="search.html?kw=' + encodeURIComponent(xu_word) + '">' + xu_pcEscape(xu_word) + '</a>';
    }).join('');
  }

  /**
   * 生成顶部导航 HTML
   * @param {string} xu_key 当前页面标识
   * @param {object} xu_auth 登录信息
   * @returns {string}
   */
  function xu_pcNavHtml(xu_key, xu_auth) {
    var xu_links = [
      { key: 'index', href: 'index.html', label: '首页' },
      { key: 'list', href: 'list.html', label: '闲置列表' },
      { key: 'match', href: 'match.html', label: '智能匹配' },
      { key: 'publish', href: 'publish.html', label: '发布闲置' },
      { key: 'about', href: 'about.html', label: '关于' },
      { key: 'profile', href: 'profile.html', label: '我的' }
    ];

    return '' +
      '<div class="xu_pc_nav-inner">' +
        '<div class="xu_pc_nav-main">' +
          '<a class="xu_pc_nav-brand" href="index.html" aria-label="校园物品互助平台首页">' +
            '<span class="xu_pc_nav-logo"><i class="xu_icon xu_icon--md" aria-hidden="true">storefront</i></span>' +
            '<span class="xu_pc_nav-name">校园物品互助平台<em class="xu_pc_nav-tag">模仿</em></span>' +
          '</a>' +
          '<div class="xu_pc_nav-find">' +
            '<form class="xu_pc_nav-search" id="xu_pc_search_form" action="search.html" method="get" role="search">' +
              '<i class="xu_icon xu_icon--sm" aria-hidden="true">search</i>' +
              '<input class="xu_pc_nav-search-input" id="xu_pc_search_input" type="search" name="kw" placeholder="搜教材、耳机、单车…" autocomplete="off" enterkeyhint="search">' +
              '<button class="xu_pc_nav-search-btn" type="submit">搜索</button>' +
            '</form>' +
            '<div class="xu_pc_nav-hot">' + xu_pcHotHtml() + '</div>' +
          '</div>' +
          '<div class="xu_pc_nav-right">' +
            '<a class="xu_pc_nav-publish" href="publish.html">' +
              '<i class="xu_icon xu_icon--sm" aria-hidden="true">add_circle</i>发布闲置' +
            '</a>' +
            xu_pcUserHtml(xu_auth) +
          '</div>' +
        '</div>' +
        '<nav class="xu_pc_nav-links" aria-label="主导航">' +
          xu_links.map(function (xu_link) {
            var xu_active = xu_link.key === xu_key ? ' xu_pc_nav-link--active' : '';
            return '<a class="xu_pc_nav-link' + xu_active + '" data-xu-pc-nav="' + xu_link.key + '" href="' + xu_link.href + '">' + xu_link.label + '</a>';
          }).join('') +
        '</nav>' +
      '</div>';
  }

  /**
   * 生成 PC 公共页脚 HTML
   * @returns {string}
   */
  function xu_pcFooterHtml() {
    var xu_links = [
      { href: 'index.html', label: '首页' },
      { href: 'list.html', label: '列表' },
      { href: 'search.html', label: '搜索' },
      { href: 'match.html', label: '匹配' },
      { href: 'publish.html', label: '发布' },
      { href: 'about.html', label: '关于' },
      { href: 'profile.html', label: '我的' }
    ];
    return '' +
      '<div class="xu_pc_footer-inner">' +
        '<span class="xu_pc_footer-brand">校园物品互助平台 · 模仿项目</span>' +
        '<nav class="xu_pc_footer-links" aria-label="页脚导航">' +
          xu_links.map(function (xu_link) {
            return '<a class="xu_pc_footer-link" href="' + xu_link.href + '">' + xu_link.label + '</a>';
          }).join('') +
        '</nav>' +
        '<span class="xu_pc_footer-meta">徐梓轩 24001011020 · 2026 高级网页设计I</span>' +
      '</div>';
  }

  /**
   * 绑定顶部搜索框（回车或点击按钮跳转搜索页）
   */
  function xu_pcBindSearch() {
    var xu_form = xu_document.getElementById('xu_pc_search_form');
    var xu_input = xu_document.getElementById('xu_pc_search_input');
    if (!xu_form || !xu_input) {
      return;
    }
    xu_form.addEventListener('submit', function (xu_event) {
      xu_event.preventDefault();
      var xu_keyword = String(xu_input.value || '').trim();
      if (!xu_keyword) {
        if (xu_window.xu_toast) {
          xu_window.xu_toast('请输入搜索关键词', 'error');
        }
        xu_input.focus();
        return;
      }
      xu_window.location.href = 'search.html?kw=' + encodeURIComponent(xu_keyword);
    });
  }

  /**
   * 注入右侧快捷入口（发布 / 客服 / 回顶）
   */
  function xu_pcMountDock() {
    if (xu_document.querySelector('.xu_pc_dock')) {
      return;
    }
    var xu_dock = xu_document.createElement('div');
    xu_dock.className = 'xu_pc_dock';
    xu_dock.setAttribute('aria-label', '快捷入口');
    xu_dock.innerHTML = '' +
      '<a class="xu_pc_dock-item" href="publish.html">' +
        '<i class="xu_icon xu_icon--sm" aria-hidden="true">add_circle</i><span>发布</span>' +
      '</a>' +
      '<button class="xu_pc_dock-item" id="xu_pc_dock_service" type="button">' +
        '<i class="xu_icon xu_icon--sm" aria-hidden="true">support_agent</i><span>客服</span>' +
      '</button>' +
      '<button class="xu_pc_dock-item" id="xu_pc_dock_top" type="button">' +
        '<i class="xu_icon xu_icon--sm" aria-hidden="true">vertical_align_top</i><span>回顶</span>' +
      '</button>';
    xu_document.body.appendChild(xu_dock);

    var xu_service = xu_document.getElementById('xu_pc_dock_service');
    if (xu_service) {
      xu_service.addEventListener('click', function () {
        if (xu_window.xu_toast) {
          xu_window.xu_toast('客服提示：请在“关于”页查看安全互助公约', 'info');
        }
      });
    }
    var xu_top = xu_document.getElementById('xu_pc_dock_top');
    if (xu_top) {
      xu_top.addEventListener('click', function () {
        xu_window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /**
   * 追加 PC 公共页脚（页面已有 footer 时不重复注入）
   */
  function xu_pcMountFooter() {
    if (xu_document.querySelector('footer')) {
      return;
    }
    var xu_footer = xu_document.createElement('footer');
    xu_footer.className = 'xu_pc_footer';
    xu_footer.setAttribute('role', 'contentinfo');
    xu_footer.innerHTML = xu_pcFooterHtml();
    xu_document.body.appendChild(xu_footer);
    console.log('[xu_pc_nav] 公共页脚已注入');
  }

  /**
   * 注入统一 PC 顶部导航
   */
  function xu_pcMountNav() {
    if (xu_document.querySelector('.xu_pc_nav')) {
      xu_pcMountFooter();
      return;
    }
    var xu_key = xu_pcPageKey();
    var xu_nav = xu_document.createElement('header');
    xu_nav.className = 'xu_pc_nav';
    xu_nav.setAttribute('role', 'banner');
    xu_nav.innerHTML = xu_pcNavHtml(xu_key, xu_pcReadAuth());

    xu_document.body.insertBefore(xu_nav, xu_document.body.firstChild);
    xu_document.body.classList.add('xu_pc_has-nav', 'xu_pc_page-' + xu_key);

    /**
     * 同步 body 顶部内边距与固定导航高度变量
     */
    function xu_pcSyncOffset() {
      var xu_height = xu_nav.offsetHeight;
      xu_document.body.style.paddingTop = xu_height + 'px';
      xu_document.documentElement.style.setProperty('--xu_pc_nav_h', xu_height + 'px');
    }

    xu_pcSyncOffset();
    xu_window.addEventListener('resize', xu_pcSyncOffset);
    xu_pcBindSearch();
    xu_pcMountDock();
    console.log('[xu_pc_nav] 顶部导航已注入，当前页：' + xu_key);
    xu_pcMountFooter();
  }

  if (xu_document.readyState === 'loading') {
    xu_document.addEventListener('DOMContentLoaded', xu_pcMountNav);
  } else {
    xu_pcMountNav();
  }
})(window, document);
