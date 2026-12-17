// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  if (!window.xu_admin_requireAdmin || !window.xu_admin_requireAdmin()) {
    return;
  }
  if (!window.xu_admin_initLayout) {
    return;
  }

  window.xu_admin_initLayout({ active: 'dashboard' });

  var xu_statusNode = document.getElementById('xu_admin_status');
  var xu_statsNode = document.getElementById('xu_admin_stats');
  var xu_updateTimeNode = document.getElementById('xu_admin_update_time');
  var xu_categoryNode = document.getElementById('xu_admin_chart_category');
  var xu_barNode = document.getElementById('xu_admin_chart_bar');
  var xu_trendNode = document.getElementById('xu_admin_chart_trend');
  var xu_categoryChart = null;
  var xu_barChart = null;
  var xu_trendChart = null;

  var xu_chartColors = ['#ffe60f', '#1a1a1a', '#f5a400', '#12b76a', '#5b8def', '#b07cff'];

  /**
   * 渲染统计卡片
   * @param {object} xu_data 统计结果
   */
  function xu_renderStats(xu_data) {
    if (!xu_statsNode) {
      return;
    }
    var xu_cards = [
      { label: '物品总数', value: xu_data.itemTotal, icon: 'inventory_2', tone: '' },
      { label: '用户总数', value: xu_data.userTotal, icon: 'group', tone: 'xu_admin-stat--dark' },
      { label: '分类总数', value: xu_data.categoryTotal, icon: 'category', tone: '' },
      { label: '匹配总数', value: xu_data.matchTotal, icon: 'auto_awesome', tone: 'xu_admin-stat--green' }
    ];
    xu_statsNode.innerHTML = xu_cards.map(function (xu_card) {
      return '<article class="xu_admin-stat ' + xu_card.tone + '">' +
        '<span class="xu_admin-stat-icon"><i class="xu_icon">' + xu_card.icon + '</i></span>' +
        '<p class="xu_admin-stat-value">' + window.xu_admin_escape(Number(xu_card.value) || 0) + '</p>' +
        '<p class="xu_admin-stat-label">' + xu_card.label + '</p>' +
        '</article>';
    }).join('');
  }

  /**
   * 渲染分类饼图
   * @param {Array} xu_distribution 分类分布
   */
  function xu_renderCategoryChart(xu_distribution) {
    if (!xu_categoryNode || !window.echarts) {
      return;
    }
    if (!xu_categoryChart) {
      xu_categoryChart = window.echarts.init(xu_categoryNode);
    }
    var xu_data = (xu_distribution || []).map(function (xu_row) {
      return { name: xu_row.name, value: Number(xu_row.value) || 0 };
    });
    xu_categoryChart.setOption({
      color: xu_chartColors,
      tooltip: { trigger: 'item', confine: true, formatter: '{b}：{c} 件（{d}%）' },
      legend: {
        bottom: 0,
        left: 'center',
        itemWidth: 10,
        itemHeight: 10,
        textStyle: { fontSize: 11, color: '#6b6b73' }
      },
      series: [
        {
          name: '分类物品',
          type: 'pie',
          radius: ['38%', '64%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: '#ffffff', borderWidth: 3, borderRadius: 4 },
          label: { show: false },
          labelLine: { show: false },
          emphasis: { scaleSize: 6 },
          data: xu_data
        }
      ]
    });
  }

  /**
   * 渲染各分类物品数量柱状图
   * @param {Array} xu_distribution 分类分布
   */
  function xu_renderBarChart(xu_distribution) {
    if (!xu_barNode || !window.echarts) {
      return;
    }
    if (!xu_barChart) {
      xu_barChart = window.echarts.init(xu_barNode);
    }
    var xu_rows = xu_distribution || [];
    var xu_names = xu_rows.map(function (xu_row) {
      return xu_row.name;
    });
    var xu_values = xu_rows.map(function (xu_row) {
      return Number(xu_row.value) || 0;
    });

    xu_barChart.setOption({
      grid: { top: 32, right: 14, bottom: 56, left: 38 },
      tooltip: {
        trigger: 'axis',
        confine: true,
        axisPointer: { type: 'shadow' },
        formatter: '{b}<br/>物品 {c} 件'
      },
      xAxis: {
        type: 'category',
        data: xu_names,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e6e6ea' } },
        axisLabel: {
          interval: 0,
          rotate: 28,
          fontSize: 11,
          color: '#8a8a92'
        }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { fontSize: 11, color: '#8a8a92' },
        splitLine: { lineStyle: { color: '#f0f0f3' } }
      },
      series: [
        {
          name: '物品数量',
          type: 'bar',
          data: xu_values,
          barMaxWidth: 30,
          itemStyle: {
            borderRadius: [6, 6, 0, 0],
            color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#12b76a' },
              { offset: 1, color: '#5be3a5' }
            ])
          },
          label: {
            show: true,
            position: 'top',
            fontSize: 11,
            fontWeight: 600,
            color: '#1a1a1a'
          },
          emphasis: {
            itemStyle: {
              color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#0e9f5b' },
                { offset: 1, color: '#34d399' }
              ])
            }
          }
        }
      ]
    });
  }

  /**
   * 渲染近 7 天匹配折线图
   * @param {Array} xu_trend 每日匹配数
   */
  function xu_renderTrendChart(xu_trend) {
    if (!xu_trendNode || !window.echarts) {
      return;
    }
    if (!xu_trendChart) {
      xu_trendChart = window.echarts.init(xu_trendNode);
    }
    var xu_rows = xu_trend || [];
    var xu_dates = xu_rows.map(function (xu_row) {
      return String(xu_row.date || '').slice(5);
    });
    var xu_counts = xu_rows.map(function (xu_row) {
      return Number(xu_row.count) || 0;
    });
    xu_trendChart.setOption({
      grid: { top: 22, right: 14, bottom: 28, left: 34 },
      tooltip: { trigger: 'axis', confine: true, formatter: '{b}<br/>匹配 {c} 次' },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: xu_dates,
        axisLine: { lineStyle: { color: '#e6e6ea' } },
        axisTick: { show: false },
        axisLabel: { fontSize: 11, color: '#8a8a92' }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { fontSize: 11, color: '#8a8a92' },
        splitLine: { lineStyle: { color: '#f0f0f3' } }
      },
      series: [
        {
          name: '匹配次数',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 7,
          data: xu_counts,
          lineStyle: { width: 3, color: '#f5c400' },
          itemStyle: { color: '#1a1a1a', borderColor: '#ffe60f', borderWidth: 2 },
          areaStyle: {
            color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(255, 230, 15, 0.55)' },
              { offset: 1, color: 'rgba(255, 230, 15, 0.03)' }
            ])
          }
        }
      ]
    });
  }

  /**
   * 加载统计数据
   */
  function xu_loadStats() {
    window.xu_admin_setStatus(xu_statusNode, 'info', '数据加载中…');
    if (xu_statsNode) {
      xu_statsNode.innerHTML = '';
    }
    if (xu_updateTimeNode) {
      xu_updateTimeNode.textContent = '正在读取统计数据…';
    }

    window.xu_admin_api('/api/admin/stats')
      .then(function (xu_data) {
        console.log('[xu_admin_dashboard] 统计数据：', xu_data);
        xu_renderStats(xu_data || {});
        xu_renderCategoryChart((xu_data && xu_data.categoryDistribution) || []);
        xu_renderBarChart((xu_data && xu_data.categoryDistribution) || []);
        xu_renderTrendChart((xu_data && xu_data.last7DaysMatches) || []);
        window.xu_admin_setStatus(xu_statusNode, 'success', '');
        if (xu_updateTimeNode) {
          xu_updateTimeNode.textContent = '更新于 ' + window.xu_admin_formatTime(new Date());
        }
      })
      .catch(function (xu_error) {
        console.error('[xu_admin_dashboard] 统计加载失败：', xu_error);
        window.xu_admin_setStatus(
          xu_statusNode,
          'error',
          '统计数据加载失败：' + window.xu_admin_escape(xu_error.message) +
          '<br><button class="xu_btn xu_btn--ghost" type="button" id="xu_admin_stats_retry">重新加载</button>'
        );
        if (xu_updateTimeNode) {
          xu_updateTimeNode.textContent = '统计数据读取失败';
        }
        var xu_retryBtn = document.getElementById('xu_admin_stats_retry');
        if (xu_retryBtn) {
          xu_retryBtn.addEventListener('click', xu_loadStats);
        }
      });
  }

  window.addEventListener('resize', window.xu_admin_debounce(function () {
    if (xu_categoryChart) {
      xu_categoryChart.resize();
    }
    if (xu_barChart) {
      xu_barChart.resize();
    }
    if (xu_trendChart) {
      xu_trendChart.resize();
    }
    console.log('[xu_admin_dashboard] 窗口尺寸变化，图表已自适应');
  }, 150));

  if (!window.echarts) {
    console.warn('[xu_admin_dashboard] ECharts 未加载，图表区域将保持空白');
  }

  xu_loadStats();
})();
