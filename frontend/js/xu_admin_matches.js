// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  if (!window.xu_admin_requireAdmin || !window.xu_admin_requireAdmin()) {
    return;
  }
  if (!window.xu_admin_initLayout) {
    return;
  }

  window.xu_admin_initLayout({ active: 'matches' });

  var xu_state = { page: 1, size: 8, kw: '', total: 0, list: [] };
  var xu_users = [];
  var xu_items = [];
  var xu_currentRow = null;
  var xu_submitting = false;

  var xu_statusOptions = [
    { value: 'success', label: '成功' },
    { value: 'failed', label: '失败' },
    { value: 'pending', label: '待处理' }
  ];

  var xu_listNode = document.getElementById('xu_admin_matches_list');
  var xu_pagerNode = document.getElementById('xu_admin_matches_pager');
  var xu_countNode = document.getElementById('xu_admin_matches_count');
  var xu_searchForm = document.getElementById('xu_admin_matches_search');
  var xu_kwInput = document.getElementById('xu_admin_matches_kw');
  var xu_addBtn = document.getElementById('xu_admin_matches_add');
  var xu_modalTitle = document.getElementById('xu_admin_match_modal_title');
  var xu_errorNode = document.getElementById('xu_admin_match_error');
  var xu_form = document.getElementById('xu_admin_match_form');
  var xu_submitBtn = document.getElementById('xu_admin_match_submit');
  var xu_userField = document.getElementById('xu_admin_match_user_field');
  var xu_itemField = document.getElementById('xu_admin_match_item_field');
  var xu_demandField = document.getElementById('xu_admin_match_demand_field');
  var xu_userSelect = document.getElementById('xu_admin_match_user');
  var xu_itemSelect = document.getElementById('xu_admin_match_item');
  var xu_demandInput = document.getElementById('xu_admin_match_demand');
  var xu_scoreInput = document.getElementById('xu_admin_match_score');
  var xu_statusSelect = document.getElementById('xu_admin_match_status');
  var xu_explanationInput = document.getElementById('xu_admin_match_explanation');

  xu_admin_fillSelect(xu_statusSelect, xu_statusOptions, 'success');

  /**
   * 渲染匹配记录
   * @param {Array} xu_list 记录列表
   */
  function xu_renderList(xu_list) {
    if (!xu_listNode) {
      return;
    }
    if (!xu_list || xu_list.length === 0) {
      xu_listNode.innerHTML = xu_admin_emptyHtml('没有找到符合条件的匹配记录');
      return;
    }
    xu_listNode.innerHTML = xu_list.map(function (xu_row) {
      var xu_score = Math.max(0, Math.min(100, Number(xu_row.matchScore) || 0));
      var xu_iconHtml = xu_row.resultItemImagePath
        ? '<img src="' + xu_admin_escape(xu_row.resultItemImagePath) + '" alt="' + xu_admin_escape(xu_row.resultItemTitle) + '" loading="lazy">'
        : '<i class="xu_icon">auto_awesome</i>';

      return '<article class="xu_admin-row">' +
        '<div class="xu_admin-row-head">' +
        '<span class="xu_admin-row-icon">' + xu_iconHtml + '</span>' +
        '<div class="xu_admin-row-main">' +
        '<h2 class="xu_admin-row-title">' +
        xu_admin_escape(xu_row.userNickname || ('用户 #' + xu_row.userId)) + ' → ' + xu_admin_escape(xu_row.resultItemTitle || ('物品 #' + xu_row.resultItemId)) +
        '<span class="xu_admin-badge xu_admin-badge--' + xu_admin_escape(xu_row.status) + '">' + xu_admin_escape(xu_admin_matchStatus(xu_row.status)) + '</span>' +
        '</h2>' +
        '<p class="xu_admin-row-sub">记录 #' + xu_admin_escape(xu_row.id) + ' · ' + xu_admin_escape(xu_admin_formatTime(xu_row.createdAt)) + '</p>' +
        '</div>' +
        '</div>' +
        '<div class="xu_admin-score">' +
        '<span class="xu_admin-score-track"><span class="xu_admin-score-bar" style="width:' + xu_score.toFixed(1) + '%"></span></span>' +
        '<span class="xu_admin-score-value">' + xu_score.toFixed(1) + ' 分</span>' +
        '</div>' +
        '<div class="xu_admin-row-meta">' +
        '<span>用户 ID：' + xu_admin_escape(xu_row.userId) + '</span>' +
        '<span>结果物品 ID：' + xu_admin_escape(xu_row.resultItemId) + '</span>' +
        '</div>' +
        (xu_row.llmExplanation ? '<p class="xu_admin-explain">' + xu_admin_escape(xu_row.llmExplanation) + '</p>' : '') +
        '<div class="xu_admin-row-actions">' +
        '<button class="xu_btn xu_btn--ghost" type="button" data-xu-match-action="edit" data-xu-match-id="' + xu_admin_escape(xu_row.id) + '">编辑</button>' +
        '<button class="xu_btn xu_btn--danger" type="button" data-xu-match-action="delete" data-xu-match-id="' + xu_admin_escape(xu_row.id) + '">删除记录</button>' +
        '</div></article>';
    }).join('');
  }

  /**
   * 加载匹配记录
   */
  function xu_loadMatches() {
    if (xu_listNode) {
      xu_listNode.innerHTML = xu_admin_loadingHtml('正在读取匹配记录…');
    }
    var xu_url = '/api/admin/matches?page=' + xu_state.page + '&size=' + xu_state.size;
    if (xu_state.kw) {
      xu_url += '&kw=' + encodeURIComponent(xu_state.kw);
    }

    xu_admin_api(xu_url)
      .then(function (xu_data) {
        console.log('[xu_admin_matches] 列表数据：', xu_data);
        xu_state.total = Number(xu_data.total) || 0;
        xu_state.list = Array.isArray(xu_data.list) ? xu_data.list : [];
        xu_state.page = Number(xu_data.page) || xu_state.page;
        xu_state.size = Number(xu_data.size) || xu_state.size;
        xu_renderList(xu_state.list);
        xu_admin_renderPager(xu_pagerNode, xu_state, function (xu_next) {
          xu_state.page = xu_next;
          xu_loadMatches();
        });
        if (xu_countNode) {
          xu_countNode.textContent = '共 ' + xu_state.total + ' 条匹配记录' + (xu_state.kw ? '，关键词「' + xu_state.kw + '」' : '');
        }
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_matches] 加载失败：', xu_error);
        if (xu_listNode) {
          xu_listNode.innerHTML = '<div class="xu_admin-status xu_admin-status--error">匹配记录加载失败：' +
            xu_admin_escape(xu_error.message) + '</div>' +
            '<button class="xu_btn xu_btn--ghost xu_btn--block" type="button" id="xu_admin_matches_retry">重新加载</button>';
          var xu_retry = document.getElementById('xu_admin_matches_retry');
          if (xu_retry) {
            xu_retry.addEventListener('click', xu_loadMatches);
          }
        }
        if (xu_countNode) {
          xu_countNode.textContent = '匹配记录读取失败';
        }
      });
  }

  /**
   * 加载用户与物品下拉数据
   * @returns {Promise<void>}
   */
  function xu_loadOptions() {
    if (xu_users.length > 0 && xu_items.length > 0) {
      return Promise.resolve();
    }
    return Promise.all([
      xu_admin_api('/api/admin/users?page=1&size=100'),
      xu_admin_api('/api/admin/items?page=1&size=100')
    ]).then(function (xu_result) {
      xu_users = Array.isArray(xu_result[0] && xu_result[0].list) ? xu_result[0].list : [];
      xu_items = Array.isArray(xu_result[1] && xu_result[1].list) ? xu_result[1].list : [];
      console.log('[xu_admin_matches] 下拉数据：用户 ' + xu_users.length + ' 位，物品 ' + xu_items.length + ' 件');
    });
  }

  /**
   * 打开新增/编辑弹窗
   * @param {object|null} xu_row 匹配记录，传 null 表示新增
   */
  function xu_openModal(xu_row) {
    xu_currentRow = xu_row || null;
    var xu_isEdit = !!xu_currentRow;
    if (xu_modalTitle) {
      xu_modalTitle.textContent = xu_isEdit ? '编辑匹配记录 #' + xu_currentRow.id : '新增匹配记录';
    }
    if (xu_errorNode) {
      xu_errorNode.textContent = '';
    }
    if (xu_userField) {
      xu_userField.classList.toggle('xu_hide', xu_isEdit);
    }
    if (xu_itemField) {
      xu_itemField.classList.toggle('xu_hide', xu_isEdit);
    }
    if (xu_demandField) {
      xu_demandField.classList.toggle('xu_hide', xu_isEdit);
    }

    xu_admin_fillSelect(xu_userSelect, xu_users.map(function (xu_user) {
      return { value: xu_user.id, label: (xu_user.nickname || xu_user.username) + '（@' + xu_user.username + '）' };
    }), xu_isEdit ? xu_currentRow.userId : (xu_users[0] ? xu_users[0].id : ''));
    xu_admin_fillSelect(xu_itemSelect, xu_items.map(function (xu_item) {
      return { value: xu_item.id, label: '#' + xu_item.id + ' ' + xu_item.title };
    }), xu_isEdit ? xu_currentRow.resultItemId : (xu_items[0] ? xu_items[0].id : ''));
    xu_admin_fillSelect(xu_statusSelect, xu_statusOptions, xu_isEdit ? xu_currentRow.status : 'success');

    xu_demandInput.value = '';
    xu_scoreInput.value = xu_isEdit ? String(Number(xu_currentRow.matchScore) || 0) : '';
    xu_explanationInput.value = xu_isEdit ? (xu_currentRow.llmExplanation || '') : '';

    xu_admin_openModal('xu_admin_match_modal');
  }

  /**
   * 校验并读取表单值
   * @returns {{ok:boolean, message?:string, value?:object}}
   */
  function xu_validateForm() {
    var xu_isEdit = !!xu_currentRow;
    var xu_score = Number(xu_scoreInput.value);
    var xu_status = xu_statusSelect.value;

    if (!Number.isFinite(xu_score) || xu_score < 0 || xu_score > 100) {
      return { ok: false, message: '匹配分需为 0-100 之间的数字' };
    }
    if (xu_statusOptions.map(function (xu_option) {
      return xu_option.value;
    }).indexOf(xu_status) < 0) {
      return { ok: false, message: '状态取值不合法' };
    }
    if (xu_isEdit) {
      return {
        ok: true,
        value: {
          matchScore: xu_score,
          llmExplanation: xu_explanationInput.value.trim(),
          status: xu_status
        }
      };
    }

    var xu_userId = parseInt(xu_userSelect.value, 10);
    var xu_resultItemId = parseInt(xu_itemSelect.value, 10);
    var xu_demandText = xu_demandInput.value.trim();
    if (!Number.isFinite(xu_userId) || xu_userId < 1) {
      return { ok: false, message: '请选择用户' };
    }
    if (!Number.isFinite(xu_resultItemId) || xu_resultItemId < 1) {
      return { ok: false, message: '请选择结果物品' };
    }
    if (!xu_demandText) {
      return { ok: false, message: '请填写需求特征' };
    }
    var xu_demand;
    try {
      xu_demand = JSON.parse(xu_demandText);
    } catch (xu_parseError) {
      return { ok: false, message: '需求特征需为合法 JSON' };
    }
    if (!xu_demand || typeof xu_demand !== 'object') {
      return { ok: false, message: '需求特征需为 JSON 对象' };
    }

    return {
      ok: true,
      value: {
        userId: xu_userId,
        resultItemId: xu_resultItemId,
        demandFeatures: xu_demand,
        matchScore: xu_score,
        llmExplanation: xu_explanationInput.value.trim(),
        status: xu_status
      }
    };
  }

  /**
   * 提交表单
   * @param {Event} xu_event 提交事件
   */
  function xu_submitForm(xu_event) {
    xu_event.preventDefault();
    if (xu_submitting) {
      return;
    }
    var xu_result = xu_validateForm();
    if (!xu_result.ok) {
      if (xu_errorNode) {
        xu_errorNode.textContent = xu_result.message;
      }
      xu_admin_toast(xu_result.message, 'error');
      return;
    }
    if (xu_errorNode) {
      xu_errorNode.textContent = '';
    }

    var xu_isEdit = !!xu_currentRow;
    xu_submitting = true;
    if (xu_submitBtn) {
      xu_submitBtn.disabled = true;
      xu_submitBtn.textContent = '提交中…';
    }

    var xu_request = xu_isEdit
      ? xu_admin_api('/api/admin/matches/' + xu_currentRow.id, { method: 'PUT', body: xu_result.value })
      : xu_admin_api('/api/admin/matches', { method: 'POST', body: xu_result.value });

    xu_request
      .then(function (xu_data) {
        console.log('[xu_admin_matches] 保存成功：', xu_data);
        xu_admin_toast(xu_isEdit ? '修改匹配记录成功' : '新增匹配记录成功', 'success');
        xu_admin_closeModal('xu_admin_match_modal');
        if (!xu_isEdit) {
          xu_state.page = 1;
        }
        xu_loadMatches();
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_matches] 保存失败：', xu_error);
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
   * 确保下拉数据后打开弹窗
   * @param {object|null} xu_row 记录
   */
  function xu_readyModal(xu_row) {
    xu_loadOptions()
      .then(function () {
        xu_openModal(xu_row || null);
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_matches] 下拉数据加载失败：', xu_error);
        xu_admin_toast('下拉数据加载失败：' + xu_error.message, 'error');
      });
  }

  /**
   * 删除匹配记录
   * @param {object} xu_row 记录
   */
  function xu_deleteMatch(xu_row) {
    xu_admin_confirm('确定删除记录 #' + xu_row.id + ' 吗？删除后不可恢复。', '删除匹配记录')
      .then(function (xu_ok) {
        if (!xu_ok) {
          return null;
        }
        return xu_admin_api('/api/admin/matches/' + xu_row.id, { method: 'DELETE' }).then(function (xu_data) {
          console.log('[xu_admin_matches] 删除成功：', xu_data);
          xu_admin_toast('删除匹配记录成功', 'success');
          if (xu_state.list.length === 1 && xu_state.page > 1) {
            xu_state.page -= 1;
          }
          xu_loadMatches();
        });
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_matches] 删除失败：', xu_error);
        xu_admin_toast(xu_error.message || '删除失败', 'error');
      });
  }

  if (xu_searchForm) {
    xu_searchForm.addEventListener('submit', function (xu_event) {
      xu_event.preventDefault();
      xu_state.kw = xu_kwInput ? xu_kwInput.value.trim() : '';
      xu_state.page = 1;
      xu_loadMatches();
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
      xu_loadMatches();
    }, 420));
  }

  if (xu_addBtn) {
    xu_addBtn.addEventListener('click', function () {
      xu_readyModal(null);
    });
  }

  if (xu_listNode) {
    xu_listNode.addEventListener('click', function (xu_event) {
      var xu_btn = xu_event.target.closest('[data-xu-match-action]');
      if (!xu_btn) {
        return;
      }
      var xu_id = parseInt(xu_btn.getAttribute('data-xu-match-id'), 10);
      var xu_row = xu_state.list.filter(function (xu_record) {
        return Number(xu_record.id) === xu_id;
      })[0];
      if (!xu_row) {
        xu_admin_toast('未找到该记录，请刷新列表', 'error');
        return;
      }
      if (xu_btn.getAttribute('data-xu-match-action') === 'edit') {
        xu_readyModal(xu_row);
      } else {
        xu_deleteMatch(xu_row);
      }
    });
  }

  if (xu_form) {
    xu_form.addEventListener('submit', xu_submitForm);
  }

  xu_loadMatches();
})();
