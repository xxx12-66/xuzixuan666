// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_faq = document.getElementById('xu_about_faq');

  if (xu_faq) {
    var xu_items = xu_faq.querySelectorAll('.xu_about_faq-item');

    /**
     * 收起所有 FAQ
     * @param {HTMLElement} xu_except 保持展开的条目
     */
    function xu_aboutCloseAll(xu_except) {
      Array.prototype.forEach.call(xu_items, function (xu_item) {
        if (xu_item === xu_except) {
          return;
        }
        xu_item.classList.remove('xu_about_faq-item--on');
        var xu_button = xu_item.querySelector('.xu_about_faq-q');
        if (xu_button) {
          xu_button.setAttribute('aria-expanded', 'false');
        }
      });
    }

    xu_faq.addEventListener('click', function (xu_event) {
      var xu_button = xu_event.target.closest('.xu_about_faq-q');
      if (!xu_button) {
        return;
      }
      var xu_item = xu_button.closest('.xu_about_faq-item');
      if (!xu_item) {
        return;
      }
      var xu_open = xu_item.classList.contains('xu_about_faq-item--on');
      if (xu_open) {
        xu_item.classList.remove('xu_about_faq-item--on');
        xu_button.setAttribute('aria-expanded', 'false');
        console.log('[xu_about] 收起问题：' + xu_button.textContent.trim());
        return;
      }
      xu_aboutCloseAll(xu_item);
      xu_item.classList.add('xu_about_faq-item--on');
      xu_button.setAttribute('aria-expanded', 'true');
      console.log('[xu_about] 展开问题：' + xu_button.textContent.trim());
    });
  }

  if (window.xu_initBottomNav) {
    window.xu_initBottomNav('about');
  }

  console.log('[xu_about] 关于页初始化完成');
})();
