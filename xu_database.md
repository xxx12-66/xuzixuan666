<!-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash -->

# 数据库记录

本文件按执行顺序追加记录建表、改表、插入数据的 SQL 语句（含测试数据的 INSERT），禁止覆盖已有内容。

## 记录

暂无数据库操作记录。

## 2026-12-07 15:40:22 | 初始化校园互助平台数据库

执行说明：重建数据库 `xu_campus_help`，创建 5 张表并写入种子数据（用户 20、分类 6、物品 40、匹配记录 20、收藏 20），密码使用 bcrypt 加密（普通用户 123456，管理员 admin123）。

各表行数：xu_user=20，xu_category=6，xu_item=40，xu_match_record=20，xu_favorite=20。

完整 SQL（按执行顺序：建库建表 -> 用户 -> 分类 -> 物品 -> 匹配记录 -> 收藏）：

```sql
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

INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('admin', '$2b$10$EPU05w0tR44Ksl9Frzy9NeMOX6YDpg.MWoscakxa7LPl9DRu7mQSS', '平台管理员', 'admin@campus.edu.cn', '13800000001', 'admin', '', 1, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('linxiaoyu', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '林小雨', 'linxiaoyu@campus.edu.cn', '13800000002', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 29 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('zhanghaoran', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '张浩然', 'zhanghaoran@campus.edu.cn', '13800000003', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 28 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('chenjing', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '陈静', 'chenjing@campus.edu.cn', '13800000004', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 27 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('wangzixuan', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '王子轩', 'wangzixuan@campus.edu.cn', '13800000005', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 26 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('liushiyu', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '刘诗雨', 'liushiyu@campus.edu.cn', '13800000006', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 25 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('zhaoyifan', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '赵一帆', 'zhaoyifan@campus.edu.cn', '13800000007', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 24 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('sunyue', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '孙悦', 'sunyue@campus.edu.cn', '13800000008', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 23 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('zhouming', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '周明', 'zhouming@campus.edu.cn', '13800000009', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 22 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('wuxinyi', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '吴欣怡', 'wuxinyi@campus.edu.cn', '13800000010', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 21 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('zhengkai', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '郑凯', 'zhengkai@campus.edu.cn', '13800000011', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 20 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('hejiani', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '何嘉妮', 'hejiani@campus.edu.cn', '13800000012', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 19 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('xuliang', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '徐亮', 'xuliang@campus.edu.cn', '13800000013', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 18 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('mayuan', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '马媛', 'mayuan@campus.edu.cn', '13800000014', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 17 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('guoyang', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '郭洋', 'guoyang@campus.edu.cn', '13800000015', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 16 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('luoting', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '罗婷', 'luoting@campus.edu.cn', '13800000016', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 15 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('hanxue', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '韩雪', 'hanxue@campus.edu.cn', '13800000017', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 14 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('tangwei', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '唐维', 'tangwei@campus.edu.cn', '13800000018', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 13 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('fenglin', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '冯琳', 'fenglin@campus.edu.cn', '13800000019', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 12 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('dengchao', '$2b$10$Tjyek0Blm5zaQA8J2Sv8buwPkIplpck1GPWWIPylFRBN9wA0nFQcK', '邓超', 'dengchao@campus.edu.cn', '13800000020', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 11 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('数码', '/images/item-digital.svg', 1, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('书籍', '/images/item-book.svg', 2, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('衣物', '/images/item-clothes.svg', 3, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('生活用品', '/images/item-life.svg', 4, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('运动户外', '/images/item-sport.svg', 5, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('其他', '/images/item-other.svg', 6, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('九成新机械键盘 87 键青轴', '使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。', 1, '几乎全新', '低价转让', '键盘,外设,电脑', '东区 3 号宿舍楼', 0.4, '工作日晚间,周末白天', 2, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 6 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('罗技无线鼠标 M185', '办公学习都很稳，无线接收器齐全，电池仓正常，因换了新鼠标闲置。', 1, '轻微使用', '低价转让', '鼠标,无线,办公', '图书馆大厅', 0.8, '工作日白天,周末白天', 3, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 10 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('小米蓝牙音箱', '音质清晰，续航约 8 小时，可带到操场或宿舍使用，希望换一本专业书。', 1, '几乎全新', '物物交换', '音箱,蓝牙,音乐', '西区 2 号宿舍楼', 1.2, '周末晚间', 4, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 15 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('学长闲置平板电脑', '支持网课与电子笔记，屏幕有轻微使用痕迹，可短期借用给需要备考的同学。', 1, '明显使用', '免费借用', '平板,学习,网课', '北区 4 号楼', 2.3, '工作日晚间,周末白天', 5, 'matched', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 22 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('Type-C 快充充电器 65W', '全新未拆封，支持笔记本与手机快充，多余一个，直接赠送。', 1, '全新', '赠送', '充电器,快充,数码', '体育馆门口', 0.6, '工作日白天,工作日晚间,周末白天,周末晚间', 6, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 28 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('罗技 C270 摄像头', '线上答辩和网课都能用，画质清晰，自带麦克风，现低价转让。', 1, '轻微使用', '低价转让', '摄像头,网课,直播', '东区食堂', 0.9, '工作日白天', 7, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 34 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('Kindle 电子书阅读器', '墨水屏护眼，电池耐用，已恢复出厂设置，想换一台蓝牙耳机。', 1, '几乎全新', '物物交换', 'Kindle,阅读,电子书', '图书馆三楼', 1, '周末白天,周末晚间', 8, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 41 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('24 寸宿舍显示器', '1080P 分辨率，接口齐全，适合外接笔记本学习，毕业前低价出。', 1, '轻微使用', '低价转让', '显示器,宿舍,电脑', '南区 5 号楼', 3.5, '周末白天', 9, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 48 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('高等数学辅导讲义（同济第七版）', '上学期用过的辅导书，笔记整洁，重点章节有标注，适合大一同学。', 2, '轻微使用', '赠送', '教材,考研,数学', '东区教学楼 A 座', 0.5, '工作日白天,周末白天', 10, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 54 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('考研英语真题解析 2024', '真题完整无缺页，解析详细，附赠作文模板，希望传递给备考的同学。', 2, '几乎全新', '低价转让', '考研,英语,真题', '图书馆自习区', 0.7, '工作日晚间', 11, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 61 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('《数据结构》教材与习题集', '计算机专业核心课教材，带课后习题答案，书脊有磨损但不影响阅读。', 2, '明显使用', '赠送', '教材,计算机,数据结构', '信息楼一楼', 1.1, '工作日白天,工作日晚间', 12, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 69 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('三体全集（三册）', '科幻经典，三册齐全，保存良好，想换其他科幻或推理小说。', 2, '几乎全新', '物物交换', '小说,科幻,三体', '西区 6 号宿舍楼', 1.8, '周末晚间', 13, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 76 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('大学物理实验报告模板', '整理好的实验报告排版模板，含常见数据处理方法，可直接参考。', 2, '全新', '赠送', '物理,实验,模板', '实验楼 B 区', 0.6, '工作日白天', 14, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 84 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('英语四六级词汇书', '按高频顺序编排，附赠听力练习二维码，书页干净。', 2, '轻微使用', '赠送', '英语,四六级,词汇', '南区教学楼', 1.4, '工作日晚间,周末白天', 15, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 92 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('《人类简史》精装版', '精装收藏版，无划线，适合喜欢人文历史的同学，低价转让。', 2, '几乎全新', '低价转让', '历史,人文,精装', '图书馆二楼', 0.9, '周末白天', 16, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 101 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('线性代数笔记与真题', '手写笔记条理清晰，配套历年真题与答案，希望换高数资料。', 2, '轻微使用', '物物交换', '数学,线代,笔记', '北区教学楼', 2, '工作日晚间', 17, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 110 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('冬季加厚羽绒服 L 码', '保暖效果好，洗过两次，无破损，适合身高 175 左右的同学。', 3, '几乎全新', '赠送', '羽绒服,冬装,保暖', '东区 3 号宿舍楼', 0.3, '工作日晚间,周末白天', 18, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 118 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('学院风西装外套 M 码', '面试和答辩都能穿，版型合身，已干洗，低价转让给需要的同学。', 3, '轻微使用', '低价转让', '西装,面试,正装', '西区 1 号宿舍楼', 1.5, '周末白天', 19, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 126 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('运动卫衣 灰色 XL', '薄款运动卫衣，透气舒适，适合跑步和日常穿着，想换一件外套。', 3, '轻微使用', '物物交换', '卫衣,运动,休闲', '体育馆更衣室', 0.8, '工作日白天,周末白天', 20, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 135 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('帆布鞋 42 码', '穿着次数不多，鞋底有正常磨损，清洗干净后赠送。', 3, '明显使用', '赠送', '帆布鞋,休闲,鞋子', '南区 2 号宿舍楼', 2.6, '周末晚间', 2, 'done', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 143 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('毕业季学士服一套', '去年毕业拍照使用，含学士帽与披肩，可免费借给今年毕业的同学。', 3, '几乎全新', '免费借用', '学士服,毕业,拍照', '大礼堂门口', 1, '周末白天,周末晚间', 3, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 152 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('针织围巾（米白色）', '全新未拆吊牌，米白色百搭，冬天骑车很实用。', 3, '全新', '赠送', '围巾,针织,冬季', '北区 7 号宿舍楼', 3.2, '工作日晚间', 4, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 160 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('宿舍小电煮锅', '可煮面、煮粥，功率合规，清洗干净，欢迎同楼同学借用。', 4, '轻微使用', '免费借用', '电煮锅,宿舍,做饭', '东区 3 号楼 305', 0.2, '工作日晚间,周末白天', 5, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 168 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('折叠晾衣架', '可折叠收纳，承重好，宿舍阳台适用，搬家前送出。', 4, '几乎全新', '赠送', '晾衣架,折叠,宿舍', '东区 3 号宿舍楼', 0.4, '工作日白天,周末白天', 6, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 175 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('护眼 LED 台灯', '三档亮度，可充电使用，适合晚自习和宿舍阅读。', 4, '几乎全新', '低价转让', '台灯,护眼,学习', '图书馆一楼', 0.9, '工作日晚间', 7, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 183 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('收纳箱三件套', '全新收纳箱，大小三种规格，可叠放，适合宿舍整理行李。', 4, '全新', '低价转让', '收纳箱,整理,宿舍', '西区 4 号宿舍楼', 1.6, '周末白天', 8, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 190 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('雨伞收纳架', '放在宿舍门口很实用，可同时放四把伞，免费借用或直接拿走。', 4, '轻微使用', '免费借用', '雨伞,收纳,雨天', '东区教学楼', 2.1, '工作日白天', 9, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 198 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('电热水壶 1.5L', '烧水快，自动断电，外壳有轻微划痕，功能完全正常。', 4, '明显使用', '低价转让', '水壶,烧水,宿舍', '南区 3 号宿舍楼', 4.2, '工作日晚间,周末晚间', 10, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 205 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('羽毛球拍一对', '碳素球拍一对，含拍套，适合周末约球，可免费借用。', 5, '轻微使用', '免费借用', '羽毛球,球拍,运动', '体育馆羽毛球场', 0.7, '周末白天,周末晚间', 11, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 212 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('篮球（斯伯丁 7 号）', '室外场使用过，弹性良好，表皮有磨损，送给爱打球的同学。', 5, '明显使用', '赠送', '篮球,运动,球类', '东区篮球场', 0.5, '工作日白天,周末白天', 12, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 220 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('瑜伽垫加厚款', '加厚防滑，附收纳背带，想换一根跳绳或拉力带。', 5, '几乎全新', '物物交换', '瑜伽,健身,垫子', '东区活动室', 1.3, '工作日晚间', 13, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 228 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('小型家用跑步机', '可折叠收纳，最高时速 10km，适合宿舍楼公共区域使用，毕业低价出。', 5, '轻微使用', '低价转让', '跑步机,健身,有氧', '北区 8 号宿舍楼', 5.6, '周末白天', 14, 'matched', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 236 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('登山背包 40L', '户外徒步用背包，背负系统舒适，防雨罩齐全，想换露营装备。', 5, '几乎全新', '物物交换', '登山,背包,户外', '西区 5 号宿舍楼', 8.5, '周末白天,周末晚间', 15, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 244 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('跳绳与拉力带套装', '全新健身小套装，适合宿舍锻炼，直接赠送。', 5, '全新', '赠送', '跳绳,拉力带,健身', '西区操场', 0.6, '工作日白天,工作日晚间', 16, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 252 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('考研专业课资料一箱', '专业课笔记、真题与参考书共十余本，打包赠送，希望认真备考的同学领取。', 6, '轻微使用', '赠送', '考研,资料,专业课', '图书馆四楼', 1.7, '工作日晚间,周末白天', 17, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 260 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('手绘帆布袋', '自己手绘的帆布袋，图案独一无二，想换一本手帐或文具。', 6, '全新', '物物交换', '帆布袋,手绘,环保', '西门咖啡馆', 2.8, '周末白天', 18, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 268 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('小型绿植（多肉）', '养了半年的多肉，状态健康，附小花盆，送给喜欢绿植的同学。', 6, '几乎全新', '赠送', '绿植,多肉,装饰', '东区 2 号宿舍楼', 0.4, '工作日白天', 19, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 276 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('民谣吉他 41 寸', '入门练习琴，音准正常，琴弦较新，因毕业低价转让。', 6, '明显使用', '低价转让', '吉他,乐器,民谣', '艺术楼排练室', 11.5, '周末白天', 20, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 284 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('考试专用文具套装', '中性笔、2B 铅笔、橡皮、尺子齐全，全新未使用，赠送。', 6, '全新', '赠送', '文具,考试,中性笔', '东区教学楼 B 座', 0.8, '工作日白天', 2, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 292 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('闲置通勤自行车', '骑行两年，刹车与车灯正常，车胎新换，适合校内代步，低价转让。', 6, '有磨损', '低价转让', '自行车,通勤,代步', '宿舍区车棚', 0.3, '工作日白天,工作日晚间,周末白天,周末晚间', 3, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 300 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (2, '{"categoryId":1,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":3,"availableTime":"工作日晚间","tags":["键盘","电脑"]}', 1, 92.5, '机械键盘与需求高度契合：同属数码分类、同为低价转让，距离仅 0.4 公里。成色为几乎全新，与期望一致。建议先在宿舍楼下当面验货，确认轴体手感后再完成交易。', 'success', DATE_SUB(NOW(), INTERVAL 2 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (3, '{"categoryId":2,"exchangeType":"赠送","conditionLevel":"轻微使用","distanceKm":2,"availableTime":"工作日白天","tags":["教材","数学"]}', 9, 88, '高数辅导讲义完全符合教材需求，位于东区教学楼，步行可达。笔记整洁，适合基础复习。建议约在午休时间于教学楼一层交接，避免影响上课。', 'success', DATE_SUB(NOW(), INTERVAL 5 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (4, '{"categoryId":1,"exchangeType":"物物交换","conditionLevel":"几乎全新","distanceKm":2,"availableTime":"周末晚间","tags":["音箱","蓝牙"]}', 3, 96, '蓝牙音箱在分类、交易方式、成色与时间上均匹配，且标签完全命中。双方都希望周末晚间交换，建议在宿舍楼下人流较多处当面试音并确认换物内容。', 'success', DATE_SUB(NOW(), INTERVAL 9 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (5, '{"categoryId":1,"exchangeType":"免费借用","conditionLevel":"明显使用","distanceKm":4,"availableTime":"周末白天","tags":["平板","网课"]}', 4, 90, '平板电脑距离 2.3 公里，可免费借用，适合短期网课与电子笔记。成色为明显使用，建议借用前确认屏幕与电池状况，并约定归还时间。', 'success', DATE_SUB(NOW(), INTERVAL 14 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (6, '{"categoryId":1,"exchangeType":"赠送","conditionLevel":"全新","distanceKm":1,"availableTime":"工作日白天","tags":["充电器","快充"]}', 5, 97.5, '65W 充电器全新未拆封且为赠送，距离不到 1 公里，标签完全命中。建议在体育馆门口当面确认接口规格后再带走，避免与设备不兼容。', 'success', DATE_SUB(NOW(), INTERVAL 20 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (7, '{"categoryId":1,"exchangeType":"低价转让","conditionLevel":"轻微使用","distanceKm":2,"availableTime":"工作日白天","tags":["摄像头","网课"]}', 6, 95, '摄像头各项特征与需求基本一致，价格适合学生预算。建议当面测试画质与麦克风，确认驱动可用后再付款。', 'success', DATE_SUB(NOW(), INTERVAL 26 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (8, '{"categoryId":1,"exchangeType":"物物交换","conditionLevel":"几乎全新","distanceKm":2,"availableTime":"周末白天","tags":["Kindle","阅读"]}', 7, 93, 'Kindle 成色几乎全新，交易方式与时间均匹配，适合喜欢阅读的同学。建议交换时互相确认设备已退出账号并恢复出厂设置。', 'success', DATE_SUB(NOW(), INTERVAL 31 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (9, '{"categoryId":1,"exchangeType":"低价转让","conditionLevel":"轻微使用","distanceKm":5,"availableTime":"周末白天","tags":["显示器","电脑"]}', 8, 86.5, '显示器距离 3.5 公里，在可接受范围内，价格友好。建议携带笔记本现场测试接口与坏点，搬运时注意保护屏幕。', 'success', DATE_SUB(NOW(), INTERVAL 38 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (10, '{"categoryId":4,"exchangeType":"免费借用","conditionLevel":"轻微使用","distanceKm":1,"availableTime":"工作日晚间","tags":["电煮锅","宿舍"]}', 23, 98, '电煮锅就在同楼，距离 0.2 公里，可免费借用，时间完全匹配。建议借用前阅读宿舍用电规定，使用后及时清洁归还。', 'success', DATE_SUB(NOW(), INTERVAL 44 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (11, '{"categoryId":2,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":1,"availableTime":"工作日晚间","tags":["考研","英语"]}', 10, 94, '考研英语真题解析几乎全新，且为低价转让，与需求高度一致。建议约在图书馆自习区交接，顺便确认是否为最新年份版本。', 'success', DATE_SUB(NOW(), INTERVAL 50 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (12, '{"categoryId":2,"exchangeType":"赠送","conditionLevel":"明显使用","distanceKm":2,"availableTime":"工作日白天","tags":["教材","计算机"]}', 11, 91, '数据结构教材为赠送，适合预算有限的同学，成色虽有磨损但内容完整。建议取书时翻看缺页情况，并确认习题答案是否齐全。', 'success', DATE_SUB(NOW(), INTERVAL 57 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (13, '{"categoryId":2,"exchangeType":"物物交换","conditionLevel":"几乎全新","distanceKm":3,"availableTime":"周末晚间","tags":["小说","科幻"]}', 12, 89.5, '三体全集几乎全新，可物物交换，周末晚间时间匹配。建议提前沟通想交换的书目，避免双方期待不一致。', 'success', DATE_SUB(NOW(), INTERVAL 63 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (14, '{"categoryId":2,"exchangeType":"赠送","conditionLevel":"全新","distanceKm":1,"availableTime":"工作日白天","tags":["物理","实验"]}', 13, 96.5, '物理实验报告模板全新且免费赠送，距离仅 0.6 公里，非常适合课程使用。建议在教学楼当面领取，注意核对模板版本与课程要求。', 'success', DATE_SUB(NOW(), INTERVAL 70 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (15, '{"categoryId":2,"exchangeType":"赠送","conditionLevel":"轻微使用","distanceKm":3,"availableTime":"周末白天","tags":["英语","四六级"]}', 14, 87, '四六级词汇书为赠送，与英语备考需求一致，距离 1.4 公里，部分时间重叠。建议在周末白天于南区教学楼见面，确认书页完整。', 'success', DATE_SUB(NOW(), INTERVAL 77 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (16, '{"categoryId":2,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":2,"availableTime":"周末白天","tags":["历史","人文"]}', 15, 93.5, '人类简史精装版几乎全新，价格合适，周末白天可取。建议现场检查书脊与内页，避免运输磕碰。', 'success', DATE_SUB(NOW(), INTERVAL 85 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (17, '{"categoryId":2,"exchangeType":"物物交换","conditionLevel":"轻微使用","distanceKm":3,"availableTime":"工作日晚间","tags":["数学","笔记"]}', 16, 90.5, '线代笔记与真题可物物交换，工作日晚间方便见面。建议提前约定交换资料清单，并各自拍照留底。', 'success', DATE_SUB(NOW(), INTERVAL 91 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (18, '{"categoryId":3,"exchangeType":"赠送","conditionLevel":"几乎全新","distanceKm":1,"availableTime":"周末白天","tags":["羽绒服","冬装"]}', 17, 94.5, '羽绒服几乎全新且免费赠送，距离仅 0.3 公里，适合冬季保暖。建议试穿确认尺码后再收取，保持衣物整洁。', 'success', DATE_SUB(NOW(), INTERVAL 100 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (19, '{"categoryId":5,"exchangeType":"免费借用","conditionLevel":"轻微使用","distanceKm":1,"availableTime":"周末白天","tags":["羽毛球","运动"]}', 29, 92, '羽毛球拍可免费借用，周末白天时间匹配，距离 0.7 公里。建议借用时检查拍线张力与拍套完整性，并约定归还日期。', 'success', DATE_SUB(NOW(), INTERVAL 110 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (20, '{"categoryId":5,"exchangeType":"赠送","conditionLevel":"明显使用","distanceKm":1,"availableTime":"周末白天","tags":["篮球","球类"]}', 30, 88.5, '篮球为赠送且适合室外使用，距离篮球场很近。成色有明显使用痕迹但弹性正常，建议当面拍几下确认手感。', 'success', DATE_SUB(NOW(), INTERVAL 120 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (2, '{"categoryId":4,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":2,"availableTime":"工作日晚间","tags":["台灯","学习"]}', 25, 95.5, '护眼台灯几乎全新，距离不足 1 公里，适合晚自习使用。建议当面测试三档亮度与充电功能，确认无频闪后再交易。', 'success', DATE_SUB(NOW(), INTERVAL 132 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (2, 3, DATE_SUB(NOW(), INTERVAL 4 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (2, 7, DATE_SUB(NOW(), INTERVAL 8 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (3, 1, DATE_SUB(NOW(), INTERVAL 12 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (3, 9, DATE_SUB(NOW(), INTERVAL 18 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (4, 13, DATE_SUB(NOW(), INTERVAL 24 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (4, 25, DATE_SUB(NOW(), INTERVAL 30 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (5, 2, DATE_SUB(NOW(), INTERVAL 36 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (5, 29, DATE_SUB(NOW(), INTERVAL 42 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (6, 5, DATE_SUB(NOW(), INTERVAL 48 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (6, 17, DATE_SUB(NOW(), INTERVAL 54 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (7, 6, DATE_SUB(NOW(), INTERVAL 60 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (7, 23, DATE_SUB(NOW(), INTERVAL 66 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (8, 12, DATE_SUB(NOW(), INTERVAL 72 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (8, 31, DATE_SUB(NOW(), INTERVAL 78 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (9, 8, DATE_SUB(NOW(), INTERVAL 84 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (9, 35, DATE_SUB(NOW(), INTERVAL 90 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (10, 10, DATE_SUB(NOW(), INTERVAL 96 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (11, 11, DATE_SUB(NOW(), INTERVAL 102 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (12, 14, DATE_SUB(NOW(), INTERVAL 108 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (13, 15, DATE_SUB(NOW(), INTERVAL 114 HOUR));
```

