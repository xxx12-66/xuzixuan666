-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
-- 校园物品互助平台数据库结构（MySQL 8.0）

DROP DATABASE IF EXISTS xu_campus_help;
CREATE DATABASE xu_campus_help DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE xu_campus_help;

CREATE TABLE xu_user (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  username VARCHAR(50) NOT NULL COMMENT '登录用户名',
  password_hash VARCHAR(100) NOT NULL COMMENT 'bcrypt 密码哈希',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  phone VARCHAR(30) DEFAULT NULL COMMENT '联系方式',
  role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色：user/admin',
  avatar VARCHAR(255) NOT NULL DEFAULT '' COMMENT '头像路径',
  status TINYINT NOT NULL DEFAULT 1 COMMENT '状态：1正常 0禁用',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY xu_user_username_unique (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

CREATE TABLE xu_category (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  icon VARCHAR(255) NOT NULL DEFAULT '' COMMENT '分类图标路径',
  sort_order INT NOT NULL DEFAULT 0 COMMENT '排序值',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY xu_category_name_unique (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='物品分类表';

CREATE TABLE xu_item (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '物品主键',
  title VARCHAR(100) NOT NULL COMMENT '物品标题',
  description TEXT NOT NULL COMMENT '物品描述',
  category_id INT UNSIGNED NOT NULL COMMENT '分类 ID',
  condition_level VARCHAR(20) NOT NULL DEFAULT '轻微使用' COMMENT '成色：全新/几乎全新/轻微使用/明显使用/有磨损',
  exchange_type VARCHAR(20) NOT NULL DEFAULT '赠送' COMMENT '交易方式：赠送/物物交换/低价转让/免费借用',
  expected_tags VARCHAR(255) NOT NULL DEFAULT '' COMMENT '期望标签，逗号分隔',
  location VARCHAR(100) NOT NULL DEFAULT '' COMMENT '位置',
  distance_km DECIMAL(5,1) NOT NULL DEFAULT 1.0 COMMENT '距离（公里）',
  available_time VARCHAR(100) NOT NULL DEFAULT '' COMMENT '可用时间，逗号分隔',
  owner_id INT UNSIGNED NOT NULL COMMENT '发布者 ID',
  status VARCHAR(20) NOT NULL DEFAULT 'available' COMMENT '状态：available/matched/done',
  image_path VARCHAR(255) NOT NULL DEFAULT '/images/item-other.svg' COMMENT '图片路径',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY xu_item_category_index (category_id),
  KEY xu_item_owner_index (owner_id),
  CONSTRAINT xu_item_category_fk FOREIGN KEY (category_id) REFERENCES xu_category (id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT xu_item_owner_fk FOREIGN KEY (owner_id) REFERENCES xu_user (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='物品表';

CREATE TABLE xu_match_record (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '匹配记录主键',
  user_id INT UNSIGNED NOT NULL COMMENT '用户 ID',
  demand_features_json JSON NOT NULL COMMENT '需求特征 JSON',
  result_item_id INT UNSIGNED DEFAULT NULL COMMENT '匹配结果物品 ID',
  match_score DECIMAL(5,2) NOT NULL DEFAULT 0.00 COMMENT '匹配得分（0-100）',
  llm_explanation TEXT COMMENT 'LLM 解读内容',
  status VARCHAR(20) NOT NULL DEFAULT 'success' COMMENT '状态：success/failed',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY xu_match_user_index (user_id),
  KEY xu_match_item_index (result_item_id),
  CONSTRAINT xu_match_user_fk FOREIGN KEY (user_id) REFERENCES xu_user (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT xu_match_item_fk FOREIGN KEY (result_item_id) REFERENCES xu_item (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='匹配记录表';

CREATE TABLE xu_favorite (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  user_id INT UNSIGNED NOT NULL COMMENT '用户 ID',
  item_id INT UNSIGNED NOT NULL COMMENT '物品 ID',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (id),
  UNIQUE KEY xu_favorite_user_item_unique (user_id, item_id),
  KEY xu_favorite_item_index (item_id),
  CONSTRAINT xu_favorite_user_fk FOREIGN KEY (user_id) REFERENCES xu_user (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT xu_favorite_item_fk FOREIGN KEY (item_id) REFERENCES xu_item (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏表';
