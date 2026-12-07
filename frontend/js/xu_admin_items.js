// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  if (!window.xu_admin_requireAdmin || !window.xu_admin_requireAdmin()) {
    return;
  }
  if (!window.xu_admin_initLayout) {
    return;
  }

  window.xu_admin_initLayout({ active: 'items' });

  var xu_state = { page: 1, size: 8, kw: '', total: 0, list: [] };
  var xu_categories = [];
  var xu_currentId = 0;
  var xu_submitting = false;

  var xu_conditionOptions = ['全新', '几乎全新', '轻微使用', '明显使用', '有磨损'];
  var xu_exchangeOptions = ['赠送', '物物交换', '低价转让', '免费借用'];
  var xu_statusOptions = [
    { value: 'available', label: '可互助' },
    { value: 'matched', label: '已匹配' },
    { value: 'done', label: '已完成' }
  ];
  var xu_imageOptions = [
    { value: '/images/item-digital.svg', label: '数码' },
    { value: '/images/item-book.svg', label: '书籍' },
    { value: '/images/item-clothes.svg', label: '衣物' },
    { value: '/images/item-life.svg', label: '生活用品' },
    { value: '/images/item-sport.svg', label: '运动户外' },
    { value: '/images/item-other.svg', label: '其他' }
  ];

  var xu_listNode = document.getElementById('xu_admin_items_list');
  var xu_pagerNode = document.getElementById('xu_admin_items_pager');
  var xu_countNode = document.getElementById('xu_admin_items_count');
  var xu_searchForm = document.getElementById('xu_admin_items_search');
  var xu_kwInput = document.getElementById('xu_admin_items_kw');
  var xu_addBtn = document.getElementById('xu_admin_items_add');
  var xu_modalTitle = document.getElementById('xu_admin_item_modal_title');
  var xu_errorNode = document.getElementById('xu_admin_item_error');
  var xu_form = document.getElementById('xu_admin_item_form');
  var xu_submitBtn = document.getElementById('xu_admin_item_submit');

  var xu_titleInput = document.getElementById('xu_admin_item_title');
  var xu_descriptionInput = document.getElementById('xu_admin_item_description');
  var xu_categorySelect = document.getElementById('xu_admin_item_category');
  var xu_conditionSelect = document.getElementById('xu_admin_item_condition');
  var xu_exchangeSelect = document.getElementById('xu_admin_item_exchange');
  var xu_tagsInput = document.getElementById('xu_admin_item_tags');
  var xu_locationInput = document.getElementById('xu_admin_item_location');
  var xu_distanceInput = document.getElementById('xu_admin_item_distance');
  var xu_statusSelect = document.getElementById('xu_admin_item_status');
  var xu_timeInput = document.getElementById('xu_admin_item_time');
  var xu_imageSelect = document.getElementById('xu_admin_item_image');

  xu_admin_fillSelect(xu_conditionSelect, xu_conditionOptions, '轻微使用');
  xu_admin_fillSelect(xu_exchangeSelect, xu_exchangeOptions, '赠送');
  xu_admin_fillSelect(xu_statusSelect, xu_statusOptions, 'available');
  xu_admin_fillSelect(xu_imageSelect, xu_imageOptions, '/images/item-digital.svg');

  /**
   * 加载分类下拉数据
   * @returns {Promise<Array>}
   */
  function xu_loadCategories() {
    if (xu_categories.length > 0) {
      return Promise.resolve(xu_categories);
    }
    return xu_admin_api('/api/admin/categories').then(function (xu_data) {
      xu_categories = Array.isArray(xu_data) ? xu_data : [];
      console.log('[xu_admin_items] 分类数据：', xu_categories);
      return xu_categories;
    });
  }

  /**
   * 生成元信息标签
   * @param {string} xu_text 文本
   * @param {string} xu_class 附加类名
   * @returns {string}
   */
  function xu_metaTag(xu_text, xu_class) {
    if (!xu_text) {
      return '';
    }
    return '<span class="xu_tag ' + (xu_class || '') + '">' + xu_admin_escape(xu_text) + '</span>';
  }

  /**
   * 渲染物品列表
   * @param {Array} xu_list 物品列表
   */
  function xu_renderList(xu_list) {
    if (!xu_listNode) {
      return;
    }
    if (!xu_list || xu_list.length === 0) {
      xu_listNode.innerHTML = xu_admin_emptyHtml('没有找到符合条件的物品');
      return;
    }
    xu_listNode.innerHTML = xu_list.map(function (xu_item) {
      var xu_meta = [
        xu_metaTag(xu_item.categoryName, 'xu_tag--primary'),
        xu_metaTag(xu_item.conditionLevel),
        xu_metaTag(xu_item.exchangeType),
        xu_metaTag((Number(xu_item.distanceKm) || 0) + ' km'),
        xu_metaTag(xu_item.location),
        xu_metaTag('发布者：' + (xu_item.ownerNickname || '未知')),
        xu_metaTag(xu_admin_formatTime(xu_item.createdAt))
      ].join('');

      return '<article class="xu_admin-item">' +
        '<div class="xu_admin-item-head">' +
        '<img class="xu_admin-item-thumb" src="' + xu_admin_escape(xu_item.imagePath || '/images/item-other.svg') + '" alt="' + xu_admin_escape(xu_item.title) + '" loading="lazy">' +
        '<div class="xu_admin-item-main">' +
        '<h2 class="xu_admin-item-title">' +
        '<span>#' + xu_admin_escape(xu_item.id) + ' ' + xu_admin_escape(xu_item.title) + '</span>' +
        '<span class="xu_admin-badge xu_admin-badge--' + xu_admin_escape(xu_item.status) + '">' + xu_admin_escape(xu_admin_itemStatus(xu_item.status)) + '</span>' +
        '</h2>' +
        '<p class="xu_admin-item-desc">' + xu_admin_escape(xu_item.description || '暂无描述') + '</p>' +
        '<div class="xu_admin-item-meta">' + xu_meta + '</div>' +
        '</div></div>' +
        '<div class="xu_admin-item-actions">' +
        '<button class="xu_btn xu_btn--ghost" type="button" data-xu-item-action="edit" data-xu-item-id="' + xu_admin_escape(xu_item.id) + '">编辑</button>' +
        '<button class="xu_btn xu_btn--danger" type="button" data-xu-item-action="delete" data-xu-item-id="' + xu_admin_escape(xu_item.id) + '">删除</button>' +
        '</div></article>';
    }).join('');
  }

  /**
   * 加载物品列表
   */
  function xu_loadItems() {
    if (xu_listNode) {
      xu_listNode.innerHTML = xu_admin_loadingHtml('正在读取物品…');
    }
    var xu_url = '/api/admin/items?page=' + xu_state.page + '&size=' + xu_state.size;
    if (xu_state.kw) {
      xu_url += '&kw=' + encodeURIComponent(xu_state.kw);
    }

    xu_admin_api(xu_url)
      .then(function (xu_data) {
        console.log('[xu_admin_items] 列表数据：', xu_data);
        xu_state.total = Number(xu_data.total) || 0;
        xu_state.list = Array.isArray(xu_data.list) ? xu_data.list : [];
        xu_state.page = Number(xu_data.page) || xu_state.page;
        xu_state.size = Number(xu_data.size) || xu_state.size;
        xu_renderList(xu_state.list);
        xu_admin_renderPager(xu_pagerNode, xu_state, function (xu_next) {
          xu_state.page = xu_next;
          xu_loadItems();
        });
        if (xu_countNode) {
          xu_countNode.textContent = '共 ' + xu_state.total + ' 条物品' + (xu_state.kw ? '，关键词「' + xu_state.kw + '」' : '');
        }
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_items] 列表加载失败：', xu_error);
        if (xu_listNode) {
          xu_listNode.innerHTML = '<div class="xu_admin-status xu_admin-status--error">物品加载失败：' +
            xu_admin_escape(xu_error.message) + '</div>' +
            '<button class="xu_btn xu_btn--ghost xu_btn--block" type="button" id="xu_admin_items_retry">重新加载</button>';
          var xu_retry = document.getElementById('xu_admin_items_retry');
          if (xu_retry) {
            xu_retry.addEventListener('click', xu_loadItems);
          }
        }
        if (xu_countNode) {
          xu_countNode.textContent = '物品读取失败';
        }
      });
  }

  /**
   * 打开新增/编辑弹窗
   * @param {object|null} xu_item 物品数据
   */
  function xu_openItemModal(xu_item) {
    xu_currentId = xu_item ? Number(xu_item.id) : 0;
    if (xu_modalTitle) {
      xu_modalTitle.textContent = xu_currentId > 0 ? '编辑物品 #' + xu_currentId : '新增物品';
    }
    if (xu_errorNode) {
      xu_errorNode.textContent = '';
    }

    xu_admin_fillSelect(xu_categorySelect, xu_categories.map(function (xu_category) {
      return { value: xu_category.id, label: xu_category.name };
    }), xu_item ? xu_item.categoryId : (xu_categories[0] ? xu_categories[0].id : ''));

    xu_admin_fillSelect(xu_conditionSelect, xu_conditionOptions, xu_item ? xu_item.conditionLevel : '轻微使用');
    xu_admin_fillSelect(xu_exchangeSelect, xu_exchangeOptions, xu_item ? xu_item.exchangeType : '赠送');
    xu_admin_fillSelect(xu_statusSelect, xu_statusOptions, xu_item ? xu_item.status : 'available');
    xu_admin_fillSelect(xu_imageSelect, xu_imageOptions, xu_item ? xu_item.imagePath : '/images/item-digital.svg');

    xu_titleInput.value = xu_item ? (xu_item.title || '') : '';
    xu_descriptionInput.value = xu_item ? (xu_item.description || '') : '';
    xu_tagsInput.value = xu_item ? (Array.isArray(xu_item.tags) ? xu_item.tags.join(',') : (xu_item.expectedTags || '')) : '';
    xu_locationInput.value = xu_item ? (xu_item.location || '') : '';
    xu_distanceInput.value = xu_item ? String(Number(xu_item.distanceKm) || 0) : '';
    xu_timeInput.value = xu_item ? (xu_item.availableTime || '') : '';

    xu_admin_openModal('xu_admin_item_modal');
  }

  /**
   * 校验并读取表单值
   * @returns {{ok:boolean, message?:string, value?:object}}
   */
  function xu_validateForm() {
    var xu_title = xu_titleInput.value.trim();
    var xu_description = xu_descriptionInput.value.trim();
    var xu_categoryId = parseInt(xu_categorySelect.value, 10);
    var xu_condition = xu_conditionSelect.value;
    var xu_exchange = xu_exchangeSelect.value;
    var xu_tags = xu_tagsInput.value.split(/[,，、;；]/).map(function (xu_tag) {
      return xu_tag.trim();
    }).filter(function (xu_tag) {
      return xu_tag.length > 0;
    });
    var xu_distance = Number(xu_distanceInput.value);
    var xu_status = xu_statusSelect.value;
    var xu_imagePath = xu_imageSelect.value;

    if (!xu_title) {
      return { ok: false, message: '请填写物品标题' };
    }
    if (!Number.isFinite(xu_categoryId) || xu_categoryId < 1) {
      return { ok: false, message: '请选择物品分类' };
    }
    if (!Number.isFinite(xu_distance) || xu_distance < 0 || xu_distance > 100) {
      return { ok: false, message: '距离需为 0-100 之间的数字（公里）' };
    }
    if (xu_conditionOptions.indexOf(xu_condition) < 0) {
      return { ok: false, message: '成色取值不合法' };
    }
    if (xu_exchangeOptions.indexOf(xu_exchange) < 0) {
      return { ok: false, message: '交易方式取值不合法' };
    }
    if (['available', 'matched', 'done'].indexOf(xu_status) < 0) {
      return { ok: false, message: '状态取值不合法' };
    }

    return {
      ok: true,
      value: {
        title: xu_title,
        description: xu_description,
        categoryId: xu_categoryId,
        conditionLevel: xu_condition,
        exchangeType: xu_exchange,
        tags: xu_tags,
        location: xu_locationInput.value.trim(),
        distanceKm: xu_distance,
        availableTime: xu_timeInput.value.trim(),
        status: xu_status,
        imagePath: xu_imagePath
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

    var xu_isEdit = xu_currentId > 0;
    xu_submitting = true;
    if (xu_submitBtn) {
      xu_submitBtn.disabled = true;
      xu_submitBtn.textContent = '提交中…';
    }

    var xu_request = xu_isEdit
      ? xu_admin_api('/api/admin/items/' + xu_currentId, { method: 'PUT', body: xu_result.value })
      : xu_admin_api('/api/admin/items', { method: 'POST', body: xu_result.value });

    xu_request
      .then(function (xu_data) {
        console.log('[xu_admin_items] 保存成功：', xu_data);
        xu_admin_toast(xu_isEdit ? '修改物品成功' : '新增物品成功', 'success');
        xu_admin_closeModal('xu_admin_item_modal');
        if (!xu_isEdit) {
          xu_state.page = 1;
        }
        xu_loadItems();
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_items] 保存失败：', xu_error);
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
   * 删除物品
   * @param {object} xu_item 物品
   */
  function xu_deleteItem(xu_item) {
    xu_admin_confirm('确定删除物品「' + xu_item.title + '」吗？删除后不可恢复。', '删除物品')
      .then(function (xu_ok) {
        if (!xu_ok) {
          return null;
        }
        return xu_admin_api('/api/admin/items/' + xu_item.id, { method: 'DELETE' }).then(function (xu_data) {
          console.log('[xu_admin_items] 删除成功：', xu_data);
          xu_admin_toast('删除物品成功', 'success');
          if (xu_state.list.length === 1 && xu_state.page > 1) {
            xu_state.page -= 1;
          }
          xu_loadItems();
        });
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_items] 删除失败：', xu_error);
        xu_admin_toast(xu_error.message || '删除失败', 'error');
      });
  }

  /**
   * 确保分类数据后打开弹窗
   * @param {object|null} xu_item 物品
   */
  function xu_readyModal(xu_item) {
    xu_loadCategories()
      .then(function () {
        xu_openItemModal(xu_item || null);
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_items] 分类加载失败：', xu_error);
        xu_admin_toast('分类加载失败：' + xu_error.message, 'error');
      });
  }

  if (xu_searchForm) {
    xu_searchForm.addEventListener('submit', function (xu_event) {
      xu_event.preventDefault();
      xu_state.kw = xu_kwInput ? xu_kwInput.value.trim() : '';
      xu_state.page = 1;
      xu_loadItems();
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
      xu_loadItems();
    }, 420));
  }

  if (xu_addBtn) {
    xu_addBtn.addEventListener('click', function () {
      xu_readyModal(null);
    });
  }

  if (xu_listNode) {
    xu_listNode.addEventListener('click', function (xu_event) {
      var xu_btn = xu_event.target.closest('[data-xu-item-action]');
      if (!xu_btn) {
        return;
      }
      var xu_id = parseInt(xu_btn.getAttribute('data-xu-item-id'), 10);
      var xu_item = xu_state.list.filter(function (xu_row) {
        return Number(xu_row.id) === xu_id;
      })[0];
      if (!xu_item) {
        xu_admin_toast('未找到该物品，请刷新列表', 'error');
        return;
      }
      if (xu_btn.getAttribute('data-xu-item-action') === 'edit') {
        xu_readyModal(xu_item);
      } else {
        xu_deleteItem(xu_item);
      }
    });
  }

  if (xu_form) {
    xu_form.addEventListener('submit', xu_submitForm);
  }

  xu_loadCategories().catch(function (xu_error) {
    console.error('[xu_admin_items] 预加载分类失败：', xu_error);
  });
  xu_loadItems();
})();
