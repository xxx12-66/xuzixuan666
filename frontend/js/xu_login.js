// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_form = document.getElementById('xu_login_form');
  var xu_usernameInput = document.getElementById('xu_login_username');
  var xu_passwordInput = document.getElementById('xu_login_password');
  var xu_errorBox = document.getElementById('xu_login_error');
  var xu_submitBtn = document.getElementById('xu_login_submit');
  var xu_demoButtons = document.querySelectorAll('[data-xu-demo]');

  if (!xu_form) {
    return;
  }

  /**
   * 显示登录错误
   * @param {string} xu_message 错误提示
   */
  function xu_loginShowError(xu_message) {
    if (!xu_errorBox) {
      return;
    }
    xu_errorBox.textContent = xu_message;
    xu_errorBox.hidden = false;
    console.error('[xu_login] ' + xu_message);
  }

  /**
   * 隐藏登录错误
   */
  function xu_loginHideError() {
    if (xu_errorBox) {
      xu_errorBox.hidden = true;
      xu_errorBox.textContent = '';
    }
  }

  /**
   * 标记 / 取消字段错误样式
   * @param {HTMLElement} xu_input 输入框
   * @param {boolean} xu_invalid 是否错误
   */
  function xu_loginMarkField(xu_input, xu_invalid) {
    if (!xu_input) {
      return;
    }
    var xu_field = xu_input.closest('.xu_field');
    if (xu_field) {
      xu_field.classList.toggle('xu_field--error', xu_invalid);
    }
    xu_input.setAttribute('aria-invalid', xu_invalid ? 'true' : 'false');
  }

  /**
   * 校验 redirect 参数，只允许站内相对地址
   * @param {string} xu_raw 原始参数
   * @returns {string}
   */
  function xu_loginSafeRedirect(xu_raw) {
    var xu_target = String(xu_raw || '').trim();
    if (!xu_target) {
      return '';
    }
    if (/^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(xu_target)) {
      console.warn('[xu_login] 已忽略站外跳转地址：' + xu_target);
      return '';
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(xu_target)) {
      console.warn('[xu_login] 已忽略协议跳转地址：' + xu_target);
      return '';
    }
    if (/login\.html|register\.html/i.test(xu_target)) {
      return '';
    }
    return xu_target;
  }

  /**
   * 登录成功后跳转
   * @param {object} xu_user 用户信息
   */
  function xu_loginGoNext(xu_user) {
    var xu_target = xu_loginSafeRedirect(xu_query('redirect'));
    if (xu_target) {
      console.log('[xu_login] 回跳到：' + xu_target);
      window.location.href = xu_target;
      return;
    }
    var xu_isAdmin = xu_user && xu_user.role === 'admin';
    var xu_next = xu_isAdmin ? 'admin/index.html' : 'profile.html';
    console.log('[xu_login] 登录角色：' + (xu_isAdmin ? 'admin' : 'user') + '，跳转到：' + xu_next);
    window.location.href = xu_next;
  }

  Array.prototype.forEach.call(xu_demoButtons, function (xu_button) {
    xu_button.addEventListener('click', function () {
      var xu_parts = String(xu_button.getAttribute('data-xu-demo') || '').split('|');
      if (xu_parts.length !== 2) {
        return;
      }
      xu_usernameInput.value = xu_parts[0];
      xu_passwordInput.value = xu_parts[1];
      xu_loginHideError();
      xu_loginMarkField(xu_usernameInput, false);
      xu_loginMarkField(xu_passwordInput, false);
      xu_usernameInput.focus();
      console.log('[xu_login] 已填入测试账号：' + xu_parts[0]);
    });
  });

  [xu_usernameInput, xu_passwordInput].forEach(function (xu_input) {
    if (!xu_input) {
      return;
    }
    xu_input.addEventListener('input', function () {
      xu_loginHideError();
      xu_loginMarkField(xu_input, false);
    });
  });

  xu_form.addEventListener('submit', function (xu_event) {
    xu_event.preventDefault();
    xu_loginHideError();

    var xu_username = String(xu_usernameInput.value || '').trim();
    var xu_password = String(xu_passwordInput.value || '');

    if (!xu_username) {
      xu_loginMarkField(xu_usernameInput, true);
      xu_loginShowError('请输入用户名');
      xu_usernameInput.focus();
      return;
    }
    if (xu_username.length < 3 || xu_username.length > 20) {
      xu_loginMarkField(xu_usernameInput, true);
      xu_loginShowError('用户名长度需为 3-20 位');
      xu_usernameInput.focus();
      return;
    }
    if (!xu_password) {
      xu_loginMarkField(xu_passwordInput, true);
      xu_loginShowError('请输入密码');
      xu_passwordInput.focus();
      return;
    }
    if (xu_password.length < 6 || xu_password.length > 64) {
      xu_loginMarkField(xu_passwordInput, true);
      xu_loginShowError('密码长度需为 6-64 位');
      xu_passwordInput.focus();
      return;
    }

    xu_submitBtn.disabled = true;
    xu_submitBtn.textContent = '登录中…';

    xu_api('/api/auth/login', {
      method: 'POST',
      body: { username: xu_username, password: xu_password }
    }).then(function (xu_data) {
      if (!xu_data || !xu_data.token) {
        throw new Error('登录返回数据缺少 token');
      }
      xu_setToken(xu_data.token);
      xu_setUser(xu_data.user || { username: xu_username });
      console.log('[xu_login] 登录成功，用户：', xu_data.user);
      xu_toast('登录成功', 'success', 1200);
      window.setTimeout(function () {
        xu_loginGoNext(xu_data.user);
      }, 480);
    }).catch(function (xu_error) {
      xu_submitBtn.disabled = false;
      xu_submitBtn.textContent = '登录';
      xu_loginShowError((xu_error && xu_error.message) || '登录失败，请稍后重试');
      xu_toast((xu_error && xu_error.message) || '登录失败，请稍后重试', 'error');
    });
  });

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('profile');
  }

  console.log('[xu_login] 登录页初始化完成');
})();
