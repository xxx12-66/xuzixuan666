// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_compareKey = 'xu_compare_items';
  var xu_compareMax = 3;
  var xu_fallbackImage = '/images/item-other.svg';
  var xu_wrapNode = document.getElementById('xu_compare_wrap');
  var xu_statusNode = document.getElementById('xu_compare_status');
  var xu_emptyNode = document.getElementById('xu_compare_empty');
  var xu_clearBtn = document.getElementById('xu_compare_clear');

  /**
   * HTML 转义
   * @param {*} xu_value 原始值
   * @returns {string}
   */
  function xu_escape(xu_value) {
    return String(xu_value === undefined || xu_value === null ? '' : xu_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 读取对比清单
   * @returns {Array}
   */
  function xu_read() {
    try {
      var xu_raw = window.localStorage.getItem(xu_compareKey);
      var xu_list = xu_raw ? JSON.parse(xu_raw) : [];
      if (!Array.isArray(xu_list)) {
        return [];
      }
      return xu_list.filter(function (xu_item) {
        return xu_item && Number(xu_item.id) > 0;
      }).slice(0, xu_compareMax);
    } catch (xu_error) {
      console.error('[xu_compare] 读取对比清单失败：', xu_error);
      return [];
    }
  }

  /**
   * 保存对比清单
   * @param {Array} xu_list 对比清单
   */
  function xu_save(xu_list) {
    try {
      window.localStorage.setItem(xu_compareKey, JSON.stringify(xu_list.slice(0, xu_compareMax)));
    } catch (xu_error) {
      console.error('[xu_compare] 保存对比清单失败：', xu_error);
    }
  }

  /**
   * 交易方式转闲鱼式文案
   * @param {string} xu_type 交易方式
   * @returns {string}
   */
  function xu_exchangeLabel(xu_type) {
    if (xu_type === '赠送' || xu_type === '免费借用') {
      return '免费送';
    }
    if (xu_type === '物物交换') {
      return '可交换';
    }
    if (xu_type === '低价转让') {
      return '低价转让';
    }
    return xu_type || '可交换';
  }

  /**
   * 物品状态转中文
   * @param {string} xu_status 状态
   * @returns {string}
   */
  function xu_statusLabel(xu_status) {
    if (xu_status === 'matched') {
      return '交易中';
    }
    if (xu_status === 'done') {
      return '已完成';
    }
    return '可交易';
  }

  /**
   * 标签统一为数组
   * @param {*} xu_tags 标签
   * @returns {Array}
   */
  function xu_tagList(xu_tags) {
    if (Array.isArray(xu_tags)) {
      return xu_tags.filter(function (xu_tag) {
        return String(xu_tag || '').trim() !== '';
      });
    }
    if (typeof xu_tags === 'string' && xu_tags.trim() !== '') {
      return xu_tags.split(/[,，\s]+/).filter(function (xu_tag) {
        return xu_tag !== '';
      });
    }
    return [];
  }

  /**
   * 想要人数文案
   * @param {object} xu_item 物品
   * @returns {string}
   */
  function xu_wantText(xu_item) {
    var xu_count = Number(xu_item && xu_item.favoriteCount) || 0;
    return xu_count > 0 ? xu_count + ' 人想要' : '新发布';
  }

  /**
   * 距离文案
   * @param {*} xu_distance 距离（公里）
   * @returns {string}
   */
  function xu_distanceText(xu_distance) {
    var xu_value = Number(xu_distance);
    if (!Number.isFinite(xu_value)) {
      return '校内';
    }
    return xu_value.toFixed(1) + ' km';
  }

  /**
   * 生成列头单元格
   * @param {object} xu_item 物品
   * @returns {string}
   */
  function xu_headCellHtml(xu_item) {
    var xu_image = xu_item.imagePath || xu_fallbackImage;
    var xu_title = xu_item.title || '未命名物品';
    return '' +
      '<div class="xu_compare-cell xu_compare-head-cell">' +
        '<button class="xu_compare-remove" type="button" data-xu-compare-remove="' + encodeURIComponent(xu_item.id) + '" aria-label="从对比中移除">' +
          '<i class="xu_icon xu_icon--sm" aria-hidden="true">close</i>' +
        '</button>' +
        '<img class="xu_compare-cover" src="' + xu_escape(xu_image) + '" alt="' + xu_escape(xu_title) + '" loading="lazy" data-xu-fallback="1">' +
        '<a class="xu_compare-name" href="detail.html?id=' + encodeURIComponent(xu_item.id) + '">' + xu_escape(xu_title) + '</a>' +
        '<span class="xu_compare-owner">发布者：' + xu_escape(xu_item.ownerNickname || '校园同学') + '</span>' +
      '</div>';
  }

  /**
   * 生成普通值单元格
   * @param {string} xu_text 文本
   * @param {boolean} xu_strong 是否强调
   * @returns {string}
   */
  function xu_valueCellHtml(xu_text, xu_strong) {
    return '<div class="xu_compare-cell xu_compare-value' + (xu_strong ? ' xu_compare-value--strong' : '') + '">' + xu_escape(xu_text) + '</div>';
  }

  /**
   * 生成标签单元格
   * @param {object} xu_item 物品
   * @returns {string}
   */
  function xu_tagsCellHtml(xu_item) {
    var xu_tags = xu_tagList(xu_item.tags);
    if (!xu_tags.length) {
      return '<div class="xu_compare-cell xu_compare-value">暂无标签</div>';
    }
    return '' +
      '<div class="xu_compare-cell xu_compare-value">' +
        '<span class="xu_compare-tags">' +
          xu_tags.map(function (xu_tag) {
            return '<span class="xu_compare-tag">' + xu_escape(xu_tag) + '</span>';
          }).join('') +
        '</span>' +
      '</div>';
  }

  /**
   * 对比行定义
   * @param {object} xu_item 物品
   * @returns {Array}
   */
  function xu_rowList(xu_item) {
    return [
      { label: '分类', html: xu_valueCellHtml(xu_item.categoryName || '未分类', true) },
      { label: '交易方式', html: xu_valueCellHtml(xu_exchangeLabel(xu_item.exchangeType), true) },
      { label: '成色', html: xu_valueCellHtml(xu_item.conditionLevel || '成色未知') },
      { label: '距离', html: xu_valueCellHtml(xu_distanceText(xu_item.distanceKm)) },
      { label: '地点', html: xu_valueCellHtml(xu_item.location || '校内') },
      { label: '可用时间', html: xu_valueCellHtml(xu_item.availableTime || '时间灵活') },
      { label: '标签', html: xu_tagsCellHtml(xu_item) },
      { label: '浏览量', html: xu_valueCellHtml(String(Number(xu_item.viewCount) || 0) + ' 次') },
      { label: '热度', html: xu_valueCellHtml(xu_wantText(xu_item)) },
      { label: '状态', html: xu_valueCellHtml(xu_statusLabel(xu_item.status)) }
    ];
  }

  /**
   * 生成整张对比表 HTML
   * @param {Array} xu_list 对比清单
   * @returns {string}
   */
  function xu_tableHtml(xu_list) {
    // 第一行：左侧表头占位 + 每件物品的卡片列头
    var xu_html = '<div class="xu_compare-table" id="xu_compare_table" style="--xu-count:' + xu_list.length + '">';
    xu_html += '<div class="xu_compare-cell xu_compare-label">物品</div>';
    xu_html += xu_list.map(xu_headCellHtml).join('');

    // 后续每行：左侧行名 + 各物品同项数值
    var xu_rowCount = xu_rowList(xu_list[0]).length;
    for (var xu_index = 0; xu_index < xu_rowCount; xu_index += 1) {
      xu_html += '<div class="xu_compare-cell xu_compare-label">' + xu_escape(xu_rowList(xu_list[0])[xu_index].label) + '</div>';
      xu_html += xu_list.map(function (xu_item) {
        return xu_rowList(xu_item)[xu_index].html;
      }).join('');
    }
    xu_html += '</div>';
    return xu_html;
  }

  /**
   * 图片加载失败时回退占位图
   * @param {HTMLElement} xu_container 容器
   */
  function xu_bindImageFallback(xu_container) {
    Array.prototype.forEach.call(xu_container.querySelectorAll('img[data-xu-fallback]'), function (xu_img) {
      xu_img.addEventListener('error', function () {
        if (xu_img.getAttribute('src') !== xu_fallbackImage) {
          xu_img.setAttribute('src', xu_fallbackImage);
        }
      });
    });
  }

  /**
   * 渲染对比清单
   */
  function xu_render() {
    var xu_list = xu_read();

    if (!xu_list.length) {
      if (xu_wrapNode) {
        xu_wrapNode.innerHTML = '';
        xu_wrapNode.classList.add('xu_hide');
      }
      if (xu_emptyNode) {
        xu_emptyNode.classList.remove('xu_hide');
      }
      if (xu_clearBtn) {
        xu_clearBtn.disabled = true;
      }
      if (xu_statusNode) {
        xu_statusNode.classList.add('xu_hide');
      }
      console.log('[xu_compare] 对比清单为空');
      return;
    }

    if (xu_emptyNode) {
      xu_emptyNode.classList.add('xu_hide');
    }
    if (xu_clearBtn) {
      xu_clearBtn.disabled = false;
    }
    if (xu_statusNode) {
      xu_statusNode.classList.add('xu_hide');
    }
    if (xu_wrapNode) {
      xu_wrapNode.innerHTML = xu_tableHtml(xu_list);
      xu_wrapNode.classList.remove('xu_hide');
      xu_bindImageFallback(xu_wrapNode);
    }
    console.log('[xu_compare] 对比清单渲染完成，共 ' + xu_list.length + ' 件：', xu_list);
  }

  /**
   * 移除一件对比物品
   * @param {string} xu_id 物品 ID
   */
  function xu_remove(xu_id) {
    var xu_list = xu_read().filter(function (xu_item) {
      return String(xu_item.id) !== String(xu_id);
    });
    xu_save(xu_list);
    xu_render();
    if (window.xu_toast) {
      window.xu_toast('已从对比中移除', 'success');
    }
    console.log('[xu_compare] 已移除物品 ' + xu_id + '，剩余 ' + xu_list.length + ' 件');
  }

  if (xu_wrapNode) {
    xu_wrapNode.addEventListener('click', function (xu_event) {
      var xu_btn = xu_event.target.closest('[data-xu-compare-remove]');
      if (!xu_btn) {
        return;
      }
      xu_event.preventDefault();
      xu_remove(decodeURIComponent(xu_btn.getAttribute('data-xu-compare-remove') || ''));
    });
  }

  if (xu_clearBtn) {
    xu_clearBtn.addEventListener('click', function () {
      if (!xu_read().length) {
        return;
      }
      xu_save([]);
      xu_render();
      if (window.xu_toast) {
        window.xu_toast('对比清单已清空', 'success');
      }
      console.log('[xu_compare] 对比清单已清空');
    });
  }

  // 监听其他标签页对对比清单的修改，保持同步
  window.addEventListener('storage', function (xu_event) {
    if (xu_event.key === xu_compareKey) {
      xu_render();
    }
  });

  xu_render();
})();
