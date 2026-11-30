// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash

(function () {
  'use strict';

  var xu_config = window.xu_supabase_config || {};

  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error('[xu_supabase] supabase-js 未能加载，请检查 js/vendor/supabase.js');
    window.xu_supabase_client = null;
    return;
  }

  if (!xu_config.url || !xu_config.anonKey) {
    console.warn('[xu_supabase] 尚未配置 url 与 anonKey，请先填写 js/xu_config.js');
    window.xu_supabase_client = null;
    return;
  }

  window.xu_supabase_client = window.supabase.createClient(xu_config.url, xu_config.anonKey);
  console.log('[xu_supabase] Supabase 客户端初始化成功');
})();
