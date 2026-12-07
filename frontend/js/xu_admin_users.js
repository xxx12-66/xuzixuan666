// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  if (!window.xu_admin_requireAdmin || !window.xu_admin_requireAdmin()) {
    return;
  }
  if (!window.xu_admin_initLayout) {
    return;
  }

  window.xu_admin_initLayout({ active: 'users' });

  var xu_state = { page: 1, size: 8, kw: '', total: 0, list: [] };
  var xu_currentUser = null;
  var xu_submitting = false;

  var xu_roleOptions = [
    { value: 'user', label: '普通用户' },
    { value: 'admin', label: '管理员' }
  ];

  var xu_listNode = document.getElementById('xu_admin_users_list');
  var xu_pagerNode = document.getElementById('xu_admin_users_pager');
  var xu_countNode = document.getElementById('xu_admin_users_count');
  var xu_searchForm = document.getElementById('xu_admin_users_search');
  var xu_kwInput = document.getElementById('xu_admin_users_kw');
  var xu_addBtn = document.getElementById('xu_admin_users_add');
  var xu_modalTitle = document.getElementById('xu_admin_user_modal_title');
  var xu_errorNode = document.getElementById('xu_admin_user_error');
  var xu_form = document.getElementById('xu_admin_user_form');
  var xu_submitBtn = document.getElementById('xu_admin_user_submit');
  var xu_usernameInput = document.getElementById('xu_admin_user_username');
  var xu_passwordField = document.getElementById('xu_admin_user_password_field');
  var xu_passwordInput = document.getElementById('xu_admin_user_password');
  var xu_nicknameInput = document.getElementById('xu_admin_user_nickname');
  var xu_emailInput = document.getElementById('xu_admin_user_email');
  var xu_roleSelect = document.getElementById('xu_admin_user_role');

  /**
   * 渲染用户列表
   * @param {Array} xu_list 用户列表
   */
  function xu_renderList(xu_list) {
    if (!xu_listNode) {
      return;
    }
    if (!xu_list || xu_list.length === 0) {
      xu_listNode.innerHTML = xu_admin_emptyHtml('没有找到符合条件的用户');
      return;
    }
    xu_listNode.innerHTML = xu_list.map(function (xu_user) {
      return '<article class="xu_admin-row">' +
        '<div class="xu_admin-row-head">' +
        '<span class="xu_admin-row-icon xu_admin-row-icon--avatar"><img src="/images/avatar-default.svg" alt="' + xu_admin_escape(xu_user.nickname) + '" loading="lazy"></span>' +
        '<div class="xu_admin-row-main">' +
        '<h2 class="xu_admin-row-title">' + xu_admin_escape(xu_user.nickname) +
        '<span class="xu_admin-badge xu_admin-badge--' + xu_admin_escape(xu_user.role) + '">' + xu_admin_escape(xu_admin_role(xu_user.role)) + '</span>' +
        '</h2>' +
        '<p class="xu_admin-row-sub">@' + xu_admin_escape(xu_user.username) + ' · ' + xu_admin_escape(xu_user.email || '未填写邮箱') + '</p>' +
        '</div>' +
        '</div>' +
        '<div class="xu_admin-row-meta">' +
        '<span>用户 ID：' + xu_admin_escape(xu_user.id) + '</span>' +
        '<span>电话：' + xu_admin_escape(xu_user.phone || '未填写') + '</span>' +
        '<span>发布 ' + xu_admin_escape(Number(xu_user.itemCount) || 0) + ' 件</span>' +
        '<span>注册：' + xu_admin_escape(xu_admin_formatTime(xu_user.createdAt)) + '</span>' +
        '</div>' +
        '<div class="xu_admin-row-actions">' +
        '<button class="xu_btn xu_btn--ghost" type="button" data-xu-user-action="edit" data-xu-user-id="' + xu_admin_escape(xu_user.id) + '">编辑</button>' +
        '<button class="xu_btn xu_btn--danger" type="button" data-xu-user-action="delete" data-xu-user-id="' + xu_admin_escape(xu_user.id) + '">删除</button>' +
        '</div></article>';
    }).join('');
  }

  /**
   * 加载用户列表
   */
  function xu_loadUsers() {
    if (xu_listNode) {
      xu_listNode.innerHTML = xu_admin_loadingHtml('正在读取用户…');
    }
    var xu_url = '/api/admin/users?page=' + xu_state.page + '&size=' + xu_state.size;
    if (xu_state.kw) {
      xu_url += '&kw=' + encodeURIComponent(xu_state.kw);
    }

    xu_admin_api(xu_url)
      .then(function (xu_data) {
        console.log('[xu_admin_users] 列表数据：', xu_data);
        xu_state.total = Number(xu_data.total) || 0;
        xu_state.list = Array.isArray(xu_data.list) ? xu_data.list : [];
        xu_state.page = Number(xu_data.page) || xu_state.page;
        xu_state.size = Number(xu_data.size) || xu_state.size;
        xu_renderList(xu_state.list);
        xu_admin_renderPager(xu_pagerNode, xu_state, function (xu_next) {
          xu_state.page = xu_next;
          xu_loadUsers();
        });
        if (xu_countNode) {
          xu_countNode.textContent = '共 ' + xu_state.total + ' 位用户' + (xu_state.kw ? '，关键词「' + xu_state.kw + '」' : '');
        }
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_users] 加载失败：', xu_error);
        if (xu_listNode) {
          xu_listNode.innerHTML = '<div class="xu_admin-status xu_admin-status--error">用户加载失败：' +
            xu_admin_escape(xu_error.message) + '</div>' +
            '<button class="xu_btn xu_btn--ghost xu_btn--block" type="button" id="xu_admin_users_retry">重新加载</button>';
          var xu_retry = document.getElementById('xu_admin_users_retry');
          if (xu_retry) {
            xu_retry.addEventListener('click', xu_loadUsers);
          }
        }
        if (xu_countNode) {
          xu_countNode.textContent = '用户读取失败';
        }
      });
  }

  /**
   * 打开新增/编辑弹窗
   * @param {object|null} xu_user 用户，传 null 表示新增
   */
  function xu_openModal(xu_user) {
    xu_currentUser = xu_user || null;
    var xu_isEdit = !!xu_currentUser;
    if (xu_modalTitle) {
      xu_modalTitle.textContent = xu_isEdit ? '编辑用户 #' + xu_currentUser.id : '新增用户';
    }
    if (xu_errorNode) {
      xu_errorNode.textContent = '';
    }
    xu_usernameInput.value = xu_isEdit ? (xu_currentUser.username || '') : '';
    xu_usernameInput.readOnly = xu_isEdit;
    if (xu_passwordField) {
      xu_passwordField.classList.toggle('xu_hide', xu_isEdit);
    }
    if (xu_passwordInput) {
      xu_passwordInput.value = '';
    }
    xu_nicknameInput.value = xu_isEdit ? (xu_currentUser.nickname || '') : '';
    xu_emailInput.value = xu_isEdit ? (xu_currentUser.email || '') : '';
    xu_admin_fillSelect(xu_roleSelect, xu_roleOptions, xu_isEdit ? xu_currentUser.role : 'user');
    xu_admin_openModal('xu_admin_user_modal');
  }

  /**
   * 提交用户修改
   * @param {Event} xu_event 提交事件
   */
  function xu_submitForm(xu_event) {
    xu_event.preventDefault();
    if (xu_submitting) {
      return;
    }
    var xu_isEdit = !!xu_currentUser;
    var xu_username = xu_usernameInput.value.trim();
    var xu_password = xu_passwordInput ? xu_passwordInput.value : '';
    var xu_nickname = xu_nicknameInput.value.trim();
    var xu_email = xu_emailInput.value.trim();
    var xu_role = xu_roleSelect.value;

    if (!xu_isEdit && !xu_username) {
      if (xu_errorNode) {
        xu_errorNode.textContent = '用户名不能为空';
      }
      xu_admin_toast('用户名不能为空', 'error');
      return;
    }
    if (!xu_isEdit && xu_password.length < 6) {
      if (xu_errorNode) {
        xu_errorNode.textContent = '密码长度不能少于 6 位';
      }
      xu_admin_toast('密码长度不能少于 6 位', 'error');
      return;
    }
    if (!xu_nickname) {
      if (xu_errorNode) {
        xu_errorNode.textContent = '昵称不能为空';
      }
      xu_admin_toast('昵称不能为空', 'error');
      return;
    }
    if (xu_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(xu_email)) {
      if (xu_errorNode) {
        xu_errorNode.textContent = '邮箱格式不正确';
      }
      xu_admin_toast('邮箱格式不正确', 'error');
      return;
    }
    if (['user', 'admin'].indexOf(xu_role) < 0) {
      if (xu_errorNode) {
        xu_errorNode.textContent = '角色取值不合法';
      }
      return;
    }
    if (xu_errorNode) {
      xu_errorNode.textContent = '';
    }

    xu_submitting = true;
    if (xu_submitBtn) {
      xu_submitBtn.disabled = true;
      xu_submitBtn.textContent = '提交中…';
    }

    var xu_request = xu_isEdit
      ? xu_admin_api('/api/admin/users/' + xu_currentUser.id, {
        method: 'PUT',
        body: { nickname: xu_nickname, email: xu_email, role: xu_role }
      })
      : xu_admin_api('/api/admin/users', {
        method: 'POST',
        body: { username: xu_username, password: xu_password, nickname: xu_nickname, email: xu_email, role: xu_role }
      });

    xu_request
      .then(function (xu_data) {
        console.log('[xu_admin_users] 保存成功：', xu_data);
        xu_admin_toast(xu_isEdit ? '修改用户成功' : '新增用户成功', 'success');
        xu_admin_closeModal('xu_admin_user_modal');
        if (!xu_isEdit) {
          xu_state.page = 1;
        }
        xu_loadUsers();
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_users] 保存失败：', xu_error);
        if (xu_errorNode) {
          xu_errorNode.textContent = xu_error.message;
        }
        xu_admin_toast(xu_error.message, 'error');
      })
      .then(function () {
        xu_submitting = false;
        if (xu_submitBtn) {
          xu_submitBtn.disabled = false;
          xu_submitBtn.textContent = '保存';
        }
      });
  }

  /**
   * 删除用户
   * @param {object} xu_user 用户
   */
  function xu_deleteUser(xu_user) {
    xu_admin_confirm('确定删除用户「' + (xu_user.nickname || xu_user.username) + '」吗？删除后不可恢复。', '删除用户')
      .then(function (xu_ok) {
        if (!xu_ok) {
          return null;
        }
        return xu_admin_api('/api/admin/users/' + xu_user.id, { method: 'DELETE' }).then(function (xu_data) {
          console.log('[xu_admin_users] 删除成功：', xu_data);
          xu_admin_toast('删除用户成功', 'success');
          if (xu_state.list.length === 1 && xu_state.page > 1) {
            xu_state.page -= 1;
          }
          xu_loadUsers();
        });
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_users] 删除失败：', xu_error);
        xu_admin_toast(xu_error.message || '删除失败', 'error');
      });
  }

  if (xu_searchForm) {
    xu_searchForm.addEventListener('submit', function (xu_event) {
      xu_event.preventDefault();
      xu_state.kw = xu_kwInput ? xu_kwInput.value.trim() : '';
      xu_state.page = 1;
      xu_loadUsers();
    });
  }

  if (xu_kwInput) {
    xu_kwInput.addEventListener('input', xu_admin_debounce(function () {
      var xu_kw = xu_kwInput.value.trim();
      if (xu_kw === xu_state.kw) {
        return;
      }
      xu_state.kw = xu_kw;
      xu_state.page = 1;
      xu_loadUsers();
    }, 420));
  }

  if (xu_addBtn) {
    xu_addBtn.addEventListener('click', function () {
      xu_openModal(null);
    });
  }

  if (xu_listNode) {
    xu_listNode.addEventListener('click', function (xu_event) {
      var xu_btn = xu_event.target.closest('[data-xu-user-action]');
      if (!xu_btn) {
        return;
      }
      var xu_id = parseInt(xu_btn.getAttribute('data-xu-user-id'), 10);
      var xu_user = xu_state.list.filter(function (xu_row) {
        return Number(xu_row.id) === xu_id;
      })[0];
      if (!xu_user) {
        xu_admin_toast('未找到该用户，请刷新列表', 'error');
        return;
      }
      if (xu_btn.getAttribute('data-xu-user-action') === 'edit') {
        xu_openModal(xu_user);
      } else {
        xu_deleteUser(xu_user);
      }
    });
  }

  if (xu_form) {
    xu_form.addEventListener('submit', xu_submitForm);
  }

  xu_loadUsers();
})();
