// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_form = document.getElementById('xu_reg_form');
  var xu_usernameInput = document.getElementById('xu_reg_username');
  var xu_nicknameInput = document.getElementById('xu_reg_nickname');
  var xu_emailInput = document.getElementById('xu_reg_email');
  var xu_passwordInput = document.getElementById('xu_reg_password');
  var xu_confirmInput = document.getElementById('xu_reg_confirm');
  var xu_errorBox = document.getElementById('xu_reg_error');
  var xu_submitBtn = document.getElementById('xu_reg_submit');
  var xu_loginLink = document.getElementById('xu_reg_login_link');

  if (!xu_form) {
    return;
  }

  var xu_usernamePattern = /^[A-Za-z0-9_]{4,20}$/;
  var xu_emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /**
   * 显示注册错误
   * @param {string} xu_message 错误提示
   */
  function xu_regShowError(xu_message) {
    if (!xu_errorBox) {
      return;
    }
    xu_errorBox.textContent = xu_message;
    xu_errorBox.hidden = false;
    console.error('[xu_register] ' + xu_message);
  }

  /**
   * 隐藏注册错误
   */
  function xu_regHideError() {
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
  function xu_regMarkField(xu_input, xu_invalid) {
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
   * 报错并聚焦字段
   * @param {HTMLElement} xu_input 输入框
   * @param {string} xu_message 提示
   */
  function xu_regFail(xu_input, xu_message) {
    xu_regMarkField(xu_input, true);
    xu_regShowError(xu_message);
    if (xu_input) {
      xu_input.focus();
    }
  }

  /**
   * 保留登录页的 redirect 参数
   */
  function xu_regKeepRedirect() {
    var xu_redirect = xu_query('redirect');
    if (xu_redirect && xu_loginLink) {
      xu_loginLink.setAttribute('href', 'login.html?redirect=' + encodeURIComponent(xu_redirect));
    }
  }

  [xu_usernameInput, xu_nicknameInput, xu_emailInput, xu_passwordInput, xu_confirmInput].forEach(function (xu_input) {
    if (!xu_input) {
      return;
    }
    xu_input.addEventListener('input', function () {
      xu_regHideError();
      xu_regMarkField(xu_input, false);
    });
  });

  xu_form.addEventListener('submit', function (xu_event) {
    xu_event.preventDefault();
    xu_regHideError();

    var xu_username = String(xu_usernameInput.value || '').trim();
    var xu_nickname = String(xu_nicknameInput.value || '').trim();
    var xu_email = String(xu_emailInput.value || '').trim();
    var xu_password = String(xu_passwordInput.value || '');
    var xu_confirm = String(xu_confirmInput.value || '');

    [xu_usernameInput, xu_nicknameInput, xu_emailInput, xu_passwordInput, xu_confirmInput].forEach(function (xu_input) {
      xu_regMarkField(xu_input, false);
    });

    if (!xu_username) {
      xu_regFail(xu_usernameInput, '请输入用户名');
      return;
    }
    if (!xu_usernamePattern.test(xu_username)) {
      xu_regFail(xu_usernameInput, '用户名需为 4-20 位字母、数字或下划线');
      return;
    }
    if (!xu_nickname) {
      xu_regFail(xu_nicknameInput, '请输入昵称');
      return;
    }
    if (xu_nickname.length > 20) {
      xu_regFail(xu_nicknameInput, '昵称不能超过 20 个字符');
      return;
    }
    if (!xu_email) {
      xu_regFail(xu_emailInput, '请输入邮箱');
      return;
    }
    if (!xu_emailPattern.test(xu_email)) {
      xu_regFail(xu_emailInput, '邮箱格式不正确，例如 name@campus.edu.cn');
      return;
    }
    if (!xu_password) {
      xu_regFail(xu_passwordInput, '请输入密码');
      return;
    }
    if (xu_password.length < 6) {
      xu_regFail(xu_passwordInput, '密码长度不能少于 6 位');
      return;
    }
    if (xu_password.length > 64) {
      xu_regFail(xu_passwordInput, '密码长度不能超过 64 位');
      return;
    }
    if (!xu_confirm) {
      xu_regFail(xu_confirmInput, '请再次输入密码');
      return;
    }
    if (xu_confirm !== xu_password) {
      xu_regFail(xu_confirmInput, '两次输入的密码不一致');
      return;
    }

    xu_submitBtn.disabled = true;
    xu_submitBtn.textContent = '注册中…';

    xu_api('/api/auth/register', {
      method: 'POST',
      body: {
        username: xu_username,
        nickname: xu_nickname,
        email: xu_email,
        password: xu_password
      }
    }).then(function (xu_data) {
      if (!xu_data || !xu_data.token) {
        throw new Error('注册返回数据缺少 token');
      }
      xu_setToken(xu_data.token);
      xu_setUser(xu_data.user || { username: xu_username, nickname: xu_nickname });
      console.log('[xu_register] 注册成功，用户：', xu_data.user);
      xu_toast('注册成功，正在进入个人中心', 'success', 1400);
      window.setTimeout(function () {
        window.location.href = 'profile.html';
      }, 620);
    }).catch(function (xu_error) {
      xu_submitBtn.disabled = false;
      xu_submitBtn.textContent = '注册并登录';
      xu_regShowError((xu_error && xu_error.message) || '注册失败，请稍后重试');
      xu_toast((xu_error && xu_error.message) || '注册失败，请稍后重试', 'error');
    });
  });

  xu_regKeepRedirect();

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('profile');
  }

  console.log('[xu_register] 注册页初始化完成');
})();
