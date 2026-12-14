-- MySQL dump 10.13  Distrib 8.0.30, for Win64 (x86_64)
--
-- Host: localhost    Database: xu_campus_help
-- ------------------------------------------------------
-- Server version	8.0.30

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `xu_campus_help`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `xu_campus_help` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `xu_campus_help`;

--
-- Table structure for table `xu_category`
--

DROP TABLE IF EXISTS `xu_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `xu_category` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '分类主键',
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类名称',
  `icon` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '分类图标路径',
  `sort_order` int NOT NULL DEFAULT '0' COMMENT '排序值',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `xu_category_name_unique` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='物品分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `xu_category`
--

LOCK TABLES `xu_category` WRITE;
/*!40000 ALTER TABLE `xu_category` DISABLE KEYS */;
INSERT INTO `xu_category` VALUES (1,'数码','/images/item-digital.svg',1,'2026-11-07 15:44:58'),(2,'书籍','/images/item-book.svg',2,'2026-11-07 15:44:58'),(3,'衣物','/images/item-clothes.svg',3,'2026-11-07 15:44:58'),(4,'生活用品','/images/item-life.svg',4,'2026-11-07 15:44:58'),(5,'运动户外','/images/item-sport.svg',5,'2026-11-07 15:44:58'),(6,'其他','/images/item-other.svg',6,'2026-11-07 15:44:58');
/*!40000 ALTER TABLE `xu_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `xu_favorite`
--

