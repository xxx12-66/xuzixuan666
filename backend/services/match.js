// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

/**
 * 六特征加权匹配算法
 * 权重：类别 0.25 / 交易方式 0.20 / 距离 0.20 / 成色 0.15 / 时间 0.10 / 标签 0.10
 * 类别与交易方式同时为 0 分时，总分乘以 0.3
 */

const xu_weights = {
  category: 0.25,
  exchange: 0.20,
  distance: 0.20,
  condition: 0.15,
  time: 0.10,
  tags: 0.10
};

const xu_conditionOrder = ['全新', '几乎全新', '轻微使用', '明显使用', '有磨损'];
const xu_exchangeTypes = ['赠送', '物物交换', '低价转让', '免费借用'];

/**
 * 将逗号分隔的时间/标签文本转为数组
 * @param {string|string[]} xu_value 文本或数组
 * @returns {string[]}
 */
function xu_toList(xu_value) {
  if (Array.isArray(xu_value)) {
    return xu_value
      .map(function (xu_part) {
        return String(xu_part).trim();
      })
      .filter(function (xu_part) {
        return xu_part.length > 0;
      });
  }
  if (!xu_value) {
    return [];
  }
  return String(xu_value)
    .split(/[,，、;；]/)
    .map(function (xu_part) {
      return xu_part.trim();
    })
    .filter(function (xu_part) {
      return xu_part.length > 0;
    });
}

/**
 * 类别得分：完全一致 1，否则 0
 * @param {number} xu_demandCategory 需求分类 ID
 * @param {number} xu_itemCategory 物品分类 ID
 * @returns {number}
 */
function xu_scoreCategory(xu_demandCategory, xu_itemCategory) {
  if (!xu_demandCategory) {
    return 0;
  }
  return Number(xu_demandCategory) === Number(xu_itemCategory) ? 1 : 0;
}

/**
 * 交易方式得分：完全一致 1，否则 0
 * @param {string} xu_demandExchange 需求交易方式
 * @param {string} xu_itemExchange 物品交易方式
 * @returns {number}
 */
function xu_scoreExchange(xu_demandExchange, xu_itemExchange) {
  if (!xu_demandExchange) {
    return 0;
  }
  return String(xu_demandExchange) === String(xu_itemExchange) ? 1 : 0;
}

/**
 * 距离得分：≤1km 1，≤3km 0.8，≤5km 0.6，≤10km 0.3，>10km 0
 * @param {number} xu_itemDistance 物品距离（公里）
 * @returns {number}
 */
function xu_scoreDistance(xu_itemDistance) {
  const xu_distance = Number(xu_itemDistance);
  if (!Number.isFinite(xu_distance)) {
    return 0;
  }
  if (xu_distance <= 1) {
    return 1;
  }
  if (xu_distance <= 3) {
    return 0.8;
  }
  if (xu_distance <= 5) {
    return 0.6;
  }
  if (xu_distance <= 10) {
    return 0.3;
  }
  return 0;
}

/**
 * 成色得分：完全一致 1，相邻 0.6，相差 ≥2 级为 0
 * @param {string} xu_demandCondition 需求成色
 * @param {string} xu_itemCondition 物品成色
 * @returns {number}
 */
function xu_scoreCondition(xu_demandCondition, xu_itemCondition) {
  const xu_demandIndex = xu_conditionOrder.indexOf(String(xu_demandCondition || ''));
  const xu_itemIndex = xu_conditionOrder.indexOf(String(xu_itemCondition || ''));
  if (xu_demandIndex < 0 || xu_itemIndex < 0) {
    return 0;
  }
  const xu_gap = Math.abs(xu_demandIndex - xu_itemIndex);
  if (xu_gap === 0) {
    return 1;
  }
  if (xu_gap === 1) {
    return 0.6;
  }
  return 0;
}

/**
 * 可用时间得分：完全一致 1，部分重叠 0.5，无重叠 0
 * @param {string|string[]} xu_demandTime 需求时间
 * @param {string|string[]} xu_itemTime 物品时间
 * @returns {number}
 */
function xu_scoreTime(xu_demandTime, xu_itemTime) {
  const xu_demandList = xu_toList(xu_demandTime);
  const xu_itemList = xu_toList(xu_itemTime);
  if (xu_demandList.length === 0 || xu_itemList.length === 0) {
    return 0;
  }
  const xu_same = xu_demandList.length === xu_itemList.length && xu_demandList.every(function (xu_part) {
    return xu_itemList.indexOf(xu_part) >= 0;
  });
  if (xu_same) {
    return 1;
  }
  const xu_overlap = xu_demandList.some(function (xu_part) {
    return xu_itemList.indexOf(xu_part) >= 0;
  });
  return xu_overlap ? 0.5 : 0;
}

/**
 * 标签得分：Jaccard 相似度
 * @param {string|string[]} xu_demandTags 需求标签
 * @param {string|string[]} xu_itemTags 物品标签
 * @returns {number}
 */
function xu_scoreTags(xu_demandTags, xu_itemTags) {
  const xu_demandList = xu_toList(xu_demandTags);
  const xu_itemList = xu_toList(xu_itemTags);
  if (xu_demandList.length === 0 || xu_itemList.length === 0) {
    return 0;
  }
  const xu_union = Array.from(new Set(xu_demandList.concat(xu_itemList)));
  const xu_intersection = xu_demandList.filter(function (xu_tag) {
    return xu_itemList.indexOf(xu_tag) >= 0;
  });
  return xu_intersection.length / xu_union.length;
}

