// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_form = document.getElementById('xu_login_form');
  var xu_usernameInput = document.getElementById('xu_login_username');
  var xu_passwordInput = document.getElementById('xu_login_password');
  var xu_errorBox = document.getElementById('xu_login_error');
  var xu_submitBtn = document.getElementById('xu_login_submit');
  var xu_demoButtons = document.querySelectorAll('[data-xu-demo]');
  var xu_captchaInput = document.getElementById('xu_login_captcha');
  var xu_captchaCanvas = document.getElementById('xu_login_captcha_canvas');
  var xu_captchaRefresh = document.getElementById('xu_login_captcha_refresh');
  var xu_captchaCode = '';
  var XU_CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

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
   * 生成随机整数
   * @param {number} xu_min 最小值
   * @param {number} xu_max 最大值
   * @returns {number}
   */
  function xu_captchaRandomInt(xu_min, xu_max) {
    return Math.floor(Math.random() * (xu_max - xu_min + 1)) + xu_min;
  }

  /**
   * 生成并绘制 4 位图形验证码
   */
  function xu_generateCaptcha() {
    if (!xu_captchaCanvas) {
      return;
    }
    var xu_ctx = xu_captchaCanvas.getContext('2d');
    if (!xu_ctx) {
      return;
    }
    var xu_width = xu_captchaCanvas.width;
    var xu_height = xu_captchaCanvas.height;
    var xu_colors = ['#1a1a1a', '#8a6d00', '#1f5fa8', '#1f7a4d'];

    xu_ctx.clearRect(0, 0, xu_width, xu_height);
    xu_ctx.fillStyle = '#fffdf2';
    xu_ctx.fillRect(0, 0, xu_width, xu_height);

    for (var xu_i = 0; xu_i < 5; xu_i++) {
      xu_ctx.beginPath();
      xu_ctx.strokeStyle = 'rgba(122, 93, 0, ' + (0.12 + Math.random() * 0.18).toFixed(2) + ')';
      xu_ctx.lineWidth = 1;
      xu_ctx.moveTo(xu_captchaRandomInt(0, 20), xu_captchaRandomInt(0, xu_height));
      xu_ctx.lineTo(xu_captchaRandomInt(xu_width - 20, xu_width), xu_captchaRandomInt(0, xu_height));
      xu_ctx.stroke();
    }

    for (var xu_j = 0; xu_j < 24; xu_j++) {
      xu_ctx.beginPath();
      xu_ctx.fillStyle = 'rgba(26, 26, 26, ' + (0.10 + Math.random() * 0.18).toFixed(2) + ')';
      xu_ctx.arc(xu_captchaRandomInt(0, xu_width), xu_captchaRandomInt(0, xu_height), 1, 0, Math.PI * 2);
      xu_ctx.fill();
    }

    xu_captchaCode = '';
    for (var xu_k = 0; xu_k < 4; xu_k++) {
      var xu_char = XU_CAPTCHA_CHARS.charAt(xu_captchaRandomInt(0, XU_CAPTCHA_CHARS.length - 1));
      xu_captchaCode += xu_char;
      xu_ctx.save();
      xu_ctx.translate(13 + xu_k * 26, xu_height / 2 + xu_captchaRandomInt(-3, 3));
      xu_ctx.rotate((Math.random() - 0.5) * 0.36);
      xu_ctx.font = 'bold 21px "Segoe UI", Arial, sans-serif';
      xu_ctx.fillStyle = xu_colors[xu_k % xu_colors.length];
      xu_ctx.textAlign = 'center';
      xu_ctx.textBaseline = 'middle';
      xu_ctx.fillText(xu_char, 0, 0);
      xu_ctx.restore();
    }
  }

  /**
   * 刷新验证码并清空输入
   */
  function xu_refreshCaptcha() {
    xu_generateCaptcha();
    if (xu_captchaInput) {
      xu_captchaInput.value = '';
      xu_loginMarkField(xu_captchaInput, false);
      xu_captchaInput.focus();
    }
    xu_loginHideError();
    console.log('[xu_login] 验证码已刷新');
  }

  /**
   * 校验验证码输入
   * @returns {boolean} 是否通过
   */
  function xu_verifyCaptcha() {
    var xu_value = String(xu_captchaInput && xu_captchaInput.value || '').trim();
    if (!xu_value) {
      xu_loginMarkField(xu_captchaInput, true);
      xu_loginShowError('请输入验证码');
      if (xu_captchaInput) {
        xu_captchaInput.focus();
      }
      return false;
    }
    if (xu_value.toUpperCase() !== xu_captchaCode.toUpperCase()) {
      xu_loginMarkField(xu_captchaInput, true);
      xu_loginShowError('验证码错误，请重新输入');
      xu_generateCaptcha();
      xu_captchaInput.value = '';
      xu_captchaInput.focus();
      return false;
    }
    return true;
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

  [xu_usernameInput, xu_passwordInput, xu_captchaInput].forEach(function (xu_input) {
    if (!xu_input) {
      return;
    }
    xu_input.addEventListener('input', function () {
      xu_loginHideError();
      xu_loginMarkField(xu_input, false);
    });
  });

  if (xu_captchaCanvas) {
    xu_captchaCanvas.addEventListener('click', xu_refreshCaptcha);
    xu_captchaCanvas.addEventListener('keydown', function (xu_event) {
      if (xu_event.key === 'Enter' || xu_event.key === ' ') {
        xu_event.preventDefault();
        xu_refreshCaptcha();
      }
    });
  }
  if (xu_captchaRefresh) {
    xu_captchaRefresh.addEventListener('click', xu_refreshCaptcha);
  }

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
    if (!xu_verifyCaptcha()) {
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
      xu_generateCaptcha();
      if (xu_captchaInput) {
        xu_captchaInput.value = '';
      }
    });
  });

  xu_generateCaptcha();

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('profile');
  }

  console.log('[xu_login] 登录页初始化完成');
})();
