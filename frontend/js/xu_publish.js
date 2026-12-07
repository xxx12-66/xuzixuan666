// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  if (!window.xu_requireLogin()) {
    console.warn('[xu_publish] 未登录，已跳转登录页');
    return;
  }

  var xu_form = document.getElementById('xu_pub_form');
  var xu_titleInput = document.getElementById('xu_pub_title');
  var xu_descInput = document.getElementById('xu_pub_description');
  var xu_categorySelect = document.getElementById('xu_pub_category');
  var xu_categoryHint = document.getElementById('xu_pub_category_hint');
  var xu_categoryRetry = document.getElementById('xu_pub_category_retry');
  var xu_conditionSelect = document.getElementById('xu_pub_condition');
  var xu_exchangeSelect = document.getElementById('xu_pub_exchange');
  var xu_tagsWrap = document.getElementById('xu_pub_tags');
  var xu_locationInput = document.getElementById('xu_pub_location');
  var xu_distanceInput = document.getElementById('xu_pub_distance');
  var xu_distanceValue = document.getElementById('xu_pub_distance_value');
  var xu_availableSelect = document.getElementById('xu_pub_available');
  var xu_imagesWrap = document.getElementById('xu_pub_images');
  var xu_errorBox = document.getElementById('xu_pub_error');
  var xu_submitBtn = document.getElementById('xu_pub_submit');

  if (!xu_form) {
    return;
  }

  var xu_selectedTags = [];

  /**
   * 显示发布错误
   * @param {string} xu_message 错误提示
   */
  function xu_pubShowError(xu_message) {
    if (!xu_errorBox) {
      return;
    }
    xu_errorBox.textContent = xu_message;
    xu_errorBox.hidden = false;
    console.error('[xu_publish] ' + xu_message);
  }

  /**
   * 隐藏发布错误
   */
  function xu_pubHideError() {
    if (xu_errorBox) {
      xu_errorBox.hidden = true;
      xu_errorBox.textContent = '';
    }
  }

  /**
   * 标记字段错误并聚焦
   * @param {HTMLElement} xu_input 控件
   * @param {string} xu_message 提示
   */
  function xu_pubFail(xu_input, xu_message) {
    if (xu_input) {
      var xu_field = xu_input.closest('.xu_field');
      if (xu_field) {
        xu_field.classList.add('xu_field--error');
      }
      xu_input.focus();
      if (typeof xu_input.scrollIntoView === 'function') {
        xu_input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
    xu_pubShowError(xu_message);
    xu_toast(xu_message, 'error');
  }

  /**
   * 清除全部字段错误样式
   */
  function xu_pubClearFieldErrors() {
    var xu_fields = xu_form.querySelectorAll('.xu_field--error');
    Array.prototype.forEach.call(xu_fields, function (xu_field) {
      xu_field.classList.remove('xu_field--error');
    });
  }

  /**
   * 加载分类下拉选项
   */
  function xu_pubLoadCategories() {
    xu_categorySelect.disabled = true;
    xu_categorySelect.innerHTML = '<option value="">正在加载分类…</option>';
    xu_categoryHint.textContent = '正在从 /api/categories 获取分类…';
    xu_categoryHint.classList.remove('xu_pub_hint--error');
    xu_categoryRetry.hidden = true;

    xu_api('/api/categories').then(function (xu_list) {
      if (!Array.isArray(xu_list) || xu_list.length === 0) {
        throw new Error('分类数据为空');
      }
      var xu_html = '<option value="">请选择分类</option>';
      xu_list.forEach(function (xu_category) {
        xu_html += '<option value="' + xu_category.id + '">' + xu_category.name + '</option>';
      });
      xu_categorySelect.innerHTML = xu_html;
      xu_categorySelect.disabled = false;
      xu_categoryHint.textContent = '共 ' + xu_list.length + ' 个分类，来自 /api/categories。';
      console.log('[xu_publish] 分类加载成功：', xu_list);
    }).catch(function (xu_error) {
      xu_categorySelect.innerHTML = '<option value="">分类加载失败</option>';
      xu_categorySelect.disabled = false;
      xu_categoryHint.textContent = '分类加载失败：' + ((xu_error && xu_error.message) || '网络异常') + '，请点击下方重试。';
      xu_categoryHint.classList.add('xu_pub_hint--error');
      xu_categoryRetry.hidden = false;
      console.error('[xu_publish] 分类加载失败：', xu_error);
      xu_toast('分类加载失败，请重试', 'error');
    });
  }

  xu_tagsWrap.addEventListener('click', function (xu_event) {
    var xu_chip = xu_event.target.closest('.xu_pub_chip');
    if (!xu_chip) {
      return;
    }
    var xu_tag = xu_chip.getAttribute('data-xu-tag');
    var xu_index = xu_selectedTags.indexOf(xu_tag);
    if (xu_index >= 0) {
      xu_selectedTags.splice(xu_index, 1);
      xu_chip.classList.remove('xu_pub_chip--on');
      xu_chip.setAttribute('aria-pressed', 'false');
    } else {
      xu_selectedTags.push(xu_tag);
      xu_chip.classList.add('xu_pub_chip--on');
      xu_chip.setAttribute('aria-pressed', 'true');
    }
    console.log('[xu_publish] 当前标签：' + xu_selectedTags.join(','));
  });

  xu_distanceInput.addEventListener('input', function () {
    xu_distanceValue.textContent = Number(xu_distanceInput.value).toFixed(1).replace(/\.0$/, '') + ' km';
  });

  xu_imagesWrap.addEventListener('change', function () {
    var xu_labels = xu_imagesWrap.querySelectorAll('.xu_pub_image');
    Array.prototype.forEach.call(xu_labels, function (xu_label) {
      var xu_radio = xu_label.querySelector('input[name="imagePath"]');
      xu_label.classList.toggle('xu_pub_image--on', !!(xu_radio && xu_radio.checked));
    });
  });

  xu_categoryRetry.addEventListener('click', xu_pubLoadCategories);

  [xu_titleInput, xu_descInput, xu_locationInput, xu_categorySelect].forEach(function (xu_input) {
    if (!xu_input) {
      return;
    }
    xu_input.addEventListener('input', function () {
      xu_pubHideError();
      var xu_field = xu_input.closest('.xu_field');
      if (xu_field) {
        xu_field.classList.remove('xu_field--error');
      }
    });
  });

  xu_form.addEventListener('submit', function (xu_event) {
    xu_event.preventDefault();
    xu_pubHideError();
    xu_pubClearFieldErrors();

    var xu_title = String(xu_titleInput.value || '').trim();
    var xu_description = String(xu_descInput.value || '').trim();
    var xu_categoryId = parseInt(xu_categorySelect.value, 10);
    var xu_conditionLevel = xu_conditionSelect.value;
    var xu_exchangeType = xu_exchangeSelect.value;
    var xu_location = String(xu_locationInput.value || '').trim();
    var xu_distanceKm = Number(xu_distanceInput.value);
    var xu_availableTime = xu_availableSelect.value;
    var xu_checkedImage = xu_imagesWrap.querySelector('input[name="imagePath"]:checked');
    var xu_imagePath = xu_checkedImage ? xu_checkedImage.value : '';

    if (!xu_title) {
      xu_pubFail(xu_titleInput, '请填写物品标题');
      return;
    }
    if (xu_title.length > 100) {
      xu_pubFail(xu_titleInput, '物品标题不能超过 100 个字符');
      return;
    }
    if (!xu_description) {
      xu_pubFail(xu_descInput, '请填写物品描述');
      return;
    }
    if (xu_description.length > 500) {
      xu_pubFail(xu_descInput, '物品描述不能超过 500 个字符');
      return;
    }
    if (!Number.isFinite(xu_categoryId) || xu_categoryId < 1) {
      xu_pubFail(xu_categorySelect, '请选择物品分类');
      return;
    }
    if (!xu_location) {
      xu_pubFail(xu_locationInput, '请填写交易地点');
      return;
    }
    if (!Number.isFinite(xu_distanceKm) || xu_distanceKm < 0 || xu_distanceKm > 20) {
      xu_pubFail(xu_distanceInput, '可接受距离需为 0-20 公里');
      return;
    }
    if (!xu_imagePath) {
      xu_pubShowError('请选择一张物品图片');
      return;
    }

    var xu_payload = {
      title: xu_title,
      description: xu_description,
      categoryId: xu_categoryId,
      conditionLevel: xu_conditionLevel,
      exchangeType: xu_exchangeType,
      tags: xu_selectedTags.slice(),
      location: xu_location,
      distanceKm: xu_distanceKm,
      availableTime: xu_availableTime,
      imagePath: xu_imagePath
    };

    xu_submitBtn.disabled = true;
    xu_submitBtn.textContent = '发布中…';
    console.log('[xu_publish] 提交发布数据：', xu_payload);

    xu_api('/api/items', {
      method: 'POST',
      body: xu_payload
    }).then(function (xu_item) {
      console.log('[xu_publish] 发布成功：', xu_item);
      xu_toast('发布成功，正在打开详情页', 'success', 1400);
      window.setTimeout(function () {
        if (xu_item && xu_item.id) {
          window.location.href = 'detail.html?id=' + encodeURIComponent(xu_item.id);
        } else {
          window.location.href = 'list.html';
        }
      }, 620);
    }).catch(function (xu_error) {
      xu_submitBtn.disabled = false;
      xu_submitBtn.textContent = '发布闲置';
      xu_pubShowError((xu_error && xu_error.message) || '发布失败，请稍后重试');
      xu_toast((xu_error && xu_error.message) || '发布失败，请稍后重试', 'error');
    });
  });

  xu_pubLoadCategories();

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('list');
  }

  console.log('[xu_publish] 发布页初始化完成');
})();
