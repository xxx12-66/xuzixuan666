// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_form = document.getElementById('xu_conn_form');
  var xu_usernameInput = document.getElementById('xu_username');
  var xu_passwordInput = document.getElementById('xu_password');
  var xu_submitButton = document.getElementById('xu_submit');
  var xu_statusBox = document.getElementById('xu_status');

  if (!xu_form || !xu_submitButton) {
    return;
  }

  /**
   * 显示连接状态提示
   * @param {string} xu_type info / success / error
   * @param {string} xu_message 提示内容
   */
  function xu_showStatus(xu_type, xu_message) {
    xu_statusBox.className = 'xu_status xu_status--' + xu_type;
    xu_statusBox.textContent = xu_message;
    xu_statusBox.hidden = false;
  }

  /**
   * 切换按钮加载状态
   * @param {boolean} xu_loading 是否正在连接
   */
  function xu_setLoading(xu_loading) {
    xu_submitButton.disabled = xu_loading;
    xu_submitButton.textContent = xu_loading ? '正在连接…' : '连接数据库';
  }

  /**
   * 提交连接请求
   * @param {Event} xu_event 表单提交事件
   */
  function xu_handleSubmit(xu_event) {
    xu_event.preventDefault();

    var xu_username = xu_usernameInput.value.trim();
    var xu_password = xu_passwordInput.value;

    if (!xu_username || !xu_password) {
      xu_showStatus('error', '请输入用户名和密码');
      return;
    }

    xu_setLoading(true);
    xu_showStatus('info', '正在连接数据库…');

    fetch('/api/xu_test_connection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ xu_username: xu_username, xu_password: xu_password })
    })
      .then(function (xu_response) {
        return xu_response.json().then(function (xu_data) {
          return { xu_status: xu_response.status, xu_data: xu_data };
        });
      })
      .then(function (xu_result) {
        console.log('[xu_database] 服务器返回（HTTP ' + xu_result.xu_status + '）：', xu_result.xu_data);

        if (xu_result.xu_data && xu_result.xu_data.xu_success) {
          var xu_message = xu_result.xu_data.xu_message;
          if (xu_result.xu_data.xu_version) {
            xu_message += '，MySQL 版本 ' + xu_result.xu_data.xu_version;
          }
          xu_showStatus('success', xu_message);
          return;
        }

        xu_showStatus('error', (xu_result.xu_data && xu_result.xu_data.xu_message) || '连接失败');
      })
      .catch(function (xu_error) {
        console.error('[xu_database] 请求失败：', xu_error);
        xu_showStatus('error', '请求失败：无法连接后端服务，请先运行 xu_start.bat');
      })
      .finally(function () {
        xu_setLoading(false);
      });
  }

  xu_form.addEventListener('submit', xu_handleSubmit);
})();