DROP TABLE IF EXISTS `xu_favorite`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `xu_favorite` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  `user_id` int unsigned NOT NULL COMMENT '用户 ID',
  `item_id` int unsigned NOT NULL COMMENT '物品 ID',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `xu_favorite_user_item_unique` (`user_id`,`item_id`),
  KEY `xu_favorite_item_index` (`item_id`),
  CONSTRAINT `xu_favorite_item_fk` FOREIGN KEY (`item_id`) REFERENCES `xu_item` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `xu_favorite_user_fk` FOREIGN KEY (`user_id`) REFERENCES `xu_user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收藏表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `xu_favorite`
--

LOCK TABLES `xu_favorite` WRITE;
/*!40000 ALTER TABLE `xu_favorite` DISABLE KEYS */;
INSERT INTO `xu_favorite` VALUES (1,2,3,'2026-12-07 11:44:58'),(2,2,7,'2026-12-07 07:44:58'),(3,3,1,'2026-12-07 03:44:58'),(4,3,9,'2026-12-06 21:44:58'),(5,4,13,'2026-12-06 15:44:58'),(6,4,25,'2026-12-06 09:44:58'),(7,5,2,'2026-12-06 03:44:58'),(8,5,29,'2026-12-05 21:44:58'),(9,6,5,'2026-12-05 15:44:58'),(10,6,17,'2026-12-05 09:44:58'),(11,7,6,'2026-12-05 03:44:58'),(12,7,23,'2026-12-04 21:44:58'),(13,8,12,'2026-12-04 15:44:58'),(14,8,31,'2026-12-04 09:44:58'),(15,9,8,'2026-12-04 03:44:58'),(16,9,35,'2026-12-03 21:44:58'),(17,10,10,'2026-12-03 15:44:58'),(18,11,11,'2026-12-03 09:44:58'),(19,12,14,'2026-12-03 03:44:58'),(20,13,15,'2026-12-02 21:44:58'),(22,1,1,'2026-12-10 15:14:48');
/*!40000 ALTER TABLE `xu_favorite` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `xu_item`
--

DROP TABLE IF EXISTS `xu_item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `xu_item` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '物品主键',
  `title` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '物品标题',
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '物品描述',
  `category_id` int unsigned NOT NULL COMMENT '分类 ID',
  `condition_level` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '轻微使用' COMMENT '成色：全新/几乎全新/轻微使用/明显使用/有磨损',
  `exchange_type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '赠送' COMMENT '交易方式：赠送/物物交换/低价转让/免费借用',
  `expected_tags` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '期望标签，逗号分隔',
  `location` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '位置',
  `distance_km` decimal(5,1) NOT NULL DEFAULT '1.0' COMMENT '距离（公里）',
  `available_time` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '可用时间，逗号分隔',
  `owner_id` int unsigned NOT NULL COMMENT '发布者 ID',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'available' COMMENT '状态：available/matched/done',
  `image_path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '/images/item-other.svg' COMMENT '图片路径',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `xu_item_category_index` (`category_id`),
  KEY `xu_item_owner_index` (`owner_id`),
  CONSTRAINT `xu_item_category_fk` FOREIGN KEY (`category_id`) REFERENCES `xu_category` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `xu_item_owner_fk` FOREIGN KEY (`owner_id`) REFERENCES `xu_user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=44 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='物品表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `xu_item`
--

LOCK TABLES `xu_item` WRITE;
/*!40000 ALTER TABLE `xu_item` DISABLE KEYS */;
INSERT INTO `xu_item` VALUES (1,'九成新机械键盘 87 键青轴','使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。',1,'几乎全新','低价转让','键盘,外设,电脑','东区 3 号宿舍楼',0.4,'工作日晚间,周末白天',2,'available','/images/item-digital.svg','2026-12-07 09:44:58'),(2,'罗技无线鼠标 M185','办公学习都很稳，无线接收器齐全，电池仓正常，因换了新鼠标闲置。',1,'轻微使用','低价转让','鼠标,无线,办公','图书馆大厅',0.8,'工作日白天,周末白天',3,'available','/images/item-digital.svg','2026-12-07 05:44:58'),(3,'小米蓝牙音箱','音质清晰，续航约 8 小时，可带到操场或宿舍使用，希望换一本专业书。',1,'几乎全新','物物交换','音箱,蓝牙,音乐','西区 2 号宿舍楼',1.2,'周末晚间',4,'available','/images/item-digital.svg','2026-12-07 00:44:58'),(4,'学长闲置平板电脑','支持网课与电子笔记，屏幕有轻微使用痕迹，可短期借用给需要备考的同学。',1,'明显使用','免费借用','平板,学习,网课','北区 4 号楼',2.3,'工作日晚间,周末白天',5,'matched','/images/item-digital.svg','2026-12-06 17:44:58'),(5,'Type-C 快充充电器 65W','全新未拆封，支持笔记本与手机快充，多余一个，直接赠送。',1,'全新','赠送','充电器,快充,数码','体育馆门口',0.6,'工作日白天,工作日晚间,周末白天,周末晚间',6,'available','/images/item-digital.svg','2026-12-06 11:44:58'),(6,'罗技 C270 摄像头','线上答辩和网课都能用，画质清晰，自带麦克风，现低价转让。',1,'轻微使用','低价转让','摄像头,网课,直播','东区食堂',0.9,'工作日白天',7,'available','/images/item-digital.svg','2026-12-06 05:44:58'),(7,'Kindle 电子书阅读器','墨水屏护眼，电池耐用，已恢复出厂设置，想换一台蓝牙耳机。',1,'几乎全新','物物交换','Kindle,阅读,电子书','图书馆三楼',1.0,'周末白天,周末晚间',8,'available','/images/item-digital.svg','2026-12-05 22:44:58'),(8,'24 寸宿舍显示器','1080P 分辨率，接口齐全，适合外接笔记本学习，毕业前低价出。',1,'轻微使用','低价转让','显示器,宿舍,电脑','南区 5 号楼',3.5,'周末白天',9,'available','/images/item-digital.svg','2026-12-05 15:44:58'),(9,'高等数学辅导讲义（同济第七版）','上学期用过的辅导书，笔记整洁，重点章节有标注，适合大一同学。',2,'轻微使用','赠送','教材,考研,数学','东区教学楼 A 座',0.5,'工作日白天,周末白天',10,'available','/images/item-book.svg','2026-12-05 09:44:58'),(10,'考研英语真题解析 2024','真题完整无缺页，解析详细，附赠作文模板，希望传递给备考的同学。',2,'几乎全新','低价转让','考研,英语,真题','图书馆自习区',0.7,'工作日晚间',11,'available','/images/item-book.svg','2026-12-05 02:44:58'),(11,'《数据结构》教材与习题集','计算机专业核心课教材，带课后习题答案，书脊有磨损但不影响阅读。',2,'明显使用','赠送','教材,计算机,数据结构','信息楼一楼',1.1,'工作日白天,工作日晚间',12,'available','/images/item-book.svg','2026-12-04 18:44:58'),(12,'三体全集（三册）','科幻经典，三册齐全，保存良好，想换其他科幻或推理小说。',2,'几乎全新','物物交换','小说,科幻,三体','西区 6 号宿舍楼',1.8,'周末晚间',13,'available','/images/item-book.svg','2026-12-04 11:44:58'),(13,'大学物理实验报告模板','整理好的实验报告排版模板，含常见数据处理方法，可直接参考。',2,'全新','赠送','物理,实验,模板','实验楼 B 区',0.6,'工作日白天',14,'available','/images/item-book.svg','2026-12-04 03:44:58'),(14,'英语四六级词汇书','按高频顺序编排，附赠听力练习二维码，书页干净。',2,'轻微使用','赠送','英语,四六级,词汇','南区教学楼',1.4,'工作日晚间,周末白天',15,'available','/images/item-book.svg','2026-12-03 19:44:58'),(15,'《人类简史》精装版','精装收藏版，无划线，适合喜欢人文历史的同学，低价转让。',2,'几乎全新','低价转让','历史,人文,精装','图书馆二楼',0.9,'周末白天',16,'available','/images/item-book.svg','2026-12-03 10:44:58'),(16,'线性代数笔记与真题','手写笔记条理清晰，配套历年真题与答案，希望换高数资料。',2,'轻微使用','物物交换','数学,线代,笔记','北区教学楼',2.0,'工作日晚间',17,'available','/images/item-book.svg','2026-12-03 01:44:58'),(17,'冬季加厚羽绒服 L 码','保暖效果好，洗过两次，无破损，适合身高 175 左右的同学。',3,'几乎全新','赠送','羽绒服,冬装,保暖','东区 3 号宿舍楼',0.3,'工作日晚间,周末白天',18,'available','/images/item-clothes.svg','2026-12-02 17:44:58'),(18,'学院风西装外套 M 码','面试和答辩都能穿，版型合身，已干洗，低价转让给需要的同学。',3,'轻微使用','低价转让','西装,面试,正装','西区 1 号宿舍楼',1.5,'周末白天',19,'available','/images/item-clothes.svg','2026-12-02 09:44:58'),(19,'运动卫衣 灰色 XL','薄款运动卫衣，透气舒适，适合跑步和日常穿着，想换一件外套。',3,'轻微使用','物物交换','卫衣,运动,休闲','体育馆更衣室',0.8,'工作日白天,周末白天',20,'available','/images/item-clothes.svg','2026-12-02 00:44:58'),(20,'帆布鞋 42 码','穿着次数不多，鞋底有正常磨损，清洗干净后赠送。',3,'明显使用','赠送','帆布鞋,休闲,鞋子','南区 2 号宿舍楼',2.6,'周末晚间',2,'done','/images/item-clothes.svg','2026-12-01 16:44:58'),(21,'毕业季学士服一套','去年毕业拍照使用，含学士帽与披肩，可免费借给今年毕业的同学。',3,'几乎全新','免费借用','学士服,毕业,拍照','大礼堂门口',1.0,'周末白天,周末晚间',3,'available','/images/item-clothes.svg','2026-12-01 07:44:58'),(22,'针织围巾（米白色）','全新未拆吊牌，米白色百搭，冬天骑车很实用。',3,'全新','赠送','围巾,针织,冬季','北区 7 号宿舍楼',3.2,'工作日晚间',4,'available','/images/item-clothes.svg','2026-11-30 23:44:58'),(23,'宿舍小电煮锅','可煮面、煮粥，功率合规，清洗干净，欢迎同楼同学借用。',4,'轻微使用','免费借用','电煮锅,宿舍,做饭','东区 3 号楼 305',0.2,'工作日晚间,周末白天',5,'available','/images/item-life.svg','2026-11-30 15:44:58'),(24,'折叠晾衣架','可折叠收纳，承重好，宿舍阳台适用，搬家前送出。',4,'几乎全新','赠送','晾衣架,折叠,宿舍','东区 3 号宿舍楼',0.4,'工作日白天,周末白天',6,'available','/images/item-life.svg','2026-11-30 08:44:58'),(25,'护眼 LED 台灯','三档亮度，可充电使用，适合晚自习和宿舍阅读。',4,'几乎全新','低价转让','台灯,护眼,学习','图书馆一楼',0.9,'工作日晚间',7,'available','/images/item-life.svg','2026-11-30 00:44:58'),(26,'收纳箱三件套','全新收纳箱，大小三种规格，可叠放，适合宿舍整理行李。',4,'全新','低价转让','收纳箱,整理,宿舍','西区 4 号宿舍楼',1.6,'周末白天',8,'available','/images/item-life.svg','2026-11-29 17:44:58'),(27,'雨伞收纳架','放在宿舍门口很实用，可同时放四把伞，免费借用或直接拿走。',4,'轻微使用','免费借用','雨伞,收纳,雨天','东区教学楼',2.1,'工作日白天',9,'available','/images/item-life.svg','2026-11-29 09:44:58'),(28,'电热水壶 1.5L','烧水快，自动断电，外壳有轻微划痕，功能完全正常。',4,'明显使用','低价转让','水壶,烧水,宿舍','南区 3 号宿舍楼',4.2,'工作日晚间,周末晚间',10,'available','/images/item-life.svg','2026-11-29 02:44:58'),(29,'羽毛球拍一对','碳素球拍一对，含拍套，适合周末约球，可免费借用。',5,'轻微使用','免费借用','羽毛球,球拍,运动','体育馆羽毛球场',0.7,'周末白天,周末晚间',11,'available','/images/item-sport.svg','2026-11-28 19:44:58'),(30,'篮球（斯伯丁 7 号）','室外场使用过，弹性良好，表皮有磨损，送给爱打球的同学。',5,'明显使用','赠送','篮球,运动,球类','东区篮球场',0.5,'工作日白天,周末白天',12,'available','/images/item-sport.svg','2026-11-28 11:44:58'),(31,'瑜伽垫加厚款','加厚防滑，附收纳背带，想换一根跳绳或拉力带。',5,'几乎全新','物物交换','瑜伽,健身,垫子','东区活动室',1.3,'工作日晚间',13,'available','/images/item-sport.svg','2026-11-28 03:44:58'),(32,'小型家用跑步机','可折叠收纳，最高时速 10km，适合宿舍楼公共区域使用，毕业低价出。',5,'轻微使用','低价转让','跑步机,健身,有氧','北区 8 号宿舍楼',5.6,'周末白天',14,'matched','/images/item-sport.svg','2026-11-27 19:44:58'),(33,'登山背包 40L','户外徒步用背包，背负系统舒适，防雨罩齐全，想换露营装备。',5,'几乎全新','物物交换','登山,背包,户外','西区 5 号宿舍楼',8.5,'周末白天,周末晚间',15,'available','/images/item-sport.svg','2026-11-27 11:44:58'),(34,'跳绳与拉力带套装','全新健身小套装，适合宿舍锻炼，直接赠送。',5,'全新','赠送','跳绳,拉力带,健身','西区操场',0.6,'工作日白天,工作日晚间',16,'available','/images/item-sport.svg','2026-11-27 03:44:58'),(35,'考研专业课资料一箱','专业课笔记、真题与参考书共十余本，打包赠送，希望认真备考的同学领取。',6,'轻微使用','赠送','考研,资料,专业课','图书馆四楼',1.7,'工作日晚间,周末白天',17,'available','/images/item-other.svg','2026-11-26 19:44:58'),(36,'手绘帆布袋','自己手绘的帆布袋，图案独一无二，想换一本手帐或文具。',6,'全新','物物交换','帆布袋,手绘,环保','西门咖啡馆',2.8,'周末白天',18,'available','/images/item-other.svg','2026-11-26 11:44:58'),(37,'小型绿植（多肉）','养了半年的多肉，状态健康，附小花盆，送给喜欢绿植的同学。',6,'几乎全新','赠送','绿植,多肉,装饰','东区 2 号宿舍楼',0.4,'工作日白天',19,'available','/images/item-other.svg','2026-11-26 03:44:58'),(38,'民谣吉他 41 寸','入门练习琴，音准正常，琴弦较新，因毕业低价转让。',6,'明显使用','低价转让','吉他,乐器,民谣','艺术楼排练室',11.5,'周末白天',20,'available','/images/item-other.svg','2026-11-25 19:44:58'),(39,'考试专用文具套装','中性笔、2B 铅笔、橡皮、尺子齐全，全新未使用，赠送。',6,'全新','赠送','文具,考试,中性笔','东区教学楼 B 座',0.8,'工作日白天',2,'available','/images/item-other.svg','2026-11-25 11:44:58'),(40,'闲置通勤自行车','骑行两年，刹车与车灯正常，车胎新换，适合校内代步，低价转让。',6,'有磨损','低价转让','自行车,通勤,代步','宿舍区车棚',0.3,'工作日白天,工作日晚间,周末白天,周末晚间',3,'available','/images/item-other.svg','2026-11-25 03:44:58');
/*!40000 ALTER TABLE `xu_item` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `xu_match_record`
--

DROP TABLE IF EXISTS `xu_match_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `xu_match_record` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '匹配记录主键',
  `user_id` int unsigned NOT NULL COMMENT '用户 ID',
  `demand_features_json` json NOT NULL COMMENT '需求特征 JSON',
  `result_item_id` int unsigned DEFAULT NULL COMMENT '匹配结果物品 ID',
  `match_score` decimal(5,2) NOT NULL DEFAULT '0.00' COMMENT '匹配得分（0-100）',
  `llm_explanation` text COLLATE utf8mb4_unicode_ci COMMENT 'LLM 解读内容',
  `status` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'success' COMMENT '状态：success/failed',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `xu_match_user_index` (`user_id`),
  KEY `xu_match_item_index` (`result_item_id`),
  CONSTRAINT `xu_match_item_fk` FOREIGN KEY (`result_item_id`) REFERENCES `xu_item` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `xu_match_user_fk` FOREIGN KEY (`user_id`) REFERENCES `xu_user` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='匹配记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `xu_match_record`
