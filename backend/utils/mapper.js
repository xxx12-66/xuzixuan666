// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash

'use strict';

/**
 * 数据映射工具：数据库行 -> 前端 camelCase 结构
 */

/**
 * 将逗号分隔的标签字符串转为数组
 * @param {string} xu_text 标签字符串
 * @returns {string[]}
 */
function xu_splitTags(xu_text) {
  if (!xu_text) {
    return [];
  }
  return String(xu_text)
    .split(/[,，、;；]/)
    .map(function (xu_tag) {
      return xu_tag.trim();
    })
    .filter(function (xu_tag) {
      return xu_tag.length > 0;
    });
}

/**
 * 物品行映射为 camelCase
 * @param {object} xu_row 数据库行
 * @returns {object}
 */
function xu_mapItem(xu_row) {
  if (!xu_row) {
    return null;
  }
  const xu_expectedTags = xu_row.expected_tags || '';
  const xu_item = {
    id: xu_row.id,
    title: xu_row.title,
    description: xu_row.description,
    categoryId: xu_row.category_id,
    categoryName: xu_row.category_name || '',
    conditionLevel: xu_row.condition_level,
    exchangeType: xu_row.exchange_type,
    expectedTags: xu_expectedTags,
    tags: xu_splitTags(xu_expectedTags),
    location: xu_row.location,
    distanceKm: Number(xu_row.distance_km),
    availableTime: xu_row.available_time,
    ownerId: xu_row.owner_id,
    ownerNickname: xu_row.owner_nickname || '',
    ownerPhone: xu_row.owner_phone || '',
    status: xu_row.status,
    imagePath: xu_row.image_path,
    favoriteCount: xu_row.favorite_count !== undefined ? Number(xu_row.favorite_count) || 0 : 0,
    viewCount: xu_row.view_count !== undefined ? Number(xu_row.view_count) || 0 : 0,
    commentCount: xu_row.comment_count !== undefined ? Number(xu_row.comment_count) || 0 : 0,
    createdAt: xu_row.created_at
  };
  if (xu_row.favorited !== undefined && xu_row.favorited !== null) {
    xu_item.favorited = Number(xu_row.favorited) > 0;
  }
  if (xu_row.owner_avatar !== undefined) {
    xu_item.ownerAvatar = xu_row.owner_avatar || '';
  }
  return xu_item;
}

/**
 * 匹配记录行映射为 camelCase
 * @param {object} xu_row 数据库行
 * @returns {object}
 */
function xu_mapMatchRecord(xu_row) {
  if (!xu_row) {
    return null;
  }
  let xu_demand = xu_row.demand_features_json;
  if (typeof xu_demand === 'string') {
    try {
      xu_demand = JSON.parse(xu_demand);
    } catch (xu_error) {
      xu_demand = null;
    }
  }
  return {
    id: xu_row.id,
    userId: xu_row.user_id,
    userNickname: xu_row.user_nickname || '',
    demandFeatures: xu_demand,
    resultItemId: xu_row.result_item_id,
    resultItemTitle: xu_row.result_item_title || '',
    resultItemImagePath: xu_row.result_item_image_path || '',
    matchScore: Number(xu_row.match_score),
    llmExplanation: xu_row.llm_explanation || '',
    status: xu_row.status,
    createdAt: xu_row.created_at
  };
}

module.exports = {
  xu_splitTags: xu_splitTags,
  xu_mapItem: xu_mapItem,
  xu_mapMatchRecord: xu_mapMatchRecord
};