/**
 * 计算单个物品与需求的匹配结果
 * @param {object} xu_item 物品（camelCase）
 * @param {object} xu_demand 需求特征
 * @returns {{score:number, matchedFeatures:string[], mismatchedFeatures:string[], featureScores:object}}
 */
function xu_matchItem(xu_item, xu_demand) {
  const xu_categoryScore = xu_scoreCategory(xu_demand.categoryId, xu_item.categoryId);
  const xu_exchangeScore = xu_scoreExchange(xu_demand.exchangeType, xu_item.exchangeType);
  const xu_distanceScore = xu_scoreDistance(xu_item.distanceKm);
  const xu_conditionScore = xu_scoreCondition(xu_demand.conditionLevel, xu_item.conditionLevel);
  const xu_timeScore = xu_scoreTime(xu_demand.availableTime, xu_item.availableTime);
  const xu_tagsScore = xu_scoreTags(xu_demand.tags || xu_demand.expectedTags, xu_item.tags || xu_item.expectedTags);

  const xu_featureScores = {
    category: xu_categoryScore,
    exchange: xu_exchangeScore,
    distance: xu_distanceScore,
    condition: xu_conditionScore,
    time: xu_timeScore,
    tags: Number(xu_tagsScore.toFixed(4))
  };

  let xu_total = xu_categoryScore * xu_weights.category +
    xu_exchangeScore * xu_weights.exchange +
    xu_distanceScore * xu_weights.distance +
    xu_conditionScore * xu_weights.condition +
    xu_timeScore * xu_weights.time +
    xu_tagsScore * xu_weights.tags;

  if (xu_categoryScore === 0 && xu_exchangeScore === 0) {
    xu_total = xu_total * 0.3;
  }

  const xu_matchedFeatures = [];
  const xu_mismatchedFeatures = [];

  if (xu_categoryScore === 1) {
    xu_matchedFeatures.push('类别一致（' + (xu_item.categoryName || '同分类') + '）');
  } else {
    xu_mismatchedFeatures.push('类别不一致');
  }

  if (xu_exchangeScore === 1) {
    xu_matchedFeatures.push('交易方式一致（' + xu_item.exchangeType + '）');
  } else {
    xu_mismatchedFeatures.push('交易方式不一致');
  }

  if (xu_distanceScore >= 0.8) {
    xu_matchedFeatures.push('距离较近（' + xu_item.distanceKm + ' km）');
  } else if (xu_distanceScore > 0) {
    xu_matchedFeatures.push('距离可接受（' + xu_item.distanceKm + ' km）');
  } else {
    xu_mismatchedFeatures.push('距离偏远（' + xu_item.distanceKm + ' km）');
  }

  if (xu_conditionScore === 1) {
    xu_matchedFeatures.push('成色完全一致');
  } else if (xu_conditionScore === 0.6) {
    xu_matchedFeatures.push('成色相近');
  } else {
    xu_mismatchedFeatures.push('成色差距较大');
  }

  if (xu_timeScore === 1) {
    xu_matchedFeatures.push('可用时间完全匹配');
  } else if (xu_timeScore === 0.5) {
    xu_matchedFeatures.push('可用时间部分重叠');
  } else {
    xu_mismatchedFeatures.push('可用时间不匹配');
  }

  const xu_tagsHit = xu_toList(xu_demand.tags || xu_demand.expectedTags).filter(function (xu_tag) {
    return xu_toList(xu_item.tags || xu_item.expectedTags).indexOf(xu_tag) >= 0;
  });
  if (xu_tagsHit.length > 0) {
    xu_matchedFeatures.push('标签匹配 ' + xu_tagsHit.length + ' 个（' + xu_tagsHit.join('、') + '）');
  } else {
    xu_mismatchedFeatures.push('标签无匹配');
  }

  return {
    score: Number((xu_total * 100).toFixed(2)),
    matchedFeatures: xu_matchedFeatures,
    mismatchedFeatures: xu_mismatchedFeatures,
    featureScores: xu_featureScores
  };
}

/**
 * 对候选物品列表打分并返回 TopN
 * @param {object[]} xu_itemList 物品列表（camelCase）
 * @param {object} xu_demand 需求特征
 * @param {number} xu_limit 返回数量
 * @returns {object[]}
 */
function xu_matchTop(xu_itemList, xu_demand, xu_limit) {
  const xu_top = xu_limit || 5;
  return xu_itemList
    .map(function (xu_item) {
      const xu_result = xu_matchItem(xu_item, xu_demand);
      return {
        item: xu_item,
        score: xu_result.score,
        matchedFeatures: xu_result.matchedFeatures,
        mismatchedFeatures: xu_result.mismatchedFeatures,
        featureScores: xu_result.featureScores
      };
    })
    .sort(function (xu_a, xu_b) {
      return xu_b.score - xu_a.score;
    })
    .slice(0, xu_top);
}

module.exports = {
  xu_weights: xu_weights,
  xu_conditionOrder: xu_conditionOrder,
  xu_exchangeTypes: xu_exchangeTypes,
  xu_toList: xu_toList,
  xu_matchItem: xu_matchItem,
  xu_matchTop: xu_matchTop
};