--

LOCK TABLES `xu_match_record` WRITE;
/*!40000 ALTER TABLE `xu_match_record` DISABLE KEYS */;
INSERT INTO `xu_match_record` VALUES (1,2,'{\"tags\": [\"键盘\", \"电脑\"], \"categoryId\": 1, \"distanceKm\": 3, \"exchangeType\": \"低价转让\", \"availableTime\": \"工作日晚间\", \"conditionLevel\": \"几乎全新\"}',1,92.50,'机械键盘与需求高度契合：同属数码分类、同为低价转让，距离仅 0.4 公里。成色为几乎全新，与期望一致。建议先在宿舍楼下当面验货，确认轴体手感后再完成交易。','success','2026-12-07 13:44:58'),(2,3,'{\"tags\": [\"教材\", \"数学\"], \"categoryId\": 2, \"distanceKm\": 2, \"exchangeType\": \"赠送\", \"availableTime\": \"工作日白天\", \"conditionLevel\": \"轻微使用\"}',9,88.00,'高数辅导讲义完全符合教材需求，位于东区教学楼，步行可达。笔记整洁，适合基础复习。建议约在午休时间于教学楼一层交接，避免影响上课。','success','2026-12-07 10:44:58'),(3,4,'{\"tags\": [\"音箱\", \"蓝牙\"], \"categoryId\": 1, \"distanceKm\": 2, \"exchangeType\": \"物物交换\", \"availableTime\": \"周末晚间\", \"conditionLevel\": \"几乎全新\"}',3,96.00,'蓝牙音箱在分类、交易方式、成色与时间上均匹配，且标签完全命中。双方都希望周末晚间交换，建议在宿舍楼下人流较多处当面试音并确认换物内容。','success','2026-12-07 06:44:58'),(4,5,'{\"tags\": [\"平板\", \"网课\"], \"categoryId\": 1, \"distanceKm\": 4, \"exchangeType\": \"免费借用\", \"availableTime\": \"周末白天\", \"conditionLevel\": \"明显使用\"}',4,90.00,'平板电脑距离 2.3 公里，可免费借用，适合短期网课与电子笔记。成色为明显使用，建议借用前确认屏幕与电池状况，并约定归还时间。','success','2026-12-07 01:44:58'),(5,6,'{\"tags\": [\"充电器\", \"快充\"], \"categoryId\": 1, \"distanceKm\": 1, \"exchangeType\": \"赠送\", \"availableTime\": \"工作日白天\", \"conditionLevel\": \"全新\"}',5,97.50,'65W 充电器全新未拆封且为赠送，距离不到 1 公里，标签完全命中。建议在体育馆门口当面确认接口规格后再带走，避免与设备不兼容。','success','2026-12-06 19:44:58'),(6,7,'{\"tags\": [\"摄像头\", \"网课\"], \"categoryId\": 1, \"distanceKm\": 2, \"exchangeType\": \"低价转让\", \"availableTime\": \"工作日白天\", \"conditionLevel\": \"轻微使用\"}',6,95.00,'摄像头各项特征与需求基本一致，价格适合学生预算。建议当面测试画质与麦克风，确认驱动可用后再付款。','success','2026-12-06 13:44:58'),(7,8,'{\"tags\": [\"Kindle\", \"阅读\"], \"categoryId\": 1, \"distanceKm\": 2, \"exchangeType\": \"物物交换\", \"availableTime\": \"周末白天\", \"conditionLevel\": \"几乎全新\"}',7,93.00,'Kindle 成色几乎全新，交易方式与时间均匹配，适合喜欢阅读的同学。建议交换时互相确认设备已退出账号并恢复出厂设置。','success','2026-12-06 08:44:58'),(8,9,'{\"tags\": [\"显示器\", \"电脑\"], \"categoryId\": 1, \"distanceKm\": 5, \"exchangeType\": \"低价转让\", \"availableTime\": \"周末白天\", \"conditionLevel\": \"轻微使用\"}',8,86.50,'显示器距离 3.5 公里，在可接受范围内，价格友好。建议携带笔记本现场测试接口与坏点，搬运时注意保护屏幕。','success','2026-12-06 01:44:58'),(9,10,'{\"tags\": [\"电煮锅\", \"宿舍\"], \"categoryId\": 4, \"distanceKm\": 1, \"exchangeType\": \"免费借用\", \"availableTime\": \"工作日晚间\", \"conditionLevel\": \"轻微使用\"}',23,98.00,'电煮锅就在同楼，距离 0.2 公里，可免费借用，时间完全匹配。建议借用前阅读宿舍用电规定，使用后及时清洁归还。','success','2026-12-05 19:44:58'),(10,11,'{\"tags\": [\"考研\", \"英语\"], \"categoryId\": 2, \"distanceKm\": 1, \"exchangeType\": \"低价转让\", \"availableTime\": \"工作日晚间\", \"conditionLevel\": \"几乎全新\"}',10,94.00,'考研英语真题解析几乎全新，且为低价转让，与需求高度一致。建议约在图书馆自习区交接，顺便确认是否为最新年份版本。','success','2026-12-05 13:44:58'),(11,12,'{\"tags\": [\"教材\", \"计算机\"], \"categoryId\": 2, \"distanceKm\": 2, \"exchangeType\": \"赠送\", \"availableTime\": \"工作日白天\", \"conditionLevel\": \"明显使用\"}',11,91.00,'数据结构教材为赠送，适合预算有限的同学，成色虽有磨损但内容完整。建议取书时翻看缺页情况，并确认习题答案是否齐全。','success','2026-12-05 06:44:58'),(12,13,'{\"tags\": [\"小说\", \"科幻\"], \"categoryId\": 2, \"distanceKm\": 3, \"exchangeType\": \"物物交换\", \"availableTime\": \"周末晚间\", \"conditionLevel\": \"几乎全新\"}',12,89.50,'三体全集几乎全新，可物物交换，周末晚间时间匹配。建议提前沟通想交换的书目，避免双方期待不一致。','success','2026-12-05 00:44:58'),(13,14,'{\"tags\": [\"物理\", \"实验\"], \"categoryId\": 2, \"distanceKm\": 1, \"exchangeType\": \"赠送\", \"availableTime\": \"工作日白天\", \"conditionLevel\": \"全新\"}',13,96.50,'物理实验报告模板全新且免费赠送，距离仅 0.6 公里，非常适合课程使用。建议在教学楼当面领取，注意核对模板版本与课程要求。','success','2026-12-04 17:44:58'),(14,15,'{\"tags\": [\"英语\", \"四六级\"], \"categoryId\": 2, \"distanceKm\": 3, \"exchangeType\": \"赠送\", \"availableTime\": \"周末白天\", \"conditionLevel\": \"轻微使用\"}',14,87.00,'四六级词汇书为赠送，与英语备考需求一致，距离 1.4 公里，部分时间重叠。建议在周末白天于南区教学楼见面，确认书页完整。','success','2026-12-04 10:44:58'),(15,16,'{\"tags\": [\"历史\", \"人文\"], \"categoryId\": 2, \"distanceKm\": 2, \"exchangeType\": \"低价转让\", \"availableTime\": \"周末白天\", \"conditionLevel\": \"几乎全新\"}',15,93.50,'人类简史精装版几乎全新，价格合适，周末白天可取。建议现场检查书脊与内页，避免运输磕碰。','success','2026-12-04 02:44:58'),(16,17,'{\"tags\": [\"数学\", \"笔记\"], \"categoryId\": 2, \"distanceKm\": 3, \"exchangeType\": \"物物交换\", \"availableTime\": \"工作日晚间\", \"conditionLevel\": \"轻微使用\"}',16,90.50,'线代笔记与真题可物物交换，工作日晚间方便见面。建议提前约定交换资料清单，并各自拍照留底。','success','2026-12-03 20:44:58'),(17,18,'{\"tags\": [\"羽绒服\", \"冬装\"], \"categoryId\": 3, \"distanceKm\": 1, \"exchangeType\": \"赠送\", \"availableTime\": \"周末白天\", \"conditionLevel\": \"几乎全新\"}',17,94.50,'羽绒服几乎全新且免费赠送，距离仅 0.3 公里，适合冬季保暖。建议试穿确认尺码后再收取，保持衣物整洁。','success','2026-12-03 11:44:58'),(18,19,'{\"tags\": [\"羽毛球\", \"运动\"], \"categoryId\": 5, \"distanceKm\": 1, \"exchangeType\": \"免费借用\", \"availableTime\": \"周末白天\", \"conditionLevel\": \"轻微使用\"}',29,92.00,'羽毛球拍可免费借用，周末白天时间匹配，距离 0.7 公里。建议借用时检查拍线张力与拍套完整性，并约定归还日期。','success','2026-12-03 01:44:58'),(19,20,'{\"tags\": [\"篮球\", \"球类\"], \"categoryId\": 5, \"distanceKm\": 1, \"exchangeType\": \"赠送\", \"availableTime\": \"周末白天\", \"conditionLevel\": \"明显使用\"}',30,88.50,'篮球为赠送且适合室外使用，距离篮球场很近。成色有明显使用痕迹但弹性正常，建议当面拍几下确认手感。','success','2026-12-02 15:44:58'),(20,2,'{\"tags\": [\"台灯\", \"学习\"], \"categoryId\": 4, \"distanceKm\": 2, \"exchangeType\": \"低价转让\", \"availableTime\": \"工作日晚间\", \"conditionLevel\": \"几乎全新\"}',25,95.50,'护眼台灯几乎全新，距离不足 1 公里，适合晚自习使用。建议当面测试三档亮度与充电功能，确认无频闪后再交易。','success','2026-12-02 03:44:58');
/*!40000 ALTER TABLE `xu_match_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `xu_user`
--

DROP TABLE IF EXISTS `xu_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `xu_user` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '登录用户名',
  `password_hash` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'bcrypt 密码哈希',
  `nickname` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '昵称',
  `email` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '联系方式',
  `role` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user' COMMENT '角色：user/admin',
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '头像路径',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态：1正常 0禁用',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `xu_user_username_unique` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `xu_user`
--

LOCK TABLES `xu_user` WRITE;
/*!40000 ALTER TABLE `xu_user` DISABLE KEYS */;
INSERT INTO `xu_user` VALUES (1,'admin','$2b$10$FrZsB38OwkuLXgicWM1/R.wDkILhV3vhb7fAwqf1dpeARkin2Lisu','平台管理员','admin@campus.edu.cn','13800000001','admin','',1,'2026-11-07 15:44:58'),(2,'linxiaoyu','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','林小雨','linxiaoyu@campus.edu.cn','13800000002','user','',1,'2026-11-08 15:44:58'),(3,'zhanghaoran','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','张浩然','zhanghaoran@campus.edu.cn','13800000003','user','',1,'2026-11-09 15:44:58'),(4,'chenjing','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','陈静','chenjing@campus.edu.cn','13800000004','user','',1,'2026-11-10 15:44:58'),(5,'wangzixuan','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','王子轩','wangzixuan@campus.edu.cn','13800000005','user','',1,'2026-11-11 15:44:58'),(6,'liushiyu','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','刘诗雨','liushiyu@campus.edu.cn','13800000006','user','',1,'2026-11-12 15:44:58'),(7,'zhaoyifan','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','赵一帆','zhaoyifan@campus.edu.cn','13800000007','user','',1,'2026-11-13 15:44:58'),(8,'sunyue','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','孙悦','sunyue@campus.edu.cn','13800000008','user','',1,'2026-11-14 15:44:58'),(9,'zhouming','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','周明','zhouming@campus.edu.cn','13800000009','user','',1,'2026-11-15 15:44:58'),(10,'wuxinyi','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','吴欣怡','wuxinyi@campus.edu.cn','13800000010','user','',1,'2026-11-16 15:44:58'),(11,'zhengkai','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','郑凯','zhengkai@campus.edu.cn','13800000011','user','',1,'2026-11-17 15:44:58'),(12,'hejiani','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','何嘉妮','hejiani@campus.edu.cn','13800000012','user','',1,'2026-11-18 15:44:58'),(13,'xuliang','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','徐亮','xuliang@campus.edu.cn','13800000013','user','',1,'2026-11-19 15:44:58'),(14,'mayuan','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','马媛','mayuan@campus.edu.cn','13800000014','user','',1,'2026-11-20 15:44:58'),(15,'guoyang','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','郭洋','guoyang@campus.edu.cn','13800000015','user','',1,'2026-11-21 15:44:58'),(16,'luoting','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','罗婷','luoting@campus.edu.cn','13800000016','user','',1,'2026-11-22 15:44:58'),(17,'hanxue','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','韩雪','hanxue@campus.edu.cn','13800000017','user','',1,'2026-11-23 15:44:58'),(18,'tangwei','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','唐维','tangwei@campus.edu.cn','13800000018','user','',1,'2026-11-24 15:44:58'),(19,'fenglin','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','冯琳','fenglin@campus.edu.cn','13800000019','user','',1,'2026-11-25 15:44:58'),(20,'dengchao','$2b$10$fl4sdRFpkMmO76Sdr4iH8uToHV9uefyCdFDUUxcIxFmMHZotFiejS','邓超','dengchao@campus.edu.cn','13800000020','user','',1,'2026-11-26 15:44:58');
/*!40000 ALTER TABLE `xu_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'xu_campus_help'
--

--
-- Dumping routines for database 'xu_campus_help'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 16:04:43
