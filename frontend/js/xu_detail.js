// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_fallbackImage = '/images/item-other.svg';
  var xu_defaultAvatar = 'images/avatar-default.svg';
  var xu_recentKey = 'xu_recent_items';
  var xu_recentMax = 6;
  var xu_compareKey = 'xu_compare_items';
  var xu_compareMax = 3;
  var xu_itemId = 0;
  var xu_item = null;
  var xu_favPending = false;

  var xu_statusNode = document.getElementById('xu_detail_status');
  var xu_errorNode = document.getElementById('xu_detail_error');
  var xu_errorTitle = document.getElementById('xu_detail_error_title');
  var xu_errorText = document.getElementById('xu_detail_error_text');
  var xu_contentNode = document.getElementById('xu_detail_content');
  var xu_favBtn = document.getElementById('xu_detail_fav');
  var xu_favTopBtn = document.getElementById('xu_detail_fav_top');
  var xu_favIcon = document.getElementById('xu_detail_fav_icon');
  var xu_favText = document.getElementById('xu_detail_fav_text');
  var xu_favTopIcon = document.getElementById('xu_detail_fav_top_icon');
  var xu_contactBtn = document.getElementById('xu_detail_contact_btn');
  var xu_compareBtn = document.getElementById('xu_detail_compare_btn');
  var xu_compareText = document.getElementById('xu_detail_compare_text');
  var xu_recommendNode = document.getElementById('xu_detail_recommend');
  var xu_recommendStatus = document.getElementById('xu_detail_recommend_status');
  var xu_commentList = document.getElementById('xu_detail_comment_list');
  var xu_commentEmpty = document.getElementById('xu_detail_comment_empty');
  var xu_commentStatus = document.getElementById('xu_detail_comment_status');
  var xu_commentCount = document.getElementById('xu_detail_comment_count');
  var xu_commentLogin = document.getElementById('xu_detail_comment_login');
  var xu_commentLoginLink = document.getElementById('xu_detail_comment_login_link');
  var xu_commentForm = document.getElementById('xu_detail_comment_form');
  var xu_commentInput = document.getElementById('xu_detail_comment_input');
  var xu_commentTip = document.getElementById('xu_detail_comment_tip');
  var xu_commentSubmit = document.getElementById('xu_detail_comment_submit');
  var xu_commentTotal = 0;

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
   * 想要人数文案（0 显示新发布）
   * @param {object} xu_data 物品对象
   * @returns {string}
   */
  function xu_wantText(xu_data) {
    var xu_count = Number(xu_data && xu_data.favoriteCount) || 0;
    return xu_count > 0 ? xu_count + ' 人想要' : '新发布';
  }

  /**
   * 读取对比清单
   * @returns {Array}
   */
  function xu_compareRead() {
    try {
      var xu_raw = window.localStorage.getItem(xu_compareKey);
      var xu_list = xu_raw ? JSON.parse(xu_raw) : [];
      return Array.isArray(xu_list) ? xu_list.slice(0, xu_compareMax) : [];
    } catch (xu_error) {
      console.error('[xu_detail] 读取对比清单失败：', xu_error);
      return [];
    }
  }

  /**
   * 保存对比清单
   * @param {Array} xu_list 对比清单
   */
  function xu_compareWrite(xu_list) {
    try {
      window.localStorage.setItem(xu_compareKey, JSON.stringify(xu_list.slice(0, xu_compareMax)));
    } catch (xu_error) {
      console.error('[xu_detail] 保存对比清单失败：', xu_error);
    }
  }

  /**
   * 更新“加入对比”按钮状态
   */
  function xu_compareUpdateButton() {
    if (!xu_compareBtn) {
      return;
    }
    var xu_selected = xu_compareRead().some(function (xu_row) {
      return String(xu_row.id) === String(xu_itemId);
    });
    xu_compareBtn.disabled = !xu_item || xu_selected;
    if (xu_compareText) {
      xu_compareText.textContent = xu_selected ? '已加入对比' : '加入对比';
    }
  }

  /**
   * 把当前物品加入对比清单
   */
  function xu_compareAdd() {
    if (!xu_item) {
      return;
    }
    var xu_list = xu_compareRead();
    var xu_exists = xu_list.some(function (xu_row) {
      return String(xu_row.id) === String(xu_item.id);
    });
    if (xu_exists) {
      if (window.xu_toast) {
        window.xu_toast('该物品已在对比清单中', 'info');
      }
      return;
    }
    if (xu_list.length >= xu_compareMax) {
      if (window.xu_toast) {
        window.xu_toast('最多同时对比 ' + xu_compareMax + ' 件物品', 'error');
      }
      return;
    }

    xu_list.push({
      id: xu_item.id,
      title: xu_item.title,
      imagePath: xu_item.imagePath,
      categoryName: xu_item.categoryName,
      conditionLevel: xu_item.conditionLevel,
      exchangeType: xu_item.exchangeType,
      distanceKm: xu_item.distanceKm,
      location: xu_item.location,
      availableTime: xu_item.availableTime,
      tags: xu_item.tags,
      viewCount: xu_item.viewCount,
      favoriteCount: xu_item.favoriteCount,
      ownerNickname: xu_item.ownerNickname,
      status: xu_item.status
    });
    xu_compareWrite(xu_list);
    xu_compareUpdateButton();
    if (window.xu_toast) {
      window.xu_toast('已加入对比，可前往对比页查看', 'success');
    }
    console.log('[xu_detail] 已加入对比：', xu_item.id, '当前 ' + xu_list.length + ' 件');
  }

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
   * 时间格式化
   * @param {string} xu_value 时间
   * @returns {string}
   */
  function xu_timeText(xu_value) {
    if (window.xu_formatTime) {
      return window.xu_formatTime(xu_value);
    }
    return xu_value ? String(xu_value) : '';
  }

  /**
   * 生成单条评论 HTML
   * @param {object} xu_comment 评论数据
   * @returns {string}
   */
  function xu_commentHtml(xu_comment) {
    var xu_name = xu_comment.userNickname || '校园同学';
    var xu_avatar = xu_comment.userAvatar || xu_defaultAvatar;
    var xu_time = xu_timeText(xu_comment.createdAt) || '刚刚';
    return '' +
      '<article class="xu_detail-comment">' +
        '<img class="xu_detail-comment-avatar" src="' + xu_escape(xu_avatar) + '" alt="' + xu_escape(xu_name) + '的头像" loading="lazy" data-xu-fallback="1" data-xu-avatar="1">' +
        '<div class="xu_detail-comment-body">' +
          '<div class="xu_detail-comment-head">' +
            '<span class="xu_detail-comment-name">' + xu_escape(xu_name) + '</span>' +
            '<time class="xu_detail-comment-time">' + xu_escape(xu_time) + '</time>' +
          '</div>' +
          '<p class="xu_detail-comment-text">' + xu_escape(xu_comment.content) + '</p>' +
        '</div>' +
      '</article>';
  }

  /**
   * 更新评论数量显示
   * @param {number} xu_total 评论总数
   */
  function xu_updateCommentCount(xu_total) {
    xu_commentTotal = Math.max(0, Number(xu_total) || 0);
    if (xu_commentCount) {
      xu_commentCount.textContent = String(xu_commentTotal);
    }
    if (xu_item) {
      xu_item.commentCount = xu_commentTotal;
    }
  }

  /**
   * 渲染评论列表
   * @param {Array} xu_list 评论列表
   * @param {number} xu_total 评论总数
   */
  function xu_renderComments(xu_list, xu_total) {
    var xu_comments = Array.isArray(xu_list) ? xu_list : [];
    xu_updateCommentCount(xu_total !== undefined ? xu_total : xu_comments.length);

    if (!xu_commentList) {
      return;
    }
    if (!xu_comments.length) {
      xu_commentList.innerHTML = '';
      if (xu_commentEmpty) {
        xu_commentEmpty.classList.remove('xu_hide');
      }
      return;
    }

    if (xu_commentEmpty) {
      xu_commentEmpty.classList.add('xu_hide');
    }
    xu_commentList.innerHTML = xu_comments.map(xu_commentHtml).join('');
    xu_bindImageFallback(xu_commentList);
  }

  /**
   * 加载评论列表
   */
  function xu_loadComments() {
    if (!xu_itemId) {
      return;
    }
    if (xu_commentStatus) {
      xu_commentStatus.textContent = '正在加载评论…';
      xu_commentStatus.className = 'xu_status xu_status--info';
    }

    window.xu_api('/api/items/' + xu_itemId + '/comments?page=1&size=20').then(function (xu_data) {
      xu_renderComments(xu_data && xu_data.list, xu_data && xu_data.total);
      if (xu_commentStatus) {
        xu_commentStatus.classList.add('xu_hide');
      }
      console.log('[xu_detail] 评论加载完成：', xu_data);
    }).catch(function (xu_error) {
      console.error('[xu_detail] 评论加载失败：', xu_error);
      if (xu_commentStatus) {
        xu_commentStatus.textContent = '评论加载失败：' + (xu_error.message || '网络异常');
        xu_commentStatus.className = 'xu_status xu_status--error';
      }
    });
  }

  /**
   * 初始化评论输入区与登录状态
   */
  function xu_initCommentForm() {
    if (xu_commentLoginLink) {
      xu_commentLoginLink.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
    }

    var xu_logged = !!(window.xu_getToken && window.xu_getToken());
    if (xu_commentLogin) {
      xu_commentLogin.classList.toggle('xu_hide', xu_logged);
    }
    if (xu_commentForm) {
      xu_commentForm.classList.toggle('xu_hide', !xu_logged);
    }
    if (!xu_commentForm || !xu_commentInput || !xu_commentSubmit) {
      return;
    }

    xu_commentInput.addEventListener('input', function () {
      if (xu_commentTip) {
        xu_commentTip.textContent = xu_commentInput.value.length + '/200';
      }
    });

    xu_commentForm.addEventListener('submit', function (xu_event) {
      xu_event.preventDefault();
      var xu_content = String(xu_commentInput.value || '').trim();
      if (!xu_content) {
        if (window.xu_toast) {
          window.xu_toast('请输入评论内容', 'error');
        }
        xu_commentInput.focus();
        return;
      }
      if (xu_content.length > 200) {
        if (window.xu_toast) {
          window.xu_toast('评论内容不能超过 200 字', 'error');
        }
        return;
      }

      xu_commentSubmit.disabled = true;
      xu_commentSubmit.textContent = '发表中…';
      window.xu_api('/api/items/' + xu_itemId + '/comments', {
        method: 'POST',
        body: { content: xu_content }
      }).then(function (xu_comment) {
        if (!xu_comment) {
          throw new Error('评论返回数据为空');
        }
        xu_commentSubmit.disabled = false;
        xu_commentSubmit.textContent = '发表评论';
        xu_commentInput.value = '';
        if (xu_commentTip) {
          xu_commentTip.textContent = '0/200';
        }
        if (xu_commentList) {
          xu_commentList.insertAdjacentHTML('afterbegin', xu_commentHtml(xu_comment));
          xu_bindImageFallback(xu_commentList);
        }
        if (xu_commentEmpty) {
          xu_commentEmpty.classList.add('xu_hide');
        }
        if (xu_commentStatus) {
          xu_commentStatus.classList.add('xu_hide');
        }
        xu_updateCommentCount(xu_commentTotal + 1);
        if (window.xu_toast) {
          window.xu_toast('评论发表成功', 'success');
        }
        console.log('[xu_detail] 评论发表成功：', xu_comment);
      }).catch(function (xu_error) {
        xu_commentSubmit.disabled = false;
        xu_commentSubmit.textContent = '发表评论';
        console.error('[xu_detail] 评论发表失败：', xu_error);
        if (window.xu_toast) {
          window.xu_toast('评论失败：' + (xu_error.message || '网络异常'), 'error');
        }
      });
    });
  }

  /**
   * 图片失败占位
   * @param {HTMLElement} xu_container 容器
   */
  function xu_bindImageFallback(xu_container) {
    var xu_images = xu_container.querySelectorAll('img[data-xu-fallback]');
    Array.prototype.forEach.call(xu_images, function (xu_img) {
      xu_img.addEventListener('error', function () {
        var xu_fallback = xu_img.getAttribute('data-xu-avatar') === '1' ? xu_defaultAvatar : xu_fallbackImage;
        if (xu_img.getAttribute('src') !== xu_fallback) {
          xu_img.setAttribute('src', xu_fallback);
        }
      });
    });
  }

  /**
   * 显示错误状态
   * @param {string} xu_title 标题
   * @param {string} xu_text 说明
   */
  function xu_showError(xu_title, xu_text) {
    if (xu_statusNode) {
      xu_statusNode.classList.add('xu_hide');
    }
    if (xu_contentNode) {
      xu_contentNode.classList.add('xu_hide');
    }
    if (xu_errorTitle) {
      xu_errorTitle.textContent = xu_title;
    }
    if (xu_errorText) {
      xu_errorText.textContent = xu_text;
    }
    if (xu_errorNode) {
      xu_errorNode.classList.remove('xu_hide');
    }
    if (xu_favTopBtn) {
      xu_favTopBtn.disabled = true;
    }
    if (xu_favBtn) {
      xu_favBtn.disabled = true;
    }
  }

  /**
   * 渲染收藏按钮状态
   * @param {boolean} xu_favorited 是否已收藏
   */
  function xu_renderFavState(xu_favorited) {
    var xu_iconName = xu_favorited ? 'favorite' : 'favorite_border';
    var xu_label = xu_favorited ? '已想要' : '我想要';
    if (xu_favIcon) {
      xu_favIcon.textContent = xu_iconName;
    }
    if (xu_favTopIcon) {
      xu_favTopIcon.textContent = xu_iconName;
    }
    if (xu_favText) {
      xu_favText.textContent = xu_label;
    }
    if (xu_favBtn) {
      xu_favBtn.disabled = false;
      xu_favBtn.classList.toggle('xu_detail-fav--active', !!xu_favorited);
      xu_favBtn.setAttribute('aria-pressed', xu_favorited ? 'true' : 'false');
    }
    if (xu_favTopBtn) {
      xu_favTopBtn.disabled = false;
      xu_favTopBtn.setAttribute('aria-label', xu_favorited ? '取消收藏' : '收藏物品');
    }
  }

  /**
   * 写入最近浏览（最多 6 条）
   * @param {object} xu_record 物品信息
   */
  function xu_writeRecent(xu_record) {
    try {
      var xu_raw = window.localStorage.getItem(xu_recentKey);
      var xu_list = xu_raw ? JSON.parse(xu_raw) : [];
      if (!Array.isArray(xu_list)) {
        xu_list = [];
      }
      xu_list = xu_list.filter(function (xu_entry) {
        return xu_entry && String(xu_entry.id) !== String(xu_record.id);
      });
      xu_list.unshift(xu_record);
      window.localStorage.setItem(xu_recentKey, JSON.stringify(xu_list.slice(0, xu_recentMax)));
    } catch (xu_error) {
      console.error('[xu_detail] 写入最近浏览失败：', xu_error);
    }
  }

  /**
   * 生成推荐卡片
   * @param {object} xu_rec 推荐物品
   * @returns {string}
   */
  function xu_recCardHtml(xu_rec) {
    var xu_wants = Number(xu_rec.favoriteCount) || 0;
    return '' +
      '<a class="xu_rec-card" href="detail.html?id=' + encodeURIComponent(xu_rec.id) + '">' +
        '<span class="xu_item-cover">' +
          '<img src="' + xu_escape(xu_rec.imagePath || xu_fallbackImage) + '" alt="' + xu_escape(xu_rec.title) + '" loading="lazy" data-xu-fallback="1">' +
          '<span class="xu_item-cover-tag">' + xu_escape(xu_rec.conditionLevel || '') + '</span>' +
        '</span>' +
        '<span class="xu_item-body">' +
          '<span class="xu_item-title">' + xu_escape(xu_rec.title) + '</span>' +
          '<span class="xu_item-price">' + xu_escape(xu_exchangeLabel(xu_rec.exchangeType)) + '</span>' +
          '<span class="xu_item-sub">' +
            '<span class="xu_item-cond">' + xu_escape(xu_rec.conditionLevel || '') + '</span>' +
            '<span class="xu_item-wants">' + (xu_wants > 0 ? xu_wants + ' 人想要' : '新发布') + '</span>' +
          '</span>' +
          '<span class="xu_item-meta">' +
            '<span class="xu_item-seller">' + xu_escape(xu_rec.ownerNickname || '校园同学') + '</span>' +
            '<span class="xu_item-place"><i class="xu_icon" aria-hidden="true">place</i>' + xu_escape(xu_rec.location || '校内') + '</span>' +
          '</span>' +
        '</span>' +
      '</a>';
  }

  /**
   * 渲染相关推荐
   * @param {Array} xu_list 推荐列表
   */
  function xu_renderRecommend(xu_list) {
    if (!xu_recommendNode) {
      return;
    }
    var xu_items = Array.isArray(xu_list) ? xu_list.filter(function (xu_rec) {
      return xu_rec && String(xu_rec.id) !== String(xu_itemId);
    }).slice(0, 5) : [];

    if (!xu_items.length) {
      xu_recommendNode.innerHTML = '';
      if (xu_recommendStatus) {
        xu_recommendStatus.textContent = '暂无相关推荐，去看看其他闲置吧。';
        xu_recommendStatus.className = 'xu_status xu_status--info';
      }
      return;
    }

    if (xu_recommendStatus) {
      xu_recommendStatus.classList.add('xu_hide');
    }
    xu_recommendNode.innerHTML = xu_items.map(xu_recCardHtml).join('');
    xu_bindImageFallback(xu_recommendNode);
  }

  /**
   * 按分类加载同类推荐
   * @param {number} xu_categoryId 分类 ID
   */
  function xu_fallbackRecommend(xu_categoryId) {
    if (!xu_categoryId) {
      xu_renderRecommend([]);
      return;
    }
    window.xu_api('/api/items?page=1&size=5&categoryId=' + encodeURIComponent(xu_categoryId)).then(function (xu_data) {
      var xu_list = xu_data && Array.isArray(xu_data.list) ? xu_data.list : [];
      xu_renderRecommend(xu_list);
      console.log('[xu_detail] 同类推荐加载完成：', xu_list);
    }).catch(function (xu_error) {
      console.error('[xu_detail] 同类推荐加载失败：', xu_error);
      if (xu_recommendStatus) {
        xu_recommendStatus.textContent = '相关推荐加载失败：' + (xu_error.message || '网络异常');
        xu_recommendStatus.className = 'xu_status xu_status--error';
      }
    });
  }

  /**
   * 渲染详情
   * @param {object} xu_data 详情数据
   */
  function xu_renderDetail(xu_data) {
    xu_item = xu_data;

    if (document.title.indexOf(xu_data.title) < 0) {
      document.title = xu_data.title + ' | 校园物品互助平台';
    }

    var xu_image = document.getElementById('xu_detail_image');
    if (xu_image) {
      xu_image.src = xu_data.imagePath || xu_fallbackImage;
      xu_image.alt = xu_data.title || '物品图片';
      xu_image.setAttribute('data-xu-fallback', '1');
      xu_bindImageFallback(xu_contentNode);
    }

    var xu_condition = document.getElementById('xu_detail_condition');
    if (xu_condition) {
      xu_condition.textContent = xu_data.conditionLevel || '成色未知';
    }

    var xu_price = document.getElementById('xu_detail_price');
    if (xu_price) {
      xu_price.textContent = xu_exchangeLabel(xu_data.exchangeType);
    }
    var xu_priceNote = document.getElementById('xu_detail_price_note');
    if (xu_priceNote) {
      xu_priceNote.textContent = '交易方式 · ' + (xu_data.exchangeType || '赠送');
    }
    var xu_wants = document.getElementById('xu_detail_wants');
    if (xu_wants) {
      xu_wants.textContent = xu_wantText(xu_data);
    }
    var xu_views = document.getElementById('xu_detail_views');
    if (xu_views) {
      xu_views.textContent = (Number(xu_data.viewCount) || 0) + ' 次浏览';
    }
    xu_updateCommentCount(xu_data.commentCount);
    xu_compareUpdateButton();

    var xu_title = document.getElementById('xu_detail_title');
    if (xu_title) {
      xu_title.textContent = xu_data.title || '未命名物品';
    }

    var xu_tags = document.getElementById('xu_detail_tags');
    if (xu_tags) {
      xu_tags.innerHTML = '' +
        '<span class="xu_tag xu_tag--primary">' + xu_escape(xu_data.conditionLevel) + '</span>' +
        '<span class="xu_tag xu_tag--dark">' + xu_escape(xu_data.exchangeType) + '</span>' +
        '<span class="xu_tag xu_tag--outline">' + xu_escape(xu_data.categoryName) + '</span>';
    }

    var xu_distance = document.getElementById('xu_detail_distance');
    if (xu_distance) {
      xu_distance.textContent = (xu_data.distanceKm !== undefined ? xu_data.distanceKm : '-') + ' km';
    }
    var xu_location = document.getElementById('xu_detail_location');
    if (xu_location) {
      xu_location.textContent = xu_data.location || '未填写';
    }
    var xu_available = document.getElementById('xu_detail_available');
    if (xu_available) {
      xu_available.textContent = xu_data.availableTime || '时间灵活';
    }
    var xu_category = document.getElementById('xu_detail_category');
    if (xu_category) {
      xu_category.textContent = xu_data.categoryName || '其他';
    }

    var xu_tagList = document.getElementById('xu_detail_tag_list');
    if (xu_tagList) {
      var xu_tagsArray = Array.isArray(xu_data.tags) ? xu_data.tags : [];
      xu_tagList.innerHTML = xu_tagsArray.map(function (xu_tag) {
        return '<span class="xu_tag xu_tag--outline">#' + xu_escape(xu_tag) + '</span>';
      }).join('');
    }

    var xu_desc = document.getElementById('xu_detail_desc');
    if (xu_desc) {
      xu_desc.textContent = xu_data.description || '发布者暂未填写详细描述。';
    }

    var xu_avatar = document.getElementById('xu_detail_avatar');
    if (xu_avatar) {
      xu_avatar.src = xu_data.ownerAvatar || xu_defaultAvatar;
      xu_avatar.alt = (xu_data.ownerNickname || '发布者') + '的头像';
      xu_avatar.setAttribute('data-xu-fallback', '1');
      xu_avatar.setAttribute('data-xu-avatar', '1');
      xu_bindImageFallback(xu_contentNode);
    }

    var xu_owner = document.getElementById('xu_detail_owner');
    if (xu_owner) {
      xu_owner.textContent = xu_data.ownerNickname || '匿名同学';
    }
    var xu_time = document.getElementById('xu_detail_time');
    if (xu_time) {
      xu_time.textContent = '发布于 ' + (xu_timeText(xu_data.createdAt) || '未知时间');
    }

    var xu_contact = document.getElementById('xu_detail_contact');
    if (xu_contact) {
      if (window.xu_getToken && window.xu_getToken()) {
        if (xu_data.ownerPhone) {
          xu_contact.className = 'xu_detail-contact xu_detail-contact--ok';
          xu_contact.innerHTML = '' +
            '<div class="xu_detail-contact-row">' +
              '<i class="xu_icon xu_icon--sm" aria-hidden="true">phone</i>' +
              '<strong>' + xu_escape(xu_data.ownerPhone) + '</strong>' +
            '</div>';
        } else {
          xu_contact.className = 'xu_detail-contact xu_detail-contact--locked';
          xu_contact.textContent = '发布者未填写联系方式，可在“我的”页面查看匹配记录。';
        }
      } else {
        xu_contact.className = 'xu_detail-contact xu_detail-contact--locked';
        xu_contact.innerHTML = '' +
          '<div class="xu_detail-contact-row">' +
            '<i class="xu_icon xu_icon--sm" aria-hidden="true">lock</i>' +
            '<span>登录后可见发布者联系方式</span>' +
          '</div>' +
          '<a class="xu_detail-contact-link" href="login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search) + '">' +
            '<i class="xu_icon xu_icon--sm" aria-hidden="true">login</i>去登录' +
          '</a>';
      }
    }

    xu_renderFavState(xu_data.favorited === true);

    var xu_recommendations = Array.isArray(xu_data.recommendations) ? xu_data.recommendations : [];
    xu_renderRecommend(xu_recommendations);
    if (!xu_recommendations.length) {
      xu_fallbackRecommend(xu_data.categoryId);
    }

    if (xu_statusNode) {
      xu_statusNode.classList.add('xu_hide');
    }
    if (xu_errorNode) {
      xu_errorNode.classList.add('xu_hide');
    }
    if (xu_contentNode) {
      xu_contentNode.classList.remove('xu_hide');
    }

    xu_writeRecent({
      id: xu_data.id,
      title: xu_data.title,
      imagePath: xu_data.imagePath || xu_fallbackImage,
      conditionLevel: xu_data.conditionLevel,
      distanceKm: xu_data.distanceKm,
      location: xu_data.location,
      viewedAt: new Date().toISOString()
    });

    console.log('[xu_detail] 详情加载完成：', xu_data);
    xu_loadComments();
  }

  /**
   * 加载详情
   */
  function xu_loadDetail() {
    window.xu_api('/api/items/' + xu_itemId).then(function (xu_data) {
      if (!xu_data) {
        xu_showError('物品不存在', '没有找到对应的物品信息。');
        return;
      }
      xu_renderDetail(xu_data);
    }).catch(function (xu_error) {
      console.error('[xu_detail] 详情加载失败：', xu_error);
      if (Number(xu_error.code) === 404) {
        xu_showError('物品不存在', '该物品可能已被删除或下架。');
      } else if (Number(xu_error.code) === 400) {
        xu_showError('物品编号不合法', '请从闲置列表重新选择物品。');
      } else {
        xu_showError('详情加载失败', (xu_error.message || '网络异常') + '，请稍后重试。');
      }
    });
  }

  /**
   * 切换收藏状态
   */
  function xu_toggleFavorite() {
    if (!xu_item || xu_favPending) {
      return;
    }
    if (!window.xu_getToken || !window.xu_getToken()) {
      if (window.xu_toast) {
        window.xu_toast('请先登录后再收藏', 'error');
      }
      window.setTimeout(function () {
        window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
      }, 700);
      return;
    }

    var xu_nextFavorited = !(xu_item.favorited === true);
    var xu_method = xu_nextFavorited ? 'POST' : 'DELETE';

    xu_favPending = true;
    if (xu_favBtn) {
      xu_favBtn.disabled = true;
    }
    if (xu_favTopBtn) {
      xu_favTopBtn.disabled = true;
    }

    window.xu_api('/api/user/favorites/' + xu_item.id, { method: xu_method }).then(function (xu_data) {
      xu_favPending = false;
      var xu_wasFavorited = xu_item.favorited === true;
      xu_item.favorited = xu_data && xu_data.favorited !== undefined ? xu_data.favorited === true : xu_nextFavorited;
      if (xu_item.favoriteCount !== undefined) {
        var xu_delta = 0;
        if (xu_item.favorited && !xu_wasFavorited) {
          xu_delta = 1;
        } else if (!xu_item.favorited && xu_wasFavorited) {
          xu_delta = -1;
        }
        xu_item.favoriteCount = Math.max(0, Number(xu_item.favoriteCount) + xu_delta);
        var xu_wantsNode = document.getElementById('xu_detail_wants');
        if (xu_wantsNode) {
          xu_wantsNode.textContent = xu_wantText(xu_item);
        }
      }
      xu_renderFavState(xu_item.favorited);
      if (window.xu_toast) {
        window.xu_toast(xu_item.favorited ? '已标记想要' : '已取消想要', 'success');
      }
      console.log('[xu_detail] 收藏状态更新：', xu_data);
    }).catch(function (xu_error) {
      xu_favPending = false;
      xu_renderFavState(xu_item.favorited === true);
      console.error('[xu_detail] 收藏操作失败：', xu_error);
      if (window.xu_toast) {
        window.xu_toast('操作失败：' + (xu_error.message || '网络异常'), 'error');
      }
    });
  }

  /**
   * 点击「联系 TA」：未登录跳登录，已登录展示联系方式
   */
  function xu_contactOwner() {
    if (!window.xu_getToken || !window.xu_getToken()) {
      if (window.xu_toast) {
        window.xu_toast('请先登录后查看联系方式', 'error');
      }
      window.setTimeout(function () {
        window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
      }, 700);
      return;
    }
    var xu_contact = document.getElementById('xu_detail_contact');
    if (xu_item && xu_item.ownerPhone) {
      if (xu_contact) {
        xu_contact.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (window.xu_toast) {
        window.xu_toast('已展示发布者联系方式', 'success');
      }
    } else if (window.xu_toast) {
      window.xu_toast('发布者暂未填写联系方式', 'error');
    }
  }

  /**
   * 初始化返回按钮
   */
  function xu_initBack() {
    var xu_back = document.getElementById('xu_detail_back');
    if (!xu_back) {
      return;
    }
    xu_back.addEventListener('click', function (xu_event) {
      if (window.history.length > 1) {
        xu_event.preventDefault();
        window.history.back();
      }
    });
  }

  /* ---------- 初始化 ---------- */
  xu_initBack();
  xu_initCommentForm();
  if (xu_compareBtn) {
    xu_compareBtn.addEventListener('click', xu_compareAdd);
  }

  xu_itemId = parseInt(window.xu_query ? window.xu_query('id') : '', 10);
  if (!Number.isFinite(xu_itemId) || xu_itemId < 1) {
    xu_showError('缺少物品编号', '请从闲置列表或首页选择物品后进入详情页。');
    console.error('[xu_detail] URL 缺少合法的 id 参数');
  } else {
    xu_loadDetail();
  }

  if (xu_favBtn) {
    xu_favBtn.addEventListener('click', xu_toggleFavorite);
  }
  if (xu_favTopBtn) {
    xu_favTopBtn.addEventListener('click', xu_toggleFavorite);
  }
  if (xu_contactBtn) {
    xu_contactBtn.addEventListener('click', xu_contactOwner);
  }

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('list');
  }

  console.log('[xu_detail] 详情页初始化完成，物品 ID：' + xu_itemId);
})();
