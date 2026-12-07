// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  if (!window.xu_admin_requireAdmin || !window.xu_admin_requireAdmin()) {
    return;
  }
  if (!window.xu_admin_initLayout) {
    return;
  }

  window.xu_admin_initLayout({ active: 'categories' });

  var xu_state = { all: [], filtered: [], page: 1, size: 8, kw: '' };
  var xu_currentId = 0;
  var xu_submitting = false;

  var xu_iconOptions = [
    { value: '/images/item-digital.svg', label: '数码' },
    { value: '/images/item-book.svg', label: '书籍' },
    { value: '/images/item-clothes.svg', label: '衣物' },
    { value: '/images/item-life.svg', label: '生活用品' },
    { value: '/images/item-sport.svg', label: '运动户外' },
    { value: '/images/item-other.svg', label: '其他' }
  ];

  var xu_listNode = document.getElementById('xu_admin_categories_list');
  var xu_pagerNode = document.getElementById('xu_admin_categories_pager');
  var xu_countNode = document.getElementById('xu_admin_categories_count');
  var xu_searchForm = document.getElementById('xu_admin_categories_search');
  var xu_kwInput = document.getElementById('xu_admin_categories_kw');
  var xu_addBtn = document.getElementById('xu_admin_categories_add');
  var xu_modalTitle = document.getElementById('xu_admin_category_modal_title');
  var xu_errorNode = document.getElementById('xu_admin_category_error');
  var xu_form = document.getElementById('xu_admin_category_form');
  var xu_submitBtn = document.getElementById('xu_admin_category_submit');
  var xu_nameInput = document.getElementById('xu_admin_category_name');
  var xu_iconSelect = document.getElementById('xu_admin_category_icon');
  var xu_sortInput = document.getElementById('xu_admin_category_sort');

  xu_admin_fillSelect(xu_iconSelect, xu_iconOptions, '/images/item-digital.svg');

  /**
   * 渲染分类列表
   */
  function xu_renderList() {
    if (!xu_listNode) {
      return;
    }
    var xu_total = xu_state.filtered.length;
    var xu_pages = Math.max(1, Math.ceil(xu_total / xu_state.size));
    if (xu_state.page > xu_pages) {
      xu_state.page = xu_pages;
    }
    var xu_start = (xu_state.page - 1) * xu_state.size;
    var xu_rows = xu_state.filtered.slice(xu_start, xu_start + xu_state.size);

    if (xu_rows.length === 0) {
      xu_listNode.innerHTML = xu_admin_emptyHtml(xu_state.kw ? '没有匹配的分类' : '暂无分类');
    } else {
      xu_listNode.innerHTML = xu_rows.map(function (xu_row) {
        return '<article class="xu_admin-row">' +
          '<div class="xu_admin-row-head">' +
          '<span class="xu_admin-row-icon"><img src="' + xu_admin_escape(xu_row.icon || '/images/item-other.svg') + '" alt="' + xu_admin_escape(xu_row.name) + '" loading="lazy"></span>' +
          '<div class="xu_admin-row-main">' +
          '<h2 class="xu_admin-row-title">#' + xu_admin_escape(xu_row.id) + ' ' + xu_admin_escape(xu_row.name) + '</h2>' +
          '<p class="xu_admin-row-sub">' + xu_admin_escape(xu_row.icon || '未设置图标') + '</p>' +
          '</div>' +
          '<span class="xu_admin-badge xu_admin-badge--matched">' + xu_admin_escape(Number(xu_row.itemCount) || 0) + ' 件</span>' +
          '</div>' +
          '<div class="xu_admin-row-meta">' +
          '<span>排序值：' + xu_admin_escape(Number(xu_row.sortOrder) || 0) + '</span>' +
          '<span>创建：' + xu_admin_escape(xu_admin_formatTime(xu_row.createdAt)) + '</span>' +
          '</div>' +
          '<div class="xu_admin-row-actions">' +
          '<button class="xu_btn xu_btn--ghost" type="button" data-xu-category-action="edit" data-xu-category-id="' + xu_admin_escape(xu_row.id) + '">编辑</button>' +
          '<button class="xu_btn xu_btn--danger" type="button" data-xu-category-action="delete" data-xu-category-id="' + xu_admin_escape(xu_row.id) + '">删除</button>' +
          '</div></article>';
      }).join('');
    }

    xu_admin_renderPager(xu_pagerNode, {
      total: xu_total,
      page: xu_state.page,
      size: xu_state.size
    }, function (xu_next) {
      xu_state.page = xu_next;
      xu_renderList();
    });

    if (xu_countNode) {
      xu_countNode.textContent = '共 ' + xu_total + ' 个分类' + (xu_state.kw ? '，关键词「' + xu_state.kw + '」' : '');
    }
  }

  /**
   * 按关键词过滤
   */
  function xu_applyFilter() {
    var xu_kw = xu_state.kw.toLowerCase();
    xu_state.filtered = xu_state.all.filter(function (xu_row) {
      if (!xu_kw) {
        return true;
      }
      return String(xu_row.name || '').toLowerCase().indexOf(xu_kw) > -1 ||
        String(xu_row.icon || '').toLowerCase().indexOf(xu_kw) > -1;
    });
    xu_renderList();
  }

  /**
   * 从服务端加载全部分类
   * @param {boolean} xu_keepPage 是否保留当前页
   */
  function xu_loadCategories(xu_keepPage) {
    if (!xu_keepPage) {
      xu_state.page = 1;
    }
    if (xu_listNode) {
      xu_listNode.innerHTML = xu_admin_loadingHtml('正在读取分类…');
    }
    xu_admin_api('/api/admin/categories')
      .then(function (xu_data) {
        console.log('[xu_admin_categories] 分类数据：', xu_data);
        xu_state.all = Array.isArray(xu_data) ? xu_data : [];
        xu_applyFilter();
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_categories] 加载失败：', xu_error);
        if (xu_listNode) {
          xu_listNode.innerHTML = '<div class="xu_admin-status xu_admin-status--error">分类加载失败：' +
            xu_admin_escape(xu_error.message) + '</div>' +
            '<button class="xu_btn xu_btn--ghost xu_btn--block" type="button" id="xu_admin_categories_retry">重新加载</button>';
          var xu_retry = document.getElementById('xu_admin_categories_retry');
          if (xu_retry) {
            xu_retry.addEventListener('click', function () {
              xu_loadCategories(false);
            });
          }
        }
        if (xu_countNode) {
          xu_countNode.textContent = '分类读取失败';
        }
      });
  }

  /**
   * 打开分类弹窗
   * @param {object|null} xu_row 分类
   */
  function xu_openModal(xu_row) {
    xu_currentId = xu_row ? Number(xu_row.id) : 0;
    if (xu_modalTitle) {
      xu_modalTitle.textContent = xu_currentId > 0 ? '编辑分类 #' + xu_currentId : '新增分类';
    }
    if (xu_errorNode) {
      xu_errorNode.textContent = '';
    }
    xu_nameInput.value = xu_row ? (xu_row.name || '') : '';
    xu_admin_fillSelect(xu_iconSelect, xu_iconOptions, xu_row ? xu_row.icon : '/images/item-digital.svg');
    xu_sortInput.value = xu_row ? String(Number(xu_row.sortOrder) || 0) : '0';
    xu_admin_openModal('xu_admin_category_modal');
  }

  /**
   * 提交分类表单
   * @param {Event} xu_event 提交事件
   */
  function xu_submitForm(xu_event) {
    xu_event.preventDefault();
    if (xu_submitting) {
      return;
    }
    var xu_name = xu_nameInput.value.trim();
    var xu_sortOrder = parseInt(xu_sortInput.value, 10);
    var xu_icon = xu_iconSelect.value;

    if (!xu_name) {
      if (xu_errorNode) {
        xu_errorNode.textContent = '请填写分类名称';
      }
      xu_admin_toast('请填写分类名称', 'error');
      return;
    }
    if (!Number.isFinite(xu_sortOrder) || xu_sortOrder < 0 || xu_sortOrder > 999) {
      if (xu_errorNode) {
        xu_errorNode.textContent = '排序值需为 0-999 的整数';
      }
      xu_admin_toast('排序值需为 0-999 的整数', 'error');
      return;
    }
    if (xu_errorNode) {
      xu_errorNode.textContent = '';
    }

    var xu_isEdit = xu_currentId > 0;
    xu_submitting = true;
    if (xu_submitBtn) {
      xu_submitBtn.disabled = true;
      xu_submitBtn.textContent = '提交中…';
    }

    var xu_body = { name: xu_name, icon: xu_icon, sortOrder: xu_sortOrder };
    var xu_request = xu_isEdit
      ? xu_admin_api('/api/admin/categories/' + xu_currentId, { method: 'PUT', body: xu_body })
      : xu_admin_api('/api/admin/categories', { method: 'POST', body: xu_body });

    xu_request
      .then(function (xu_data) {
        console.log('[xu_admin_categories] 保存成功：', xu_data);
        xu_admin_toast(xu_isEdit ? '修改分类成功' : '新增分类成功', 'success');
        xu_admin_closeModal('xu_admin_category_modal');
        xu_loadCategories(true);
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_categories] 保存失败：', xu_error);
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
   * 删除分类
   * @param {object} xu_row 分类
   */
  function xu_deleteCategory(xu_row) {
    xu_admin_confirm('确定删除分类「' + xu_row.name + '」吗？该分类下仍有物品时无法删除。', '删除分类')
      .then(function (xu_ok) {
        if (!xu_ok) {
          return null;
        }
        return xu_admin_api('/api/admin/categories/' + xu_row.id, { method: 'DELETE' }).then(function (xu_data) {
          console.log('[xu_admin_categories] 删除成功：', xu_data);
          xu_admin_toast('删除分类成功', 'success');
          xu_loadCategories(true);
        });
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_categories] 删除失败：', xu_error);
        xu_admin_toast(xu_error.message || '删除失败', 'error');
      });
  }

  if (xu_searchForm) {
    xu_searchForm.addEventListener('submit', function (xu_event) {
      xu_event.preventDefault();
      xu_state.kw = xu_kwInput ? xu_kwInput.value.trim() : '';
      xu_state.page = 1;
      xu_applyFilter();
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
      xu_applyFilter();
    }, 380));
  }

  if (xu_addBtn) {
    xu_addBtn.addEventListener('click', function () {
      xu_openModal(null);
    });
  }

  if (xu_listNode) {
    xu_listNode.addEventListener('click', function (xu_event) {
      var xu_btn = xu_event.target.closest('[data-xu-category-action]');
      if (!xu_btn) {
        return;
      }
      var xu_id = parseInt(xu_btn.getAttribute('data-xu-category-id'), 10);
      var xu_row = xu_state.all.filter(function (xu_category) {
        return Number(xu_category.id) === xu_id;
      })[0];
      if (!xu_row) {
        xu_admin_toast('未找到该分类，请刷新列表', 'error');
        return;
      }
      if (xu_btn.getAttribute('data-xu-category-action') === 'edit') {
        xu_openModal(xu_row);
      } else {
        xu_deleteCategory(xu_row);
      }
    });
  }

  if (xu_form) {
    xu_form.addEventListener('submit', xu_submitForm);
  }

  xu_loadCategories(false);
})();
