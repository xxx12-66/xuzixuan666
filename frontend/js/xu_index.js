// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_canvas = document.getElementById('xu_canvas');
  var xu_pageCountLabel = document.getElementById('xu_page_count');

  /**
   * 更新导航区页面数量
   */
  function xu_updatePageCount() {
    var xu_cards = document.querySelectorAll('.xu_nav .xu_card');
    if (xu_pageCountLabel) {
      xu_pageCountLabel.textContent = '共 ' + xu_cards.length + ' 个页面';
    }
  }

  if (!xu_canvas || !xu_canvas.getContext) {
    xu_updatePageCount();
    return;
  }

  var xu_ctx = xu_canvas.getContext('2d');
  var xu_reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var xu_colors = [
    'rgba(110, 231, 193, ',
    'rgba(125, 211, 252, ',
    'rgba(165, 180, 252, '
  ];
  var xu_width = 0;
  var xu_height = 0;
  var xu_dpr = 1;
  var xu_particles = [];
  var xu_animationId = 0;
  var xu_mouse = { x: -9999, y: -9999, active: false };

  /**
   * 生成区间随机数
   * @param {number} xu_min 最小值
   * @param {number} xu_max 最大值
   * @returns {number}
   */
  function xu_randomBetween(xu_min, xu_max) {
    return Math.random() * (xu_max - xu_min) + xu_min;
  }

  /**
   * 创建一个背景粒子
   * @returns {object}
   */
  function xu_createParticle() {
    return {
      x: Math.random() * xu_width,
      y: Math.random() * xu_height,
      vx: xu_randomBetween(-0.22, 0.22),
      vy: xu_randomBetween(-0.22, 0.22),
      r: xu_randomBetween(0.8, 2.4),
      color: xu_colors[Math.floor(Math.random() * xu_colors.length)]
    };
  }

  /**
   * 按画布尺寸重建粒子集合
   */
  function xu_buildParticles() {
    var xu_count = Math.min(120, Math.max(36, Math.floor((xu_width * xu_height) / 18000)));
    var xu_i;
    xu_particles = [];
    for (xu_i = 0; xu_i < xu_count; xu_i += 1) {
      xu_particles.push(xu_createParticle());
    }
  }

  /**
   * 绘制一帧：连线 + 粒子
   */
  function xu_drawFrame() {
    var xu_linkDistance = 132;
    var xu_i;
    var xu_j;

    xu_ctx.clearRect(0, 0, xu_width, xu_height);

    for (xu_i = 0; xu_i < xu_particles.length; xu_i += 1) {
      var xu_p = xu_particles[xu_i];
      for (xu_j = xu_i + 1; xu_j < xu_particles.length; xu_j += 1) {
        var xu_q = xu_particles[xu_j];
        var xu_dx = xu_p.x - xu_q.x;
        var xu_dy = xu_p.y - xu_q.y;
        var xu_distance = Math.sqrt(xu_dx * xu_dx + xu_dy * xu_dy);
        if (xu_distance < xu_linkDistance) {
          var xu_alpha = (1 - xu_distance / xu_linkDistance) * 0.22;
          xu_ctx.strokeStyle = 'rgba(110, 231, 193, ' + xu_alpha.toFixed(3) + ')';
          xu_ctx.lineWidth = 1;
          xu_ctx.beginPath();
          xu_ctx.moveTo(xu_p.x, xu_p.y);
          xu_ctx.lineTo(xu_q.x, xu_q.y);
          xu_ctx.stroke();
        }
      }
    }

    for (xu_i = 0; xu_i < xu_particles.length; xu_i += 1) {
      var xu_dot = xu_particles[xu_i];
      xu_ctx.beginPath();
      xu_ctx.fillStyle = xu_dot.color + '0.72)';
      xu_ctx.arc(xu_dot.x, xu_dot.y, xu_dot.r, 0, Math.PI * 2);
      xu_ctx.fill();
    }
  }

  /**
   * 更新粒子位置并绘制，随后请求下一帧
   */
  function xu_step() {
    var xu_i;
    for (xu_i = 0; xu_i < xu_particles.length; xu_i += 1) {
      var xu_p = xu_particles[xu_i];
      xu_p.x += xu_p.vx;
      xu_p.y += xu_p.vy;

      if (xu_p.x < -12) {
        xu_p.x = xu_width + 12;
      } else if (xu_p.x > xu_width + 12) {
        xu_p.x = -12;
      }
      if (xu_p.y < -12) {
        xu_p.y = xu_height + 12;
      } else if (xu_p.y > xu_height + 12) {
        xu_p.y = -12;
      }

      if (xu_mouse.active) {
        var xu_dx = xu_p.x - xu_mouse.x;
        var xu_dy = xu_p.y - xu_mouse.y;
        var xu_distance = Math.sqrt(xu_dx * xu_dx + xu_dy * xu_dy);
        if (xu_distance < 120 && xu_distance > 0.1) {
          var xu_force = ((120 - xu_distance) / 120) * 0.55;
          xu_p.x += (xu_dx / xu_distance) * xu_force;
          xu_p.y += (xu_dy / xu_distance) * xu_force;
        }
      }
    }

    xu_drawFrame();
    xu_animationId = window.requestAnimationFrame(xu_step);
  }

  /**
   * 同步画布尺寸与设备像素比
   */
  function xu_resizeCanvas() {
    xu_dpr = Math.min(window.devicePixelRatio || 1, 2);
    xu_width = window.innerWidth;
    xu_height = window.innerHeight;
    xu_canvas.width = Math.floor(xu_width * xu_dpr);
    xu_canvas.height = Math.floor(xu_height * xu_dpr);
    xu_canvas.style.width = xu_width + 'px';
    xu_canvas.style.height = xu_height + 'px';
    xu_ctx.setTransform(xu_dpr, 0, 0, xu_dpr, 0, 0);
    xu_buildParticles();
    xu_drawFrame();
  }

  window.addEventListener('resize', xu_resizeCanvas);

  window.addEventListener('pointermove', function (xu_event) {
    xu_mouse.x = xu_event.clientX;
    xu_mouse.y = xu_event.clientY;
    xu_mouse.active = true;
  });

  window.addEventListener('pointerleave', function () {
    xu_mouse.active = false;
    xu_mouse.x = -9999;
    xu_mouse.y = -9999;
  });

  xu_updatePageCount();
  xu_resizeCanvas();

  if (!xu_reducedMotion) {
    xu_animationId = window.requestAnimationFrame(xu_step);
  }

  console.log('[xu_index] 首页初始化完成，页面导航共 ' + document.querySelectorAll('.xu_nav .xu_card').length + ' 个入口');
})();