## 2026-12-07 15:44:58 | 初始化校园互助平台数据库

执行说明：重建数据库 `xu_campus_help`，创建 5 张表并写入种子数据（用户 20、分类 6、物品 40、匹配记录 20、收藏 20），密码使用 bcrypt 加密（普通用户 123456，管理员 admin123）。

各表行数：xu_user=20，xu_category=6，xu_item=40，xu_match_record=20，xu_favorite=20。

完整 SQL（按执行顺序：建库建表 -> 用户 -> 分类 -> 物品 -> 匹配记录 -> 收藏）：

```sql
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

INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('admin', '$2b$10$FrZsB38OwkuLXgicWM1/R.wDkILhV3vhb7fAwqf1dpeARkin2Lisu', '平台管理员', 'admin@campus.edu.cn', '13800000001', 'admin', '', 1, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('linxiaoyu', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '林小雨', 'linxiaoyu@campus.edu.cn', '13800000002', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 29 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('zhanghaoran', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '张浩然', 'zhanghaoran@campus.edu.cn', '13800000003', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 28 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('chenjing', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '陈静', 'chenjing@campus.edu.cn', '13800000004', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 27 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('wangzixuan', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '王子轩', 'wangzixuan@campus.edu.cn', '13800000005', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 26 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('liushiyu', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '刘诗雨', 'liushiyu@campus.edu.cn', '13800000006', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 25 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('zhaoyifan', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '赵一帆', 'zhaoyifan@campus.edu.cn', '13800000007', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 24 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('sunyue', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '孙悦', 'sunyue@campus.edu.cn', '13800000008', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 23 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('zhouming', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '周明', 'zhouming@campus.edu.cn', '13800000009', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 22 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('wuxinyi', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '吴欣怡', 'wuxinyi@campus.edu.cn', '13800000010', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 21 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('zhengkai', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '郑凯', 'zhengkai@campus.edu.cn', '13800000011', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 20 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('hejiani', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '何嘉妮', 'hejiani@campus.edu.cn', '13800000012', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 19 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('xuliang', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '徐亮', 'xuliang@campus.edu.cn', '13800000013', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 18 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('mayuan', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '马媛', 'mayuan@campus.edu.cn', '13800000014', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 17 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('guoyang', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '郭洋', 'guoyang@campus.edu.cn', '13800000015', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 16 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('luoting', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '罗婷', 'luoting@campus.edu.cn', '13800000016', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 15 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('hanxue', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '韩雪', 'hanxue@campus.edu.cn', '13800000017', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 14 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('tangwei', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '唐维', 'tangwei@campus.edu.cn', '13800000018', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 13 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('fenglin', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '冯琳', 'fenglin@campus.edu.cn', '13800000019', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 12 DAY));
INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES ('dengchao', '$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS', '邓超', 'dengchao@campus.edu.cn', '13800000020', 'user', '', 1, DATE_SUB(NOW(), INTERVAL 11 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('数码', '/images/item-digital.svg', 1, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('书籍', '/images/item-book.svg', 2, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('衣物', '/images/item-clothes.svg', 3, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('生活用品', '/images/item-life.svg', 4, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('运动户外', '/images/item-sport.svg', 5, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES ('其他', '/images/item-other.svg', 6, DATE_SUB(NOW(), INTERVAL 30 DAY));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('九成新机械键盘 87 键青轴', '使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。', 1, '几乎全新', '低价转让', '键盘,外设,电脑', '东区 3 号宿舍楼', 0.4, '工作日晚间,周末白天', 2, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 6 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('罗技无线鼠标 M185', '办公学习都很稳，无线接收器齐全，电池仓正常，因换了新鼠标闲置。', 1, '轻微使用', '低价转让', '鼠标,无线,办公', '图书馆大厅', 0.8, '工作日白天,周末白天', 3, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 10 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('小米蓝牙音箱', '音质清晰，续航约 8 小时，可带到操场或宿舍使用，希望换一本专业书。', 1, '几乎全新', '物物交换', '音箱,蓝牙,音乐', '西区 2 号宿舍楼', 1.2, '周末晚间', 4, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 15 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('学长闲置平板电脑', '支持网课与电子笔记，屏幕有轻微使用痕迹，可短期借用给需要备考的同学。', 1, '明显使用', '免费借用', '平板,学习,网课', '北区 4 号楼', 2.3, '工作日晚间,周末白天', 5, 'matched', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 22 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('Type-C 快充充电器 65W', '全新未拆封，支持笔记本与手机快充，多余一个，直接赠送。', 1, '全新', '赠送', '充电器,快充,数码', '体育馆门口', 0.6, '工作日白天,工作日晚间,周末白天,周末晚间', 6, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 28 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('罗技 C270 摄像头', '线上答辩和网课都能用，画质清晰，自带麦克风，现低价转让。', 1, '轻微使用', '低价转让', '摄像头,网课,直播', '东区食堂', 0.9, '工作日白天', 7, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 34 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('Kindle 电子书阅读器', '墨水屏护眼，电池耐用，已恢复出厂设置，想换一台蓝牙耳机。', 1, '几乎全新', '物物交换', 'Kindle,阅读,电子书', '图书馆三楼', 1, '周末白天,周末晚间', 8, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 41 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('24 寸宿舍显示器', '1080P 分辨率，接口齐全，适合外接笔记本学习，毕业前低价出。', 1, '轻微使用', '低价转让', '显示器,宿舍,电脑', '南区 5 号楼', 3.5, '周末白天', 9, 'available', '/images/item-digital.svg', DATE_SUB(NOW(), INTERVAL 48 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('高等数学辅导讲义（同济第七版）', '上学期用过的辅导书，笔记整洁，重点章节有标注，适合大一同学。', 2, '轻微使用', '赠送', '教材,考研,数学', '东区教学楼 A 座', 0.5, '工作日白天,周末白天', 10, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 54 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('考研英语真题解析 2024', '真题完整无缺页，解析详细，附赠作文模板，希望传递给备考的同学。', 2, '几乎全新', '低价转让', '考研,英语,真题', '图书馆自习区', 0.7, '工作日晚间', 11, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 61 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('《数据结构》教材与习题集', '计算机专业核心课教材，带课后习题答案，书脊有磨损但不影响阅读。', 2, '明显使用', '赠送', '教材,计算机,数据结构', '信息楼一楼', 1.1, '工作日白天,工作日晚间', 12, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 69 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('三体全集（三册）', '科幻经典，三册齐全，保存良好，想换其他科幻或推理小说。', 2, '几乎全新', '物物交换', '小说,科幻,三体', '西区 6 号宿舍楼', 1.8, '周末晚间', 13, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 76 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('大学物理实验报告模板', '整理好的实验报告排版模板，含常见数据处理方法，可直接参考。', 2, '全新', '赠送', '物理,实验,模板', '实验楼 B 区', 0.6, '工作日白天', 14, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 84 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('英语四六级词汇书', '按高频顺序编排，附赠听力练习二维码，书页干净。', 2, '轻微使用', '赠送', '英语,四六级,词汇', '南区教学楼', 1.4, '工作日晚间,周末白天', 15, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 92 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('《人类简史》精装版', '精装收藏版，无划线，适合喜欢人文历史的同学，低价转让。', 2, '几乎全新', '低价转让', '历史,人文,精装', '图书馆二楼', 0.9, '周末白天', 16, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 101 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('线性代数笔记与真题', '手写笔记条理清晰，配套历年真题与答案，希望换高数资料。', 2, '轻微使用', '物物交换', '数学,线代,笔记', '北区教学楼', 2, '工作日晚间', 17, 'available', '/images/item-book.svg', DATE_SUB(NOW(), INTERVAL 110 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('冬季加厚羽绒服 L 码', '保暖效果好，洗过两次，无破损，适合身高 175 左右的同学。', 3, '几乎全新', '赠送', '羽绒服,冬装,保暖', '东区 3 号宿舍楼', 0.3, '工作日晚间,周末白天', 18, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 118 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('学院风西装外套 M 码', '面试和答辩都能穿，版型合身，已干洗，低价转让给需要的同学。', 3, '轻微使用', '低价转让', '西装,面试,正装', '西区 1 号宿舍楼', 1.5, '周末白天', 19, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 126 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('运动卫衣 灰色 XL', '薄款运动卫衣，透气舒适，适合跑步和日常穿着，想换一件外套。', 3, '轻微使用', '物物交换', '卫衣,运动,休闲', '体育馆更衣室', 0.8, '工作日白天,周末白天', 20, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 135 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('帆布鞋 42 码', '穿着次数不多，鞋底有正常磨损，清洗干净后赠送。', 3, '明显使用', '赠送', '帆布鞋,休闲,鞋子', '南区 2 号宿舍楼', 2.6, '周末晚间', 2, 'done', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 143 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('毕业季学士服一套', '去年毕业拍照使用，含学士帽与披肩，可免费借给今年毕业的同学。', 3, '几乎全新', '免费借用', '学士服,毕业,拍照', '大礼堂门口', 1, '周末白天,周末晚间', 3, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 152 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('针织围巾（米白色）', '全新未拆吊牌，米白色百搭，冬天骑车很实用。', 3, '全新', '赠送', '围巾,针织,冬季', '北区 7 号宿舍楼', 3.2, '工作日晚间', 4, 'available', '/images/item-clothes.svg', DATE_SUB(NOW(), INTERVAL 160 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('宿舍小电煮锅', '可煮面、煮粥，功率合规，清洗干净，欢迎同楼同学借用。', 4, '轻微使用', '免费借用', '电煮锅,宿舍,做饭', '东区 3 号楼 305', 0.2, '工作日晚间,周末白天', 5, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 168 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('折叠晾衣架', '可折叠收纳，承重好，宿舍阳台适用，搬家前送出。', 4, '几乎全新', '赠送', '晾衣架,折叠,宿舍', '东区 3 号宿舍楼', 0.4, '工作日白天,周末白天', 6, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 175 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('护眼 LED 台灯', '三档亮度，可充电使用，适合晚自习和宿舍阅读。', 4, '几乎全新', '低价转让', '台灯,护眼,学习', '图书馆一楼', 0.9, '工作日晚间', 7, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 183 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('收纳箱三件套', '全新收纳箱，大小三种规格，可叠放，适合宿舍整理行李。', 4, '全新', '低价转让', '收纳箱,整理,宿舍', '西区 4 号宿舍楼', 1.6, '周末白天', 8, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 190 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('雨伞收纳架', '放在宿舍门口很实用，可同时放四把伞，免费借用或直接拿走。', 4, '轻微使用', '免费借用', '雨伞,收纳,雨天', '东区教学楼', 2.1, '工作日白天', 9, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 198 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('电热水壶 1.5L', '烧水快，自动断电，外壳有轻微划痕，功能完全正常。', 4, '明显使用', '低价转让', '水壶,烧水,宿舍', '南区 3 号宿舍楼', 4.2, '工作日晚间,周末晚间', 10, 'available', '/images/item-life.svg', DATE_SUB(NOW(), INTERVAL 205 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('羽毛球拍一对', '碳素球拍一对，含拍套，适合周末约球，可免费借用。', 5, '轻微使用', '免费借用', '羽毛球,球拍,运动', '体育馆羽毛球场', 0.7, '周末白天,周末晚间', 11, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 212 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('篮球（斯伯丁 7 号）', '室外场使用过，弹性良好，表皮有磨损，送给爱打球的同学。', 5, '明显使用', '赠送', '篮球,运动,球类', '东区篮球场', 0.5, '工作日白天,周末白天', 12, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 220 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('瑜伽垫加厚款', '加厚防滑，附收纳背带，想换一根跳绳或拉力带。', 5, '几乎全新', '物物交换', '瑜伽,健身,垫子', '东区活动室', 1.3, '工作日晚间', 13, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 228 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('小型家用跑步机', '可折叠收纳，最高时速 10km，适合宿舍楼公共区域使用，毕业低价出。', 5, '轻微使用', '低价转让', '跑步机,健身,有氧', '北区 8 号宿舍楼', 5.6, '周末白天', 14, 'matched', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 236 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('登山背包 40L', '户外徒步用背包，背负系统舒适，防雨罩齐全，想换露营装备。', 5, '几乎全新', '物物交换', '登山,背包,户外', '西区 5 号宿舍楼', 8.5, '周末白天,周末晚间', 15, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 244 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('跳绳与拉力带套装', '全新健身小套装，适合宿舍锻炼，直接赠送。', 5, '全新', '赠送', '跳绳,拉力带,健身', '西区操场', 0.6, '工作日白天,工作日晚间', 16, 'available', '/images/item-sport.svg', DATE_SUB(NOW(), INTERVAL 252 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('考研专业课资料一箱', '专业课笔记、真题与参考书共十余本，打包赠送，希望认真备考的同学领取。', 6, '轻微使用', '赠送', '考研,资料,专业课', '图书馆四楼', 1.7, '工作日晚间,周末白天', 17, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 260 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('手绘帆布袋', '自己手绘的帆布袋，图案独一无二，想换一本手帐或文具。', 6, '全新', '物物交换', '帆布袋,手绘,环保', '西门咖啡馆', 2.8, '周末白天', 18, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 268 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('小型绿植（多肉）', '养了半年的多肉，状态健康，附小花盆，送给喜欢绿植的同学。', 6, '几乎全新', '赠送', '绿植,多肉,装饰', '东区 2 号宿舍楼', 0.4, '工作日白天', 19, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 276 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('民谣吉他 41 寸', '入门练习琴，音准正常，琴弦较新，因毕业低价转让。', 6, '明显使用', '低价转让', '吉他,乐器,民谣', '艺术楼排练室', 11.5, '周末白天', 20, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 284 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('考试专用文具套装', '中性笔、2B 铅笔、橡皮、尺子齐全，全新未使用，赠送。', 6, '全新', '赠送', '文具,考试,中性笔', '东区教学楼 B 座', 0.8, '工作日白天', 2, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 292 HOUR));
INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES ('闲置通勤自行车', '骑行两年，刹车与车灯正常，车胎新换，适合校内代步，低价转让。', 6, '有磨损', '低价转让', '自行车,通勤,代步', '宿舍区车棚', 0.3, '工作日白天,工作日晚间,周末白天,周末晚间', 3, 'available', '/images/item-other.svg', DATE_SUB(NOW(), INTERVAL 300 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (2, '{"categoryId":1,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":3,"availableTime":"工作日晚间","tags":["键盘","电脑"]}', 1, 92.5, '机械键盘与需求高度契合：同属数码分类、同为低价转让，距离仅 0.4 公里。成色为几乎全新，与期望一致。建议先在宿舍楼下当面验货，确认轴体手感后再完成交易。', 'success', DATE_SUB(NOW(), INTERVAL 2 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (3, '{"categoryId":2,"exchangeType":"赠送","conditionLevel":"轻微使用","distanceKm":2,"availableTime":"工作日白天","tags":["教材","数学"]}', 9, 88, '高数辅导讲义完全符合教材需求，位于东区教学楼，步行可达。笔记整洁，适合基础复习。建议约在午休时间于教学楼一层交接，避免影响上课。', 'success', DATE_SUB(NOW(), INTERVAL 5 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (4, '{"categoryId":1,"exchangeType":"物物交换","conditionLevel":"几乎全新","distanceKm":2,"availableTime":"周末晚间","tags":["音箱","蓝牙"]}', 3, 96, '蓝牙音箱在分类、交易方式、成色与时间上均匹配，且标签完全命中。双方都希望周末晚间交换，建议在宿舍楼下人流较多处当面试音并确认换物内容。', 'success', DATE_SUB(NOW(), INTERVAL 9 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (5, '{"categoryId":1,"exchangeType":"免费借用","conditionLevel":"明显使用","distanceKm":4,"availableTime":"周末白天","tags":["平板","网课"]}', 4, 90, '平板电脑距离 2.3 公里，可免费借用，适合短期网课与电子笔记。成色为明显使用，建议借用前确认屏幕与电池状况，并约定归还时间。', 'success', DATE_SUB(NOW(), INTERVAL 14 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (6, '{"categoryId":1,"exchangeType":"赠送","conditionLevel":"全新","distanceKm":1,"availableTime":"工作日白天","tags":["充电器","快充"]}', 5, 97.5, '65W 充电器全新未拆封且为赠送，距离不到 1 公里，标签完全命中。建议在体育馆门口当面确认接口规格后再带走，避免与设备不兼容。', 'success', DATE_SUB(NOW(), INTERVAL 20 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (7, '{"categoryId":1,"exchangeType":"低价转让","conditionLevel":"轻微使用","distanceKm":2,"availableTime":"工作日白天","tags":["摄像头","网课"]}', 6, 95, '摄像头各项特征与需求基本一致，价格适合学生预算。建议当面测试画质与麦克风，确认驱动可用后再付款。', 'success', DATE_SUB(NOW(), INTERVAL 26 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (8, '{"categoryId":1,"exchangeType":"物物交换","conditionLevel":"几乎全新","distanceKm":2,"availableTime":"周末白天","tags":["Kindle","阅读"]}', 7, 93, 'Kindle 成色几乎全新，交易方式与时间均匹配，适合喜欢阅读的同学。建议交换时互相确认设备已退出账号并恢复出厂设置。', 'success', DATE_SUB(NOW(), INTERVAL 31 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (9, '{"categoryId":1,"exchangeType":"低价转让","conditionLevel":"轻微使用","distanceKm":5,"availableTime":"周末白天","tags":["显示器","电脑"]}', 8, 86.5, '显示器距离 3.5 公里，在可接受范围内，价格友好。建议携带笔记本现场测试接口与坏点，搬运时注意保护屏幕。', 'success', DATE_SUB(NOW(), INTERVAL 38 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (10, '{"categoryId":4,"exchangeType":"免费借用","conditionLevel":"轻微使用","distanceKm":1,"availableTime":"工作日晚间","tags":["电煮锅","宿舍"]}', 23, 98, '电煮锅就在同楼，距离 0.2 公里，可免费借用，时间完全匹配。建议借用前阅读宿舍用电规定，使用后及时清洁归还。', 'success', DATE_SUB(NOW(), INTERVAL 44 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (11, '{"categoryId":2,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":1,"availableTime":"工作日晚间","tags":["考研","英语"]}', 10, 94, '考研英语真题解析几乎全新，且为低价转让，与需求高度一致。建议约在图书馆自习区交接，顺便确认是否为最新年份版本。', 'success', DATE_SUB(NOW(), INTERVAL 50 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (12, '{"categoryId":2,"exchangeType":"赠送","conditionLevel":"明显使用","distanceKm":2,"availableTime":"工作日白天","tags":["教材","计算机"]}', 11, 91, '数据结构教材为赠送，适合预算有限的同学，成色虽有磨损但内容完整。建议取书时翻看缺页情况，并确认习题答案是否齐全。', 'success', DATE_SUB(NOW(), INTERVAL 57 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (13, '{"categoryId":2,"exchangeType":"物物交换","conditionLevel":"几乎全新","distanceKm":3,"availableTime":"周末晚间","tags":["小说","科幻"]}', 12, 89.5, '三体全集几乎全新，可物物交换，周末晚间时间匹配。建议提前沟通想交换的书目，避免双方期待不一致。', 'success', DATE_SUB(NOW(), INTERVAL 63 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (14, '{"categoryId":2,"exchangeType":"赠送","conditionLevel":"全新","distanceKm":1,"availableTime":"工作日白天","tags":["物理","实验"]}', 13, 96.5, '物理实验报告模板全新且免费赠送，距离仅 0.6 公里，非常适合课程使用。建议在教学楼当面领取，注意核对模板版本与课程要求。', 'success', DATE_SUB(NOW(), INTERVAL 70 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (15, '{"categoryId":2,"exchangeType":"赠送","conditionLevel":"轻微使用","distanceKm":3,"availableTime":"周末白天","tags":["英语","四六级"]}', 14, 87, '四六级词汇书为赠送，与英语备考需求一致，距离 1.4 公里，部分时间重叠。建议在周末白天于南区教学楼见面，确认书页完整。', 'success', DATE_SUB(NOW(), INTERVAL 77 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (16, '{"categoryId":2,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":2,"availableTime":"周末白天","tags":["历史","人文"]}', 15, 93.5, '人类简史精装版几乎全新，价格合适，周末白天可取。建议现场检查书脊与内页，避免运输磕碰。', 'success', DATE_SUB(NOW(), INTERVAL 85 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (17, '{"categoryId":2,"exchangeType":"物物交换","conditionLevel":"轻微使用","distanceKm":3,"availableTime":"工作日晚间","tags":["数学","笔记"]}', 16, 90.5, '线代笔记与真题可物物交换，工作日晚间方便见面。建议提前约定交换资料清单，并各自拍照留底。', 'success', DATE_SUB(NOW(), INTERVAL 91 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (18, '{"categoryId":3,"exchangeType":"赠送","conditionLevel":"几乎全新","distanceKm":1,"availableTime":"周末白天","tags":["羽绒服","冬装"]}', 17, 94.5, '羽绒服几乎全新且免费赠送，距离仅 0.3 公里，适合冬季保暖。建议试穿确认尺码后再收取，保持衣物整洁。', 'success', DATE_SUB(NOW(), INTERVAL 100 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (19, '{"categoryId":5,"exchangeType":"免费借用","conditionLevel":"轻微使用","distanceKm":1,"availableTime":"周末白天","tags":["羽毛球","运动"]}', 29, 92, '羽毛球拍可免费借用，周末白天时间匹配，距离 0.7 公里。建议借用时检查拍线张力与拍套完整性，并约定归还日期。', 'success', DATE_SUB(NOW(), INTERVAL 110 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (20, '{"categoryId":5,"exchangeType":"赠送","conditionLevel":"明显使用","distanceKm":1,"availableTime":"周末白天","tags":["篮球","球类"]}', 30, 88.5, '篮球为赠送且适合室外使用，距离篮球场很近。成色有明显使用痕迹但弹性正常，建议当面拍几下确认手感。', 'success', DATE_SUB(NOW(), INTERVAL 120 HOUR));
INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (2, '{"categoryId":4,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":2,"availableTime":"工作日晚间","tags":["台灯","学习"]}', 25, 95.5, '护眼台灯几乎全新，距离不足 1 公里，适合晚自习使用。建议当面测试三档亮度与充电功能，确认无频闪后再交易。', 'success', DATE_SUB(NOW(), INTERVAL 132 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (2, 3, DATE_SUB(NOW(), INTERVAL 4 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (2, 7, DATE_SUB(NOW(), INTERVAL 8 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (3, 1, DATE_SUB(NOW(), INTERVAL 12 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (3, 9, DATE_SUB(NOW(), INTERVAL 18 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (4, 13, DATE_SUB(NOW(), INTERVAL 24 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (4, 25, DATE_SUB(NOW(), INTERVAL 30 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (5, 2, DATE_SUB(NOW(), INTERVAL 36 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (5, 29, DATE_SUB(NOW(), INTERVAL 42 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (6, 5, DATE_SUB(NOW(), INTERVAL 48 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (6, 17, DATE_SUB(NOW(), INTERVAL 54 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (7, 6, DATE_SUB(NOW(), INTERVAL 60 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (7, 23, DATE_SUB(NOW(), INTERVAL 66 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (8, 12, DATE_SUB(NOW(), INTERVAL 72 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (8, 31, DATE_SUB(NOW(), INTERVAL 78 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (9, 8, DATE_SUB(NOW(), INTERVAL 84 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (9, 35, DATE_SUB(NOW(), INTERVAL 90 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (10, 10, DATE_SUB(NOW(), INTERVAL 96 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (11, 11, DATE_SUB(NOW(), INTERVAL 102 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (12, 14, DATE_SUB(NOW(), INTERVAL 108 HOUR));
INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (13, 15, DATE_SUB(NOW(), INTERVAL 114 HOUR));
```

