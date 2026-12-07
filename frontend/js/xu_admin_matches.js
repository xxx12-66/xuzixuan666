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

  var xu_listNode = document.getElementById('xu_admin_matches_list');
  var xu_pagerNode = document.getElementById('xu_admin_matches_pager');
  var xu_countNode = document.getElementById('xu_admin_matches_count');
  var xu_searchForm = document.getElementById('xu_admin_matches_search');
  var xu_kwInput = document.getElementById('xu_admin_matches_kw');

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
      xu_deleteMatch(xu_row);
    });
  }

  xu_loadMatches();
})();
