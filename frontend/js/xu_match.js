// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function (xu_window, xu_document) {
  'use strict';

  var xu_recentKey = 'xu_recent_matches';
  var xu_recentLimit = 6;
  var xu_defaultQuestion = '为什么推荐这些物品？下一步怎么安全互助？';
  var xu_fallbackImage = '/images/item-other.svg';
  var xu_allTimeSlots = ['工作日白天', '工作日晚间', '周末白天', '周末晚间'];

  var xu_state = {
    categories: [],
    timeOptions: [],
    timeOption: null,
    demand: null,
    candidates: [],
    aiOpen: true,
    aiLoading: false,
    aiRequestId: 0,
    followupUsed: false,
    pendingCategoryId: null
  };

  var xu_el = {
    form: xu_document.getElementById('xu_match_form'),
    category: xu_document.getElementById('xu_category'),
    exchangeChoices: xu_document.getElementById('xu_exchange_choices'),
    conditionChoices: xu_document.getElementById('xu_condition_choices'),
    distance: xu_document.getElementById('xu_distance'),
    distanceValue: xu_document.getElementById('xu_distance_value'),
    timeChoices: xu_document.getElementById('xu_time_choices'),
    tags: xu_document.getElementById('xu_tags'),
    formError: xu_document.getElementById('xu_form_error'),
    submit: xu_document.getElementById('xu_match_submit'),
    submitText: xu_document.getElementById('xu_match_submit_text'),
    recentSection: xu_document.getElementById('xu_recent_section'),
    recentList: xu_document.getElementById('xu_recent_list'),
    resultsSection: xu_document.getElementById('xu_results_section'),
    resultsCount: xu_document.getElementById('xu_results_count'),
    results: xu_document.getElementById('xu_results'),
    resultsEmpty: xu_document.getElementById('xu_results_empty'),
    aiSection: xu_document.getElementById('xu_ai_section'),
    aiToggle: xu_document.getElementById('xu_ai_toggle'),
    aiBody: xu_document.getElementById('xu_ai_body'),
    aiStatus: xu_document.getElementById('xu_ai_status'),
    aiAnswer: xu_document.getElementById('xu_ai_answer'),
    aiQuick: xu_document.getElementById('xu_ai_quick'),
    aiInput: xu_document.getElementById('xu_ai_input'),
    aiSend: xu_document.getElementById('xu_ai_send'),
    aiHint: xu_document.getElementById('xu_ai_hint')
  };

  /**
   * HTML 转义，避免接口数据破坏结构
   * @param {*} xu_value 原始值
   * @returns {string}
   */
  function xu_escapeHtml(xu_value) {
    return String(xu_value === undefined || xu_value === null ? '' : xu_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 去重并保持顺序
   * @param {string[]} xu_list 原始数组
   * @returns {string[]}
   */
  function xu_unique(xu_list) {
    return xu_list.filter(function (xu_item, xu_index) {
      return xu_list.indexOf(xu_item) === xu_index;
    });
  }

  /**
   * 判断某天是工作日还是周末，并返回种子数据中的时段取值
   * @param {Date} xu_date 日期
   * @returns {string[]}
   */
  function xu_daySlots(xu_date) {
    var xu_day = xu_date.getDay();
    if (xu_day === 0 || xu_day === 6) {
      return ['周末白天', '周末晚间'];
    }
    return ['工作日白天', '工作日晚间'];
  }

  /**
   * 构建可用时间选项：显示文案为需求口语，提交值为种子数据中的时间段组合
   * @returns {object[]}
   */
  function xu_buildTimeOptions() {
    var xu_now = new Date();
    var xu_tomorrow = new Date(xu_now.getTime() + 24 * 60 * 60 * 1000);
    var xu_todaySlots = xu_daySlots(xu_now);
    var xu_twoDaySlots = xu_unique(xu_todaySlots.concat(xu_daySlots(xu_tomorrow)));
    return [
      { label: '今天', value: xu_todaySlots.join(','), hint: xu_todaySlots.join(' / ') },
      { label: '两天内', value: xu_twoDaySlots.join(','), hint: xu_twoDaySlots.join(' / ') },
      { label: '本周', value: xu_allTimeSlots.join(','), hint: '全周四个时段' },
      { label: '周末', value: '周末白天,周末晚间', hint: '周末白天 / 周末晚间' },
      { label: '不限', value: '', hint: '不做时间加权' }
    ];
  }

  /**
   * 渲染可用时间按钮
   */
  function xu_renderTimeOptions() {
    xu_state.timeOptions = xu_buildTimeOptions();
    xu_el.timeChoices.innerHTML = xu_state.timeOptions.map(function (xu_option) {
      return '<button type="button" class="xu_match-choice" data-xu-time="' + xu_escapeHtml(xu_option.label) + '">' +
        xu_escapeHtml(xu_option.label) + '</button>';
    }).join('');

    xu_selectTimeOptionByLabel('不限');
  }

  /**
   * 选中指定可用时间
   * @param {string} xu_label 选项文案
   */
  function xu_selectTimeOptionByLabel(xu_label) {
    var xu_found = null;
    xu_state.timeOptions.forEach(function (xu_option) {
      if (xu_option.label === xu_label) {
        xu_found = xu_option;
      }
    });
    xu_state.timeOption = xu_found || xu_state.timeOptions[xu_state.timeOptions.length - 1] || null;

    var xu_buttons = xu_el.timeChoices.querySelectorAll('.xu_match-choice');
    Array.prototype.forEach.call(xu_buttons, function (xu_button) {
      var xu_active = !!xu_state.timeOption && xu_button.getAttribute('data-xu-time') === xu_state.timeOption.label;
      xu_button.classList.toggle('xu_match-choice--active', xu_active);
      xu_button.setAttribute('aria-pressed', xu_active ? 'true' : 'false');
    });

    xu_updateTimeHint();
  }

  /**
   * 更新可用时间提示，展示对应的种子数据取值
   */
  function xu_updateTimeHint() {
    var xu_hint = xu_document.getElementById('xu_time_hint');
    if (!xu_hint || !xu_state.timeOption) {
      return;
    }
    xu_hint.textContent = xu_state.timeOption.value
      ? '对应物品时段：' + xu_state.timeOption.hint
      : '不做时间加权，取值与物品可用时间字段保持一致';
  }

  /**
   * 更新距离显示
   */
  function xu_updateDistanceLabel() {
    var xu_value = Number(xu_el.distance.value);
    xu_el.distanceValue.textContent = xu_value > 0 ? xu_value + ' km' : '不限';
    xu_el.distance.setAttribute('aria-valuetext', xu_value > 0 ? xu_value + ' 公里' : '不限距离');
  }

  /**
   * 显示表单错误（红色提示 + toast）
   * @param {string} xu_message 错误内容
   */
  function xu_showFormError(xu_message) {
    xu_el.formError.textContent = xu_message;
    xu_el.formError.classList.remove('xu_hide');
    if (xu_window.xu_toast) {
      xu_window.xu_toast(xu_message, 'error');
    }
    try {
      xu_el.formError.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (xu_error) {
      console.error('[xu_match] 滚动定位失败：', xu_error);
    }
  }

  /**
   * 隐藏表单错误
   */
  function xu_hideFormError() {
    xu_el.formError.textContent = '';
    xu_el.formError.classList.add('xu_hide');
  }

  /**
   * 加载分类下拉
   */
  function xu_loadCategories() {
    xu_window.xu_api('/api/categories').then(function (xu_list) {
      xu_state.categories = Array.isArray(xu_list) ? xu_list : [];
      console.log('[xu_match] 分类加载成功：', xu_state.categories);

      var xu_html = '<option value="">请选择分类</option>';
      xu_state.categories.forEach(function (xu_category) {
        xu_html += '<option value="' + xu_escapeHtml(xu_category.id) + '">' +
          xu_escapeHtml(xu_category.name) + '（' + xu_escapeHtml(xu_category.itemCount) + '）</option>';
      });
      xu_el.category.innerHTML = xu_html;

      if (xu_state.pendingCategoryId !== null) {
        xu_el.category.value = String(xu_state.pendingCategoryId);
        xu_state.pendingCategoryId = null;
      }
    }).catch(function (xu_error) {
      console.error('[xu_match] 分类加载失败：', xu_error);
      xu_el.category.innerHTML = '<option value="">分类加载失败</option>';
      if (xu_window.xu_toast) {
        xu_window.xu_toast('分类加载失败，请稍后重试', 'error');
      }
    });
  }

  /**
   * 绑定单选组（交易方式 / 成色 / 可用时间）
   * @param {HTMLElement} xu_container 容器
   * @param {string} xu_attr 数据属性名
   * @param {Function} xu_onChange 选中回调
   */
  function xu_bindChoiceGroup(xu_container, xu_attr, xu_onChange) {
    if (!xu_container) {
      return;
    }
    xu_container.addEventListener('click', function (xu_event) {
      var xu_button = xu_event.target.closest('[data-' + xu_attr + ']');
      if (!xu_button) {
        return;
      }
      var xu_buttons = xu_container.querySelectorAll('.xu_match-choice');
      Array.prototype.forEach.call(xu_buttons, function (xu_item) {
        xu_item.classList.remove('xu_match-choice--active');
        xu_item.setAttribute('aria-pressed', 'false');
      });
      xu_button.classList.add('xu_match-choice--active');
      xu_button.setAttribute('aria-pressed', 'true');
      xu_hideFormError();
      if (typeof xu_onChange === 'function') {
        xu_onChange(xu_button.getAttribute('data-' + xu_attr));
      }
    });
  }

  /**
   * 读取当前选中的交易方式
   * @returns {string}
   */
  function xu_getExchange() {
    var xu_button = xu_el.exchangeChoices.querySelector('.xu_match-choice--active');
    return xu_button ? xu_button.getAttribute('data-xu-exchange') : '';
  }

  /**
   * 读取当前选中的成色
   * @returns {string}
   */
  function xu_getCondition() {
    var xu_button = xu_el.conditionChoices.querySelector('.xu_match-choice--active');
    return xu_button ? xu_button.getAttribute('data-xu-condition') : '';
  }

  /**
   * 读取当前选中的标签
   * @returns {string[]}
   */
  function xu_getTags() {
    var xu_buttons = xu_el.tags.querySelectorAll('.xu_match-tag--active');
    return Array.prototype.map.call(xu_buttons, function (xu_button) {
      return xu_button.getAttribute('data-xu-tag');
    });
  }

  /**
   * 选中交易方式
   * @param {string} xu_value 交易方式
   */
  function xu_setExchange(xu_value) {
    var xu_buttons = xu_el.exchangeChoices.querySelectorAll('.xu_match-choice');
    Array.prototype.forEach.call(xu_buttons, function (xu_button) {
      var xu_active = xu_button.getAttribute('data-xu-exchange') === xu_value;
      xu_button.classList.toggle('xu_match-choice--active', xu_active);
      xu_button.setAttribute('aria-pressed', xu_active ? 'true' : 'false');
    });
  }

  /**
   * 选中成色
   * @param {string} xu_value 成色
   */
  function xu_setCondition(xu_value) {
    var xu_buttons = xu_el.conditionChoices.querySelectorAll('.xu_match-choice');
    Array.prototype.forEach.call(xu_buttons, function (xu_button) {
      var xu_active = xu_button.getAttribute('data-xu-condition') === xu_value;
      xu_button.classList.toggle('xu_match-choice--active', xu_active);
      xu_button.setAttribute('aria-pressed', xu_active ? 'true' : 'false');
    });
  }

  /**
   * 选中标签集合
   * @param {string[]} xu_tags 标签列表
   */
  function xu_setTags(xu_tags) {
    var xu_selected = Array.isArray(xu_tags) ? xu_tags : [];
    var xu_buttons = xu_el.tags.querySelectorAll('.xu_match-tag');
    Array.prototype.forEach.call(xu_buttons, function (xu_button) {
      var xu_active = xu_selected.indexOf(xu_button.getAttribute('data-xu-tag')) >= 0;
      xu_button.classList.toggle('xu_match-tag--active', xu_active);
      xu_button.setAttribute('aria-pressed', xu_active ? 'true' : 'false');
    });
  }

  /**
   * 收集并校验需求特征
   * @returns {object|null}
   */
  function xu_collectDemand() {
    var xu_categoryId = xu_el.category.value ? Number(xu_el.category.value) : null;
    var xu_categoryOption = xu_el.category.options[xu_el.category.selectedIndex];
    var xu_exchange = xu_getExchange();
    var xu_condition = xu_getCondition();
    var xu_timeOption = xu_state.timeOption;
    var xu_distance = Number(xu_el.distance.value);

    if (!xu_categoryId) {
      xu_showFormError('请选择物品分类');
      return null;
    }
    if (!xu_exchange) {
      xu_showFormError('请选择交易方式');
      return null;
    }
    if (!xu_condition) {
      xu_showFormError('请选择可接受成色');
      return null;
    }
    if (!xu_timeOption) {
      xu_showFormError('请选择可用时间');
      return null;
    }

    return {
      categoryId: xu_categoryId,
      categoryName: xu_categoryOption ? xu_categoryOption.text.replace(/（.*?）$/, '') : '',
      exchangeType: xu_exchange,
      conditionLevel: xu_condition,
      distanceKm: xu_distance,
      availableTime: xu_timeOption.value,
      availableTimeLabel: xu_timeOption.label,
      tags: xu_getTags()
    };
  }

  /**
   * 生成需求摘要，用于最近匹配
   * @param {object} xu_demand 需求
   * @returns {string}
   */
  function xu_summaryOf(xu_demand) {
    if (!xu_demand) {
      return '未命名需求';
    }
    var xu_distanceText = xu_demand.distanceKm > 0 ? xu_demand.distanceKm + ' km' : '不限距离';
    return [
      xu_demand.categoryName || '全部分类',
      xu_demand.exchangeType || '不限方式',
      xu_demand.conditionLevel || '不限成色',
      xu_distanceText,
      xu_demand.availableTimeLabel || '不限时间'
    ].join(' · ');
  }

  /**
   * 读取最近匹配记录
   * @returns {object[]}
   */
  function xu_loadRecent() {
    try {
      var xu_raw = xu_window.localStorage.getItem(xu_recentKey);
      var xu_list = xu_raw ? JSON.parse(xu_raw) : [];
      if (!Array.isArray(xu_list)) {
        return [];
      }
      return xu_list.filter(function (xu_record) {
        return xu_record && typeof xu_record === 'object';
      }).slice(0, xu_recentLimit);
    } catch (xu_error) {
      console.error('[xu_match] 读取最近匹配失败：', xu_error);
      return [];
    }
  }

  /**
   * 保存最近一次匹配
   * @param {object} xu_demand 需求
   * @param {object[]} xu_list 匹配结果
   */
  function xu_saveRecent(xu_demand, xu_list) {
    try {
      var xu_summary = xu_summaryOf(xu_demand);
      var xu_topTitle = xu_list.length > 0 && xu_list[0].item ? xu_list[0].item.title : '暂无候选';
      var xu_records = xu_loadRecent().filter(function (xu_record) {
        return xu_record.summary !== xu_summary;
      });
      xu_records.unshift({
        time: new Date().toISOString(),
        summary: xu_summary,
        topTitle: xu_topTitle,
        demand: xu_demand
      });
      xu_window.localStorage.setItem(xu_recentKey, JSON.stringify(xu_records.slice(0, xu_recentLimit)));
      console.log('[xu_match] 最近匹配已保存：', xu_summary + ' → ' + xu_topTitle);
      xu_renderRecent();
    } catch (xu_error) {
      console.error('[xu_match] 保存最近匹配失败：', xu_error);
    }
  }

  /**
   * 渲染最近匹配入口
   */
  function xu_renderRecent() {
    var xu_records = xu_loadRecent();
    if (xu_records.length === 0) {
      xu_el.recentSection.classList.add('xu_hide');
      xu_el.recentList.innerHTML = '';
      return;
    }

    xu_el.recentList.innerHTML = xu_records.map(function (xu_record, xu_index) {
      var xu_timeText = xu_window.xu_formatTime ? xu_window.xu_formatTime(xu_record.time) : '';
      return '<button type="button" class="xu_match-recent-item" data-xu-recent="' + xu_index + '">' +
        '<span class="xu_match-recent-top">' +
        '<span class="xu_match-recent-summary">' + xu_escapeHtml(xu_record.summary || '未命名需求') + '</span>' +
        '<span class="xu_match-recent-time">' + xu_escapeHtml(xu_timeText) + '</span>' +
        '</span>' +
        '<span class="xu_match-recent-top1">' +
        '<i class="xu_icon xu_icon--sm" aria-hidden="true">bookmark_added</i>' +
        'Top1：' + xu_escapeHtml(xu_record.topTitle || '暂无记录') +
        '</span>' +
        '</button>';
    }).join('');
    xu_el.recentSection.classList.remove('xu_hide');
  }

  /**
   * 将历史需求回填到表单
   * @param {object} xu_demand 需求
   */
  function xu_applyDemand(xu_demand) {
    if (!xu_demand) {
      return;
    }
    if (xu_demand.categoryId) {
      var xu_optionExists = Array.prototype.some.call(xu_el.category.options, function (xu_option) {
        return xu_option.value === String(xu_demand.categoryId);
      });
      if (xu_optionExists) {
        xu_el.category.value = String(xu_demand.categoryId);
      } else {
        xu_state.pendingCategoryId = xu_demand.categoryId;
      }
    }
    if (xu_demand.exchangeType) {
      xu_setExchange(xu_demand.exchangeType);
    }
    if (xu_demand.conditionLevel) {
      xu_setCondition(xu_demand.conditionLevel);
    }
    if (typeof xu_demand.distanceKm === 'number') {
      xu_el.distance.value = String(Math.max(0, Math.min(20, xu_demand.distanceKm)));
      xu_updateDistanceLabel();
    }
    if (xu_demand.availableTimeLabel) {
      xu_selectTimeOptionByLabel(xu_demand.availableTimeLabel);
    }
    xu_setTags(xu_demand.tags);
    xu_hideFormError();

    try {
      xu_el.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (xu_error) {
      console.error('[xu_match] 回填滚动失败：', xu_error);
    }
    if (xu_window.xu_toast) {
      xu_window.xu_toast('已载入历史需求，可重新匹配', 'success');
    }
  }

  /**
   * 渲染 Top5 候选卡片
   * @param {object[]} xu_list 匹配结果
   */
  function xu_renderResults(xu_list) {
    xu_el.resultsSection.classList.remove('xu_hide');
    xu_el.resultsCount.textContent = xu_list.length ? 'Top ' + xu_list.length : '暂无候选';

    if (!xu_list.length) {
      xu_el.results.innerHTML = '';
      xu_el.resultsEmpty.classList.remove('xu_hide');
      return;
    }
    xu_el.resultsEmpty.classList.add('xu_hide');

    xu_el.results.innerHTML = xu_list.map(function (xu_entry, xu_index) {
      var xu_item = xu_entry.item || {};
      var xu_score = Math.max(0, Math.min(100, Math.round(Number(xu_entry.score) || 0)));
      var xu_matched = Array.isArray(xu_entry.matchedFeatures) ? xu_entry.matchedFeatures : [];
      var xu_mismatched = Array.isArray(xu_entry.mismatchedFeatures) ? xu_entry.mismatchedFeatures : [];
      var xu_image = xu_item.imagePath || xu_fallbackImage;

      var xu_matchedHtml = xu_matched.map(function (xu_feature) {
        return '<span class="xu_match-chip">' +
          '<i class="xu_icon" aria-hidden="true">check_circle</i>' + xu_escapeHtml(xu_feature) + '</span>';
      }).join('');
      var xu_mismatchedHtml = xu_mismatched.map(function (xu_feature) {
        return '<span class="xu_match-chip xu_match-chip--miss">' +
          '<i class="xu_icon" aria-hidden="true">remove_circle</i>' + xu_escapeHtml(xu_feature) + '</span>';
      }).join('');

      return '<a class="xu_match-card" href="detail.html?id=' + encodeURIComponent(xu_item.id) + '" style="animation-delay: ' + (xu_index * 60) + 'ms">' +
        '<img class="xu_match-cover" src="' + xu_escapeHtml(xu_image) + '" alt="' + xu_escapeHtml(xu_item.title || '物品图片') + '" loading="lazy">' +
        '<div class="xu_match-card-main">' +
        '<div class="xu_match-card-top">' +
        '<span class="xu_match-rank">' + (xu_index + 1) + '</span>' +
        '<span class="xu_match-card-title">' + xu_escapeHtml(xu_item.title || '未命名物品') + '</span>' +
        '</div>' +
        '<div class="xu_match-meta">' +
        '<span class="xu_tag xu_tag--primary">' + xu_escapeHtml(xu_item.categoryName || '未分类') + '</span>' +
        '<span class="xu_tag">' + xu_escapeHtml(xu_item.conditionLevel || '未知成色') + '</span>' +
        '<span class="xu_tag">' + xu_escapeHtml(xu_item.exchangeType || '未知方式') + '</span>' +
        '<span class="xu_tag xu_tag--outline xu_match-distance-tag">' +
        '<i class="xu_icon" aria-hidden="true">place</i>' + xu_escapeHtml(xu_item.distanceKm) + ' km</span>' +
        '</div>' +
        '<div class="xu_match-score-row">' +
        '<span>匹配分</span>' +
        '<span class="xu_match-score-value">' + xu_score + '<small>分</small></span>' +
        '</div>' +
        '<div class="xu_match-score-track" role="img" aria-label="匹配分 ' + xu_score + ' 分">' +
        '<span class="xu_match-score-fill" data-xu-score="' + xu_score + '"></span>' +
        '</div>' +
        '<div class="xu_match-chips">' + xu_matchedHtml + xu_mismatchedHtml + '</div>' +
        '</div>' +
        '</a>';
    }).join('');

    var xu_bars = xu_el.results.querySelectorAll('.xu_match-score-fill');
    xu_window.requestAnimationFrame(function () {
      xu_window.requestAnimationFrame(function () {
        Array.prototype.forEach.call(xu_bars, function (xu_bar) {
          xu_bar.style.width = Number(xu_bar.getAttribute('data-xu-score')) + '%';
        });
      });
    });
  }

  /**
   * 整理交给 LLM 的精简候选数组
   * @param {object[]} xu_list 后端候选
   * @returns {object[]}
   */
  function xu_compactCandidates(xu_list) {
    return xu_list.map(function (xu_entry) {
      var xu_item = xu_entry.item || {};
      var xu_score = Math.round(Number(xu_entry.score) || 0);
      return {
        title: xu_item.title || '未命名物品',
        categoryName: xu_item.categoryName || '',
        exchangeType: xu_item.exchangeType || '',
        conditionLevel: xu_item.conditionLevel || '',
        distanceKm: xu_item.distanceKm,
        matchScore: xu_score,
        score: xu_score,
        matchedFeatures: xu_entry.matchedFeatures || [],
        mismatchedFeatures: xu_entry.mismatchedFeatures || []
      };
    });
  }

  /**
   * 展开 / 收起 AI 面板
   * @param {boolean} xu_open 是否展开
   */
  function xu_setAiOpen(xu_open) {
    xu_state.aiOpen = !!xu_open;
    xu_el.aiSection.classList.toggle('xu_match-ai--closed', !xu_state.aiOpen);
    xu_el.aiToggle.setAttribute('aria-expanded', xu_state.aiOpen ? 'true' : 'false');
  }

  /**
   * 设置面板状态文案
   * @param {string} xu_text 文案
   * @param {string} xu_type normal / warn / error
   */
  function xu_setAiStatus(xu_text, xu_type) {
    xu_el.aiStatus.className = 'xu_match-ai-note' +
      (xu_type && xu_type !== 'normal' ? ' xu_match-ai-note--' + xu_type : '');
    xu_el.aiStatus.textContent = xu_text;
  }

  /**
   * 展示 AI 骨架屏
   * @param {string} xu_text 加载文案
   */
  function xu_showAiLoading(xu_text) {
    xu_el.aiStatus.className = 'xu_match-ai-note';
    xu_el.aiStatus.innerHTML = xu_escapeHtml(xu_text) +
      '<div class="xu_match-skeleton">' +
      '<span class="xu_match-skeleton-bar"></span>' +
      '<span class="xu_match-skeleton-bar xu_match-skeleton-bar--mid"></span>' +
      '<span class="xu_match-skeleton-bar xu_match-skeleton-bar--short"></span>' +
      '</div>';
  }

  /**
   * 锁定追问（仅允许 1 轮）
   */
  function xu_lockFollowup() {
    xu_state.followupUsed = true;
    var xu_buttons = xu_el.aiQuick.querySelectorAll('.xu_match-ai-chip');
    Array.prototype.forEach.call(xu_buttons, function (xu_button) {
      xu_button.disabled = true;
    });
    xu_el.aiInput.disabled = true;
    xu_el.aiSend.disabled = true;
    xu_el.aiHint.classList.remove('xu_hide');
  }

  /**
   * 重置追问状态
   */
  function xu_resetFollowup() {
    xu_state.followupUsed = false;
    var xu_buttons = xu_el.aiQuick.querySelectorAll('.xu_match-ai-chip');
    Array.prototype.forEach.call(xu_buttons, function (xu_button) {
      xu_button.disabled = false;
    });
    xu_el.aiInput.disabled = false;
    xu_el.aiSend.disabled = false;
    xu_el.aiInput.value = '';
    xu_el.aiHint.classList.add('xu_hide');
  }

  /**
   * 请求后端 LLM 解读
   * @param {object} xu_demand 需求特征
   * @param {object[]} xu_list 候选列表
   * @param {string} xu_question 问题
   */
  function xu_requestExplain(xu_demand, xu_list, xu_question) {
    xu_state.aiLoading = true;
    xu_state.aiRequestId += 1;
    var xu_requestId = xu_state.aiRequestId;
    xu_el.aiSection.classList.remove('xu_hide');
    if (!xu_state.aiOpen) {
      xu_setAiOpen(true);
    }
    xu_el.aiAnswer.textContent = '';
    xu_showAiLoading(xu_question === xu_defaultQuestion ? 'AI 互助参谋正在分析候选物品…' : 'AI 正在针对你的追问整理答案…');

    xu_window.xu_api('/api/match/explain', {
      method: 'POST',
      body: {
        userNeeds: xu_demand,
        candidates: xu_compactCandidates(xu_list),
        question: xu_question
      }
    }).then(function (xu_data) {
      if (xu_requestId !== xu_state.aiRequestId) {
        return;
      }
      console.log('[xu_match] AI 解读返回：', xu_data);
      var xu_available = !!(xu_data && xu_data.available);
      var xu_text = xu_textOf(xu_data);
      xu_el.aiAnswer.textContent = xu_text || '暂无解读内容';
      if (xu_available) {
        xu_setAiStatus('AI 解读已生成，仅基于上方算法候选', 'normal');
      } else {
        xu_setAiStatus('AI 解读暂不可用，已保留算法结果，可参考上方匹配特征', 'warn');
        if (xu_window.xu_toast) {
          xu_window.xu_toast('AI 解读暂不可用，已保留算法结果', 'info');
        }
      }
    }).catch(function (xu_error) {
      if (xu_requestId !== xu_state.aiRequestId) {
        return;
      }
      console.error('[xu_match] AI 解读请求失败：', xu_error);
      xu_setAiStatus('AI 解读请求失败，算法结果不受影响：' + (xu_error && xu_error.message ? xu_error.message : '未知错误'), 'error');
      if (xu_window.xu_toast) {
        xu_window.xu_toast('AI 解读请求失败', 'error');
      }
    }).then(function () {
      if (xu_requestId === xu_state.aiRequestId) {
        xu_state.aiLoading = false;
      }
    });
  }

  /**
   * 读取解读文本
   * @param {object} xu_data 接口数据
   * @returns {string}
   */
  function xu_textOf(xu_data) {
    if (!xu_data) {
      return '';
    }
    return String(xu_data.explanation || xu_data.text || xu_data.content || '').trim();
  }

  /**
   * 发起一次匹配
   * @param {object} xu_demand 需求特征
   */
  function xu_runMatch(xu_demand) {
    xu_state.demand = xu_demand;
    xu_state.candidates = [];
    xu_state.aiLoading = false;
    xu_state.aiRequestId += 1;
    xu_el.submit.disabled = true;
    xu_el.submitText.textContent = '匹配中…';
    xu_resetFollowup();
    xu_el.aiSection.classList.add('xu_hide');
    xu_el.aiAnswer.textContent = '';
    xu_setAiStatus('等待匹配结果…', 'normal');

    xu_window.xu_api('/api/match/match', {
      method: 'POST',
      body: {
        categoryId: xu_demand.categoryId,
        exchangeType: xu_demand.exchangeType,
        conditionLevel: xu_demand.conditionLevel,
        distanceKm: xu_demand.distanceKm,
        availableTime: xu_demand.availableTime,
        tags: xu_demand.tags
      }
    }).then(function (xu_data) {
      console.log('[xu_match] 匹配接口返回：', xu_data);
      var xu_list = xu_data && Array.isArray(xu_data.list) ? xu_data.list : [];
      xu_state.candidates = xu_list;
      xu_renderResults(xu_list);
      xu_saveRecent(xu_demand, xu_list);

      if (xu_list.length === 0) {
        if (xu_window.xu_toast) {
          xu_window.xu_toast('没有匹配到候选物品，请调整条件', 'error');
        }
        return;
      }

      try {
        xu_el.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (xu_error) {
        console.error('[xu_match] 结果滚动失败：', xu_error);
      }

      xu_requestExplain(xu_demand, xu_list, xu_defaultQuestion);
    }).catch(function (xu_error) {
      console.error('[xu_match] 匹配请求失败：', xu_error);
      xu_el.resultsSection.classList.add('xu_hide');
      xu_showFormError('匹配失败：' + (xu_error && xu_error.message ? xu_error.message : '未知错误'));
    }).then(function () {
      xu_el.submit.disabled = false;
      xu_el.submitText.textContent = '开始匹配';
    });
  }

  /**
   * 发起追问
   * @param {string} xu_question 问题文本
   */
  function xu_askQuestion(xu_question) {
    var xu_text = String(xu_question || '').trim();
    if (xu_state.followupUsed) {
      if (xu_window.xu_toast) {
        xu_window.xu_toast('本轮 AI 咨询已结束', 'error');
      }
      return;
    }
    if (!xu_text) {
      if (xu_window.xu_toast) {
        xu_window.xu_toast('请先输入追问内容', 'error');
      }
      return;
    }
    if (xu_state.aiLoading) {
      if (xu_window.xu_toast) {
        xu_window.xu_toast('AI 正在思考，请稍候', 'error');
      }
      return;
    }
    if (!xu_state.demand || xu_state.candidates.length === 0) {
      if (xu_window.xu_toast) {
        xu_window.xu_toast('请先完成一次匹配', 'error');
      }
      return;
    }
    console.log('[xu_match] 追问：' + xu_text);
    xu_lockFollowup();
    xu_requestExplain(xu_state.demand, xu_state.candidates, xu_text);
  }

  /**
   * 绑定页面事件
   */
  function xu_bindEvents() {
    xu_bindChoiceGroup(xu_el.exchangeChoices, 'xu-exchange', null);
    xu_bindChoiceGroup(xu_el.conditionChoices, 'xu-condition', null);
    xu_bindChoiceGroup(xu_el.timeChoices, 'xu-time', function (xu_label) {
      xu_selectTimeOptionByLabel(xu_label);
    });

    xu_el.distance.addEventListener('input', xu_updateDistanceLabel);

    xu_el.tags.addEventListener('click', function (xu_event) {
      var xu_button = xu_event.target.closest('.xu_match-tag');
      if (!xu_button) {
        return;
      }
      var xu_active = xu_button.classList.toggle('xu_match-tag--active');
      xu_button.setAttribute('aria-pressed', xu_active ? 'true' : 'false');
      xu_hideFormError();
    });

    xu_el.form.addEventListener('submit', function (xu_event) {
      xu_event.preventDefault();
      var xu_demand = xu_collectDemand();
      if (!xu_demand) {
        return;
      }
      xu_hideFormError();
      console.log('[xu_match] 提交需求：', xu_demand);
      xu_runMatch(xu_demand);
    });

    xu_el.category.addEventListener('change', xu_hideFormError);

    xu_el.recentList.addEventListener('click', function (xu_event) {
      var xu_button = xu_event.target.closest('[data-xu-recent]');
      if (!xu_button) {
        return;
      }
      var xu_index = Number(xu_button.getAttribute('data-xu-recent'));
      var xu_records = xu_loadRecent();
      if (xu_records[xu_index]) {
        xu_applyDemand(xu_records[xu_index].demand);
      }
    });

    xu_el.aiToggle.addEventListener('click', function () {
      xu_setAiOpen(!xu_state.aiOpen);
    });

    xu_el.aiQuick.addEventListener('click', function (xu_event) {
      var xu_button = xu_event.target.closest('[data-xu-question]');
      if (!xu_button || xu_button.disabled) {
        return;
      }
      xu_askQuestion(xu_button.getAttribute('data-xu-question'));
    });

    xu_el.aiSend.addEventListener('click', function () {
      xu_askQuestion(xu_el.aiInput.value);
    });

    xu_el.aiInput.addEventListener('keydown', function (xu_event) {
      if (xu_event.key === 'Enter') {
        xu_event.preventDefault();
        xu_askQuestion(xu_el.aiInput.value);
      }
    });
  }

  /**
   * 页面初始化
   */
  function xu_init() {
    xu_renderTimeOptions();
    xu_updateDistanceLabel();
    xu_bindEvents();
    xu_renderRecent();
    xu_loadCategories();

    if (xu_window.xu_initBottomNav) {
      xu_window.xu_initBottomNav('match');
    }
    console.log('[xu_match] 智能匹配页初始化完成');
  }

  xu_init();
})(window, document);