-- 2026-12-14 扩展功能：浏览量、评论
USE xu_campus_help;

ALTER TABLE xu_item ADD COLUMN view_count INT UNSIGNED NOT NULL DEFAULT 0 AFTER status;
UPDATE xu_item SET view_count = 40 + ((id * 37) % 260);

CREATE TABLE IF NOT EXISTS xu_comment (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  item_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NOT NULL,
  content VARCHAR(200) NOT NULL,
  status TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_xu_comment_item (item_id),
  KEY idx_xu_comment_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO xu_comment (item_id, user_id, content, status, created_at) VALUES
(1, 2, '教材还在吗？我周三下午可以到图书馆门口自取。', 1, DATE_SUB(NOW(), INTERVAL 1 DAY)),
(1, 3, '我也想要这本，如果前面同学不要了可以联系我。', 1, DATE_SUB(NOW(), INTERVAL 20 HOUR)),
(2, 4, '耳机续航怎么样？充电盒还在吗？', 1, DATE_SUB(NOW(), INTERVAL 2 DAY)),
(2, 5, '可以约在二号教学楼当面试听吗？', 1, DATE_SUB(NOW(), INTERVAL 36 HOUR)),
(3, 6, '单车有锁和挡泥板吗？', 1, DATE_SUB(NOW(), INTERVAL 3 DAY)),
(3, 7, '周末方便看车吗？我在北区宿舍。', 1, DATE_SUB(NOW(), INTERVAL 50 HOUR)),
(4, 8, '台灯是充电款还是插电款？', 1, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(4, 9, '可以便宜一点吗？我用来考研复习。', 1, DATE_SUB(NOW(), INTERVAL 70 HOUR)),
(5, 10, '键盘是机械轴吗？声音大不大？', 1, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(5, 11, '键帽有磨损吗？想带去实验室用。', 1, DATE_SUB(NOW(), INTERVAL 90 HOUR)),
(6, 12, '篮球气足吗？周末想约同学打球。', 1, DATE_SUB(NOW(), INTERVAL 6 DAY)),
(6, 13, '七成新的话 20 元可以吗？', 1, DATE_SUB(NOW(), INTERVAL 110 HOUR)),
(7, 14, '高数教材是哪个版本的？', 1, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(7, 2, '笔记可以一起拍给我看看吗？', 1, DATE_SUB(NOW(), INTERVAL 130 HOUR)),
(8, 3, '宿舍小风扇还在吗？风力怎么样？', 1, DATE_SUB(NOW(), INTERVAL 8 DAY)),
(8, 4, '我今晚就能来取，方便吗？', 1, DATE_SUB(NOW(), INTERVAL 150 HOUR)),
(9, 5, '考研英语真题是哪一年的？', 1, DATE_SUB(NOW(), INTERVAL 9 DAY)),
(9, 6, '可以只要真题不要单词书吗？', 1, DATE_SUB(NOW(), INTERVAL 170 HOUR)),
(10, 7, '衣架一共有多少个？', 1, DATE_SUB(NOW(), INTERVAL 10 DAY)),
(10, 8, '可以送到南区宿舍楼下吗？', 1, DATE_SUB(NOW(), INTERVAL 190 HOUR));

-- 2026-12-17 补充近 3 天的匹配记录，用于仪表盘「近 7 天匹配趋势」展示
USE xu_campus_help;

INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES
(3, '{"categoryId":1,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":3,"availableTime":"工作日晚间","tags":["键盘","电脑"]}', 1, 93.50, '候选物品与你描述的数码、低价转让需求高度一致，距离较近，适合校内当面验货。', 'success', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(4, '{"categoryId":2,"exchangeType":"物物交换","conditionLevel":"轻微使用","distanceKm":2,"availableTime":"周末白天","tags":["教材","考研"]}', 9, 89.00, '教材成色与你的交换需求匹配，周末白天可当面交易，建议先确认版本再交换。', 'success', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(5, '{"categoryId":1,"exchangeType":"物物交换","conditionLevel":"几乎全新","distanceKm":1,"availableTime":"周末晚间","tags":["音箱","蓝牙"]}', 3, 91.50, '同属数码分类且支持物物交换，距离仅 1.2 公里，晚间可在宿舍楼下交易。', 'success', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(6, '{"categoryId":3,"exchangeType":"赠送","conditionLevel":"轻微使用","distanceKm":2,"availableTime":"工作日白天","tags":["外套","卫衣"]}', 15, 86.00, '衣物为赠送方式，符合你的接受范围，建议确认尺码后当面取件。', 'success', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(7, '{"categoryId":4,"exchangeType":"免费借用","conditionLevel":"轻微使用","distanceKm":1,"availableTime":"工作日晚间","tags":["台灯","宿舍"]}', 21, 88.50, '生活用品支持免费借用，距离较近，适合短期使用后归还。', 'success', DATE_SUB(NOW(), INTERVAL 1 DAY)),
(8, '{"categoryId":5,"exchangeType":"低价转让","conditionLevel":"明显使用","distanceKm":4,"availableTime":"周末白天","tags":["篮球","运动"]}', 27, 84.00, '运动户外类物品价格低、成色可接受，周末可约在体育馆门口交易。', 'success', NOW()),
(9, '{"categoryId":2,"exchangeType":"低价转让","conditionLevel":"几乎全新","distanceKm":2,"availableTime":"工作日晚间","tags":["四六级","真题"]}', 12, 92.00, '真题资料成色较好、价格低，与你备考需求一致，建议先看目录再决定。', 'success', NOW());

-- 清理管理端联调时产生的测试物品（id = 44，标题为 1111111）
DELETE FROM xu_comment WHERE item_id = 44;
DELETE FROM xu_favorite WHERE item_id = 44;
DELETE FROM xu_item WHERE id = 44;