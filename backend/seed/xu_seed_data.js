// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

/**
 * 种子数据：用户、分类、物品、匹配记录、收藏
 * 说明：时间字段使用 NOW() 偏移表达式，保证导入后数据落在近期，便于仪表盘统计
 */

const xu_users = [
  { username: 'admin', nickname: '平台管理员', email: 'admin@campus.edu.cn', phone: '13800000001', role: 'admin' },
  { username: 'linxiaoyu', nickname: '林小雨', email: 'linxiaoyu@campus.edu.cn', phone: '13800000002', role: 'user' },
  { username: 'zhanghaoran', nickname: '张浩然', email: 'zhanghaoran@campus.edu.cn', phone: '13800000003', role: 'user' },
  { username: 'chenjing', nickname: '陈静', email: 'chenjing@campus.edu.cn', phone: '13800000004', role: 'user' },
  { username: 'wangzixuan', nickname: '王子轩', email: 'wangzixuan@campus.edu.cn', phone: '13800000005', role: 'user' },
  { username: 'liushiyu', nickname: '刘诗雨', email: 'liushiyu@campus.edu.cn', phone: '13800000006', role: 'user' },
  { username: 'zhaoyifan', nickname: '赵一帆', email: 'zhaoyifan@campus.edu.cn', phone: '13800000007', role: 'user' },
  { username: 'sunyue', nickname: '孙悦', email: 'sunyue@campus.edu.cn', phone: '13800000008', role: 'user' },
  { username: 'zhouming', nickname: '周明', email: 'zhouming@campus.edu.cn', phone: '13800000009', role: 'user' },
  { username: 'wuxinyi', nickname: '吴欣怡', email: 'wuxinyi@campus.edu.cn', phone: '13800000010', role: 'user' },
  { username: 'zhengkai', nickname: '郑凯', email: 'zhengkai@campus.edu.cn', phone: '13800000011', role: 'user' },
  { username: 'hejiani', nickname: '何嘉妮', email: 'hejiani@campus.edu.cn', phone: '13800000012', role: 'user' },
  { username: 'xuliang', nickname: '徐亮', email: 'xuliang@campus.edu.cn', phone: '13800000013', role: 'user' },
  { username: 'mayuan', nickname: '马媛', email: 'mayuan@campus.edu.cn', phone: '13800000014', role: 'user' },
  { username: 'guoyang', nickname: '郭洋', email: 'guoyang@campus.edu.cn', phone: '13800000015', role: 'user' },
  { username: 'luoting', nickname: '罗婷', email: 'luoting@campus.edu.cn', phone: '13800000016', role: 'user' },
  { username: 'hanxue', nickname: '韩雪', email: 'hanxue@campus.edu.cn', phone: '13800000017', role: 'user' },
  { username: 'tangwei', nickname: '唐维', email: 'tangwei@campus.edu.cn', phone: '13800000018', role: 'user' },
  { username: 'fenglin', nickname: '冯琳', email: 'fenglin@campus.edu.cn', phone: '13800000019', role: 'user' },
  { username: 'dengchao', nickname: '邓超', email: 'dengchao@campus.edu.cn', phone: '13800000020', role: 'user' }
];

const xu_categories = [
  { name: '数码', icon: '/images/item-digital.svg', sortOrder: 1 },
  { name: '书籍', icon: '/images/item-book.svg', sortOrder: 2 },
  { name: '衣物', icon: '/images/item-clothes.svg', sortOrder: 3 },
  { name: '生活用品', icon: '/images/item-life.svg', sortOrder: 4 },
  { name: '运动户外', icon: '/images/item-sport.svg', sortOrder: 5 },
  { name: '其他', icon: '/images/item-other.svg', sortOrder: 6 }
];

const xu_items = [
  { title: '九成新机械键盘 87 键青轴', description: '使用一学期，手感良好，键帽已清洁，附赠拔键器，适合宿舍或自习室使用。', categoryId: 1, conditionLevel: '几乎全新', exchangeType: '低价转让', expectedTags: '键盘,外设,电脑', location: '东区 3 号宿舍楼', distanceKm: 0.4, availableTime: '工作日晚间,周末白天', ownerId: 2, status: 'available', imagePath: '/images/item-digital.svg', createdAtOffsetHours: 6 },
  { title: '罗技无线鼠标 M185', description: '办公学习都很稳，无线接收器齐全，电池仓正常，因换了新鼠标闲置。', categoryId: 1, conditionLevel: '轻微使用', exchangeType: '低价转让', expectedTags: '鼠标,无线,办公', location: '图书馆大厅', distanceKm: 0.8, availableTime: '工作日白天,周末白天', ownerId: 3, status: 'available', imagePath: '/images/item-digital.svg', createdAtOffsetHours: 10 },
  { title: '小米蓝牙音箱', description: '音质清晰，续航约 8 小时，可带到操场或宿舍使用，希望换一本专业书。', categoryId: 1, conditionLevel: '几乎全新', exchangeType: '物物交换', expectedTags: '音箱,蓝牙,音乐', location: '西区 2 号宿舍楼', distanceKm: 1.2, availableTime: '周末晚间', ownerId: 4, status: 'available', imagePath: '/images/item-digital.svg', createdAtOffsetHours: 15 },
  { title: '学长闲置平板电脑', description: '支持网课与电子笔记，屏幕有轻微使用痕迹，可短期借用给需要备考的同学。', categoryId: 1, conditionLevel: '明显使用', exchangeType: '免费借用', expectedTags: '平板,学习,网课', location: '北区 4 号楼', distanceKm: 2.3, availableTime: '工作日晚间,周末白天', ownerId: 5, status: 'matched', imagePath: '/images/item-digital.svg', createdAtOffsetHours: 22 },
  { title: 'Type-C 快充充电器 65W', description: '全新未拆封，支持笔记本与手机快充，多余一个，直接赠送。', categoryId: 1, conditionLevel: '全新', exchangeType: '赠送', expectedTags: '充电器,快充,数码', location: '体育馆门口', distanceKm: 0.6, availableTime: '工作日白天,工作日晚间,周末白天,周末晚间', ownerId: 6, status: 'available', imagePath: '/images/item-digital.svg', createdAtOffsetHours: 28 },
  { title: '罗技 C270 摄像头', description: '线上答辩和网课都能用，画质清晰，自带麦克风，现低价转让。', categoryId: 1, conditionLevel: '轻微使用', exchangeType: '低价转让', expectedTags: '摄像头,网课,直播', location: '东区食堂', distanceKm: 0.9, availableTime: '工作日白天', ownerId: 7, status: 'available', imagePath: '/images/item-digital.svg', createdAtOffsetHours: 34 },
  { title: 'Kindle 电子书阅读器', description: '墨水屏护眼，电池耐用，已恢复出厂设置，想换一台蓝牙耳机。', categoryId: 1, conditionLevel: '几乎全新', exchangeType: '物物交换', expectedTags: 'Kindle,阅读,电子书', location: '图书馆三楼', distanceKm: 1.0, availableTime: '周末白天,周末晚间', ownerId: 8, status: 'available', imagePath: '/images/item-digital.svg', createdAtOffsetHours: 41 },
  { title: '24 寸宿舍显示器', description: '1080P 分辨率，接口齐全，适合外接笔记本学习，毕业前低价出。', categoryId: 1, conditionLevel: '轻微使用', exchangeType: '低价转让', expectedTags: '显示器,宿舍,电脑', location: '南区 5 号楼', distanceKm: 3.5, availableTime: '周末白天', ownerId: 9, status: 'available', imagePath: '/images/item-digital.svg', createdAtOffsetHours: 48 },

  { title: '高等数学辅导讲义（同济第七版）', description: '上学期用过的辅导书，笔记整洁，重点章节有标注，适合大一同学。', categoryId: 2, conditionLevel: '轻微使用', exchangeType: '赠送', expectedTags: '教材,考研,数学', location: '东区教学楼 A 座', distanceKm: 0.5, availableTime: '工作日白天,周末白天', ownerId: 10, status: 'available', imagePath: '/images/item-book.svg', createdAtOffsetHours: 54 },
  { title: '考研英语真题解析 2024', description: '真题完整无缺页，解析详细，附赠作文模板，希望传递给备考的同学。', categoryId: 2, conditionLevel: '几乎全新', exchangeType: '低价转让', expectedTags: '考研,英语,真题', location: '图书馆自习区', distanceKm: 0.7, availableTime: '工作日晚间', ownerId: 11, status: 'available', imagePath: '/images/item-book.svg', createdAtOffsetHours: 61 },
  { title: '《数据结构》教材与习题集', description: '计算机专业核心课教材，带课后习题答案，书脊有磨损但不影响阅读。', categoryId: 2, conditionLevel: '明显使用', exchangeType: '赠送', expectedTags: '教材,计算机,数据结构', location: '信息楼一楼', distanceKm: 1.1, availableTime: '工作日白天,工作日晚间', ownerId: 12, status: 'available', imagePath: '/images/item-book.svg', createdAtOffsetHours: 69 },
  { title: '三体全集（三册）', description: '科幻经典，三册齐全，保存良好，想换其他科幻或推理小说。', categoryId: 2, conditionLevel: '几乎全新', exchangeType: '物物交换', expectedTags: '小说,科幻,三体', location: '西区 6 号宿舍楼', distanceKm: 1.8, availableTime: '周末晚间', ownerId: 13, status: 'available', imagePath: '/images/item-book.svg', createdAtOffsetHours: 76 },
  { title: '大学物理实验报告模板', description: '整理好的实验报告排版模板，含常见数据处理方法，可直接参考。', categoryId: 2, conditionLevel: '全新', exchangeType: '赠送', expectedTags: '物理,实验,模板', location: '实验楼 B 区', distanceKm: 0.6, availableTime: '工作日白天', ownerId: 14, status: 'available', imagePath: '/images/item-book.svg', createdAtOffsetHours: 84 },
  { title: '英语四六级词汇书', description: '按高频顺序编排，附赠听力练习二维码，书页干净。', categoryId: 2, conditionLevel: '轻微使用', exchangeType: '赠送', expectedTags: '英语,四六级,词汇', location: '南区教学楼', distanceKm: 1.4, availableTime: '工作日晚间,周末白天', ownerId: 15, status: 'available', imagePath: '/images/item-book.svg', createdAtOffsetHours: 92 },
  { title: '《人类简史》精装版', description: '精装收藏版，无划线，适合喜欢人文历史的同学，低价转让。', categoryId: 2, conditionLevel: '几乎全新', exchangeType: '低价转让', expectedTags: '历史,人文,精装', location: '图书馆二楼', distanceKm: 0.9, availableTime: '周末白天', ownerId: 16, status: 'available', imagePath: '/images/item-book.svg', createdAtOffsetHours: 101 },
  { title: '线性代数笔记与真题', description: '手写笔记条理清晰，配套历年真题与答案，希望换高数资料。', categoryId: 2, conditionLevel: '轻微使用', exchangeType: '物物交换', expectedTags: '数学,线代,笔记', location: '北区教学楼', distanceKm: 2.0, availableTime: '工作日晚间', ownerId: 17, status: 'available', imagePath: '/images/item-book.svg', createdAtOffsetHours: 110 },

  { title: '冬季加厚羽绒服 L 码', description: '保暖效果好，洗过两次，无破损，适合身高 175 左右的同学。', categoryId: 3, conditionLevel: '几乎全新', exchangeType: '赠送', expectedTags: '羽绒服,冬装,保暖', location: '东区 3 号宿舍楼', distanceKm: 0.3, availableTime: '工作日晚间,周末白天', ownerId: 18, status: 'available', imagePath: '/images/item-clothes.svg', createdAtOffsetHours: 118 },
  { title: '学院风西装外套 M 码', description: '面试和答辩都能穿，版型合身，已干洗，低价转让给需要的同学。', categoryId: 3, conditionLevel: '轻微使用', exchangeType: '低价转让', expectedTags: '西装,面试,正装', location: '西区 1 号宿舍楼', distanceKm: 1.5, availableTime: '周末白天', ownerId: 19, status: 'available', imagePath: '/images/item-clothes.svg', createdAtOffsetHours: 126 },
  { title: '运动卫衣 灰色 XL', description: '薄款运动卫衣，透气舒适，适合跑步和日常穿着，想换一件外套。', categoryId: 3, conditionLevel: '轻微使用', exchangeType: '物物交换', expectedTags: '卫衣,运动,休闲', location: '体育馆更衣室', distanceKm: 0.8, availableTime: '工作日白天,周末白天', ownerId: 20, status: 'available', imagePath: '/images/item-clothes.svg', createdAtOffsetHours: 135 },
  { title: '帆布鞋 42 码', description: '穿着次数不多，鞋底有正常磨损，清洗干净后赠送。', categoryId: 3, conditionLevel: '明显使用', exchangeType: '赠送', expectedTags: '帆布鞋,休闲,鞋子', location: '南区 2 号宿舍楼', distanceKm: 2.6, availableTime: '周末晚间', ownerId: 2, status: 'done', imagePath: '/images/item-clothes.svg', createdAtOffsetHours: 143 },
  { title: '毕业季学士服一套', description: '去年毕业拍照使用，含学士帽与披肩，可免费借给今年毕业的同学。', categoryId: 3, conditionLevel: '几乎全新', exchangeType: '免费借用', expectedTags: '学士服,毕业,拍照', location: '大礼堂门口', distanceKm: 1.0, availableTime: '周末白天,周末晚间', ownerId: 3, status: 'available', imagePath: '/images/item-clothes.svg', createdAtOffsetHours: 152 },
  { title: '针织围巾（米白色）', description: '全新未拆吊牌，米白色百搭，冬天骑车很实用。', categoryId: 3, conditionLevel: '全新', exchangeType: '赠送', expectedTags: '围巾,针织,冬季', location: '北区 7 号宿舍楼', distanceKm: 3.2, availableTime: '工作日晚间', ownerId: 4, status: 'available', imagePath: '/images/item-clothes.svg', createdAtOffsetHours: 160 },

  { title: '宿舍小电煮锅', description: '可煮面、煮粥，功率合规，清洗干净，欢迎同楼同学借用。', categoryId: 4, conditionLevel: '轻微使用', exchangeType: '免费借用', expectedTags: '电煮锅,宿舍,做饭', location: '东区 3 号楼 305', distanceKm: 0.2, availableTime: '工作日晚间,周末白天', ownerId: 5, status: 'available', imagePath: '/images/item-life.svg', createdAtOffsetHours: 168 },
  { title: '折叠晾衣架', description: '可折叠收纳，承重好，宿舍阳台适用，搬家前送出。', categoryId: 4, conditionLevel: '几乎全新', exchangeType: '赠送', expectedTags: '晾衣架,折叠,宿舍', location: '东区 3 号宿舍楼', distanceKm: 0.4, availableTime: '工作日白天,周末白天', ownerId: 6, status: 'available', imagePath: '/images/item-life.svg', createdAtOffsetHours: 175 },
  { title: '护眼 LED 台灯', description: '三档亮度，可充电使用，适合晚自习和宿舍阅读。', categoryId: 4, conditionLevel: '几乎全新', exchangeType: '低价转让', expectedTags: '台灯,护眼,学习', location: '图书馆一楼', distanceKm: 0.9, availableTime: '工作日晚间', ownerId: 7, status: 'available', imagePath: '/images/item-life.svg', createdAtOffsetHours: 183 },
  { title: '收纳箱三件套', description: '全新收纳箱，大小三种规格，可叠放，适合宿舍整理行李。', categoryId: 4, conditionLevel: '全新', exchangeType: '低价转让', expectedTags: '收纳箱,整理,宿舍', location: '西区 4 号宿舍楼', distanceKm: 1.6, availableTime: '周末白天', ownerId: 8, status: 'available', imagePath: '/images/item-life.svg', createdAtOffsetHours: 190 },
  { title: '雨伞收纳架', description: '放在宿舍门口很实用，可同时放四把伞，免费借用或直接拿走。', categoryId: 4, conditionLevel: '轻微使用', exchangeType: '免费借用', expectedTags: '雨伞,收纳,雨天', location: '东区教学楼', distanceKm: 2.1, availableTime: '工作日白天', ownerId: 9, status: 'available', imagePath: '/images/item-life.svg', createdAtOffsetHours: 198 },
  { title: '电热水壶 1.5L', description: '烧水快，自动断电，外壳有轻微划痕，功能完全正常。', categoryId: 4, conditionLevel: '明显使用', exchangeType: '低价转让', expectedTags: '水壶,烧水,宿舍', location: '南区 3 号宿舍楼', distanceKm: 4.2, availableTime: '工作日晚间,周末晚间', ownerId: 10, status: 'available', imagePath: '/images/item-life.svg', createdAtOffsetHours: 205 },

  { title: '羽毛球拍一对', description: '碳素球拍一对，含拍套，适合周末约球，可免费借用。', categoryId: 5, conditionLevel: '轻微使用', exchangeType: '免费借用', expectedTags: '羽毛球,球拍,运动', location: '体育馆羽毛球场', distanceKm: 0.7, availableTime: '周末白天,周末晚间', ownerId: 11, status: 'available', imagePath: '/images/item-sport.svg', createdAtOffsetHours: 212 },
  { title: '篮球（斯伯丁 7 号）', description: '室外场使用过，弹性良好，表皮有磨损，送给爱打球的同学。', categoryId: 5, conditionLevel: '明显使用', exchangeType: '赠送', expectedTags: '篮球,运动,球类', location: '东区篮球场', distanceKm: 0.5, availableTime: '工作日白天,周末白天', ownerId: 12, status: 'available', imagePath: '/images/item-sport.svg', createdAtOffsetHours: 220 },
  { title: '瑜伽垫加厚款', description: '加厚防滑，附收纳背带，想换一根跳绳或拉力带。', categoryId: 5, conditionLevel: '几乎全新', exchangeType: '物物交换', expectedTags: '瑜伽,健身,垫子', location: '东区活动室', distanceKm: 1.3, availableTime: '工作日晚间', ownerId: 13, status: 'available', imagePath: '/images/item-sport.svg', createdAtOffsetHours: 228 },
  { title: '小型家用跑步机', description: '可折叠收纳，最高时速 10km，适合宿舍楼公共区域使用，毕业低价出。', categoryId: 5, conditionLevel: '轻微使用', exchangeType: '低价转让', expectedTags: '跑步机,健身,有氧', location: '北区 8 号宿舍楼', distanceKm: 5.6, availableTime: '周末白天', ownerId: 14, status: 'matched', imagePath: '/images/item-sport.svg', createdAtOffsetHours: 236 },
  { title: '登山背包 40L', description: '户外徒步用背包，背负系统舒适，防雨罩齐全，想换露营装备。', categoryId: 5, conditionLevel: '几乎全新', exchangeType: '物物交换', expectedTags: '登山,背包,户外', location: '西区 5 号宿舍楼', distanceKm: 8.5, availableTime: '周末白天,周末晚间', ownerId: 15, status: 'available', imagePath: '/images/item-sport.svg', createdAtOffsetHours: 244 },
  { title: '跳绳与拉力带套装', description: '全新健身小套装，适合宿舍锻炼，直接赠送。', categoryId: 5, conditionLevel: '全新', exchangeType: '赠送', expectedTags: '跳绳,拉力带,健身', location: '西区操场', distanceKm: 0.6, availableTime: '工作日白天,工作日晚间', ownerId: 16, status: 'available', imagePath: '/images/item-sport.svg', createdAtOffsetHours: 252 },

  { title: '考研专业课资料一箱', description: '专业课笔记、真题与参考书共十余本，打包赠送，希望认真备考的同学领取。', categoryId: 6, conditionLevel: '轻微使用', exchangeType: '赠送', expectedTags: '考研,资料,专业课', location: '图书馆四楼', distanceKm: 1.7, availableTime: '工作日晚间,周末白天', ownerId: 17, status: 'available', imagePath: '/images/item-other.svg', createdAtOffsetHours: 260 },
  { title: '手绘帆布袋', description: '自己手绘的帆布袋，图案独一无二，想换一本手帐或文具。', categoryId: 6, conditionLevel: '全新', exchangeType: '物物交换', expectedTags: '帆布袋,手绘,环保', location: '西门咖啡馆', distanceKm: 2.8, availableTime: '周末白天', ownerId: 18, status: 'available', imagePath: '/images/item-other.svg', createdAtOffsetHours: 268 },
  { title: '小型绿植（多肉）', description: '养了半年的多肉，状态健康，附小花盆，送给喜欢绿植的同学。', categoryId: 6, conditionLevel: '几乎全新', exchangeType: '赠送', expectedTags: '绿植,多肉,装饰', location: '东区 2 号宿舍楼', distanceKm: 0.4, availableTime: '工作日白天', ownerId: 19, status: 'available', imagePath: '/images/item-other.svg', createdAtOffsetHours: 276 },
  { title: '民谣吉他 41 寸', description: '入门练习琴，音准正常，琴弦较新，因毕业低价转让。', categoryId: 6, conditionLevel: '明显使用', exchangeType: '低价转让', expectedTags: '吉他,乐器,民谣', location: '艺术楼排练室', distanceKm: 11.5, availableTime: '周末白天', ownerId: 20, status: 'available', imagePath: '/images/item-other.svg', createdAtOffsetHours: 284 },
  { title: '考试专用文具套装', description: '中性笔、2B 铅笔、橡皮、尺子齐全，全新未使用，赠送。', categoryId: 6, conditionLevel: '全新', exchangeType: '赠送', expectedTags: '文具,考试,中性笔', location: '东区教学楼 B 座', distanceKm: 0.8, availableTime: '工作日白天', ownerId: 2, status: 'available', imagePath: '/images/item-other.svg', createdAtOffsetHours: 292 },
  { title: '闲置通勤自行车', description: '骑行两年，刹车与车灯正常，车胎新换，适合校内代步，低价转让。', categoryId: 6, conditionLevel: '有磨损', exchangeType: '低价转让', expectedTags: '自行车,通勤,代步', location: '宿舍区车棚', distanceKm: 0.3, availableTime: '工作日白天,工作日晚间,周末白天,周末晚间', ownerId: 3, status: 'available', imagePath: '/images/item-other.svg', createdAtOffsetHours: 300 }
];

const xu_matchRecords = [
  { userId: 2, demand: { categoryId: 1, exchangeType: '低价转让', conditionLevel: '几乎全新', distanceKm: 3, availableTime: '工作日晚间', tags: ['键盘', '电脑'] }, resultItemId: 1, score: 92.5, explanation: '机械键盘与需求高度契合：同属数码分类、同为低价转让，距离仅 0.4 公里。成色为几乎全新，与期望一致。建议先在宿舍楼下当面验货，确认轴体手感后再完成交易。', status: 'success', createdAtOffsetHours: 2 },
  { userId: 3, demand: { categoryId: 2, exchangeType: '赠送', conditionLevel: '轻微使用', distanceKm: 2, availableTime: '工作日白天', tags: ['教材', '数学'] }, resultItemId: 9, score: 88.0, explanation: '高数辅导讲义完全符合教材需求，位于东区教学楼，步行可达。笔记整洁，适合基础复习。建议约在午休时间于教学楼一层交接，避免影响上课。', status: 'success', createdAtOffsetHours: 5 },
  { userId: 4, demand: { categoryId: 1, exchangeType: '物物交换', conditionLevel: '几乎全新', distanceKm: 2, availableTime: '周末晚间', tags: ['音箱', '蓝牙'] }, resultItemId: 3, score: 96.0, explanation: '蓝牙音箱在分类、交易方式、成色与时间上均匹配，且标签完全命中。双方都希望周末晚间交换，建议在宿舍楼下人流较多处当面试音并确认换物内容。', status: 'success', createdAtOffsetHours: 9 },
  { userId: 5, demand: { categoryId: 1, exchangeType: '免费借用', conditionLevel: '明显使用', distanceKm: 4, availableTime: '周末白天', tags: ['平板', '网课'] }, resultItemId: 4, score: 90.0, explanation: '平板电脑距离 2.3 公里，可免费借用，适合短期网课与电子笔记。成色为明显使用，建议借用前确认屏幕与电池状况，并约定归还时间。', status: 'success', createdAtOffsetHours: 14 },
  { userId: 6, demand: { categoryId: 1, exchangeType: '赠送', conditionLevel: '全新', distanceKm: 1, availableTime: '工作日白天', tags: ['充电器', '快充'] }, resultItemId: 5, score: 97.5, explanation: '65W 充电器全新未拆封且为赠送，距离不到 1 公里，标签完全命中。建议在体育馆门口当面确认接口规格后再带走，避免与设备不兼容。', status: 'success', createdAtOffsetHours: 20 },
  { userId: 7, demand: { categoryId: 1, exchangeType: '低价转让', conditionLevel: '轻微使用', distanceKm: 2, availableTime: '工作日白天', tags: ['摄像头', '网课'] }, resultItemId: 6, score: 95.0, explanation: '摄像头各项特征与需求基本一致，价格适合学生预算。建议当面测试画质与麦克风，确认驱动可用后再付款。', status: 'success', createdAtOffsetHours: 26 },
  { userId: 8, demand: { categoryId: 1, exchangeType: '物物交换', conditionLevel: '几乎全新', distanceKm: 2, availableTime: '周末白天', tags: ['Kindle', '阅读'] }, resultItemId: 7, score: 93.0, explanation: 'Kindle 成色几乎全新，交易方式与时间均匹配，适合喜欢阅读的同学。建议交换时互相确认设备已退出账号并恢复出厂设置。', status: 'success', createdAtOffsetHours: 31 },
  { userId: 9, demand: { categoryId: 1, exchangeType: '低价转让', conditionLevel: '轻微使用', distanceKm: 5, availableTime: '周末白天', tags: ['显示器', '电脑'] }, resultItemId: 8, score: 86.5, explanation: '显示器距离 3.5 公里，在可接受范围内，价格友好。建议携带笔记本现场测试接口与坏点，搬运时注意保护屏幕。', status: 'success', createdAtOffsetHours: 38 },
  { userId: 10, demand: { categoryId: 4, exchangeType: '免费借用', conditionLevel: '轻微使用', distanceKm: 1, availableTime: '工作日晚间', tags: ['电煮锅', '宿舍'] }, resultItemId: 23, score: 98.0, explanation: '电煮锅就在同楼，距离 0.2 公里，可免费借用，时间完全匹配。建议借用前阅读宿舍用电规定，使用后及时清洁归还。', status: 'success', createdAtOffsetHours: 44 },
  { userId: 11, demand: { categoryId: 2, exchangeType: '低价转让', conditionLevel: '几乎全新', distanceKm: 1, availableTime: '工作日晚间', tags: ['考研', '英语'] }, resultItemId: 10, score: 94.0, explanation: '考研英语真题解析几乎全新，且为低价转让，与需求高度一致。建议约在图书馆自习区交接，顺便确认是否为最新年份版本。', status: 'success', createdAtOffsetHours: 50 },
  { userId: 12, demand: { categoryId: 2, exchangeType: '赠送', conditionLevel: '明显使用', distanceKm: 2, availableTime: '工作日白天', tags: ['教材', '计算机'] }, resultItemId: 11, score: 91.0, explanation: '数据结构教材为赠送，适合预算有限的同学，成色虽有磨损但内容完整。建议取书时翻看缺页情况，并确认习题答案是否齐全。', status: 'success', createdAtOffsetHours: 57 },
  { userId: 13, demand: { categoryId: 2, exchangeType: '物物交换', conditionLevel: '几乎全新', distanceKm: 3, availableTime: '周末晚间', tags: ['小说', '科幻'] }, resultItemId: 12, score: 89.5, explanation: '三体全集几乎全新，可物物交换，周末晚间时间匹配。建议提前沟通想交换的书目，避免双方期待不一致。', status: 'success', createdAtOffsetHours: 63 },
  { userId: 14, demand: { categoryId: 2, exchangeType: '赠送', conditionLevel: '全新', distanceKm: 1, availableTime: '工作日白天', tags: ['物理', '实验'] }, resultItemId: 13, score: 96.5, explanation: '物理实验报告模板全新且免费赠送，距离仅 0.6 公里，非常适合课程使用。建议在教学楼当面领取，注意核对模板版本与课程要求。', status: 'success', createdAtOffsetHours: 70 },
  { userId: 15, demand: { categoryId: 2, exchangeType: '赠送', conditionLevel: '轻微使用', distanceKm: 3, availableTime: '周末白天', tags: ['英语', '四六级'] }, resultItemId: 14, score: 87.0, explanation: '四六级词汇书为赠送，与英语备考需求一致，距离 1.4 公里，部分时间重叠。建议在周末白天于南区教学楼见面，确认书页完整。', status: 'success', createdAtOffsetHours: 77 },
  { userId: 16, demand: { categoryId: 2, exchangeType: '低价转让', conditionLevel: '几乎全新', distanceKm: 2, availableTime: '周末白天', tags: ['历史', '人文'] }, resultItemId: 15, score: 93.5, explanation: '人类简史精装版几乎全新，价格合适，周末白天可取。建议现场检查书脊与内页，避免运输磕碰。', status: 'success', createdAtOffsetHours: 85 },
  { userId: 17, demand: { categoryId: 2, exchangeType: '物物交换', conditionLevel: '轻微使用', distanceKm: 3, availableTime: '工作日晚间', tags: ['数学', '笔记'] }, resultItemId: 16, score: 90.5, explanation: '线代笔记与真题可物物交换，工作日晚间方便见面。建议提前约定交换资料清单，并各自拍照留底。', status: 'success', createdAtOffsetHours: 91 },
  { userId: 18, demand: { categoryId: 3, exchangeType: '赠送', conditionLevel: '几乎全新', distanceKm: 1, availableTime: '周末白天', tags: ['羽绒服', '冬装'] }, resultItemId: 17, score: 94.5, explanation: '羽绒服几乎全新且免费赠送，距离仅 0.3 公里，适合冬季保暖。建议试穿确认尺码后再收取，保持衣物整洁。', status: 'success', createdAtOffsetHours: 100 },
  { userId: 19, demand: { categoryId: 5, exchangeType: '免费借用', conditionLevel: '轻微使用', distanceKm: 1, availableTime: '周末白天', tags: ['羽毛球', '运动'] }, resultItemId: 29, score: 92.0, explanation: '羽毛球拍可免费借用，周末白天时间匹配，距离 0.7 公里。建议借用时检查拍线张力与拍套完整性，并约定归还日期。', status: 'success', createdAtOffsetHours: 110 },
  { userId: 20, demand: { categoryId: 5, exchangeType: '赠送', conditionLevel: '明显使用', distanceKm: 1, availableTime: '周末白天', tags: ['篮球', '球类'] }, resultItemId: 30, score: 88.5, explanation: '篮球为赠送且适合室外使用，距离篮球场很近。成色有明显使用痕迹但弹性正常，建议当面拍几下确认手感。', status: 'success', createdAtOffsetHours: 120 },
  { userId: 2, demand: { categoryId: 4, exchangeType: '低价转让', conditionLevel: '几乎全新', distanceKm: 2, availableTime: '工作日晚间', tags: ['台灯', '学习'] }, resultItemId: 25, score: 95.5, explanation: '护眼台灯几乎全新，距离不足 1 公里，适合晚自习使用。建议当面测试三档亮度与充电功能，确认无频闪后再交易。', status: 'success', createdAtOffsetHours: 132 }
];

const xu_favoriteRecords = [
  { userId: 2, itemId: 3, createdAtOffsetHours: 4 },
  { userId: 2, itemId: 7, createdAtOffsetHours: 8 },
  { userId: 3, itemId: 1, createdAtOffsetHours: 12 },
  { userId: 3, itemId: 9, createdAtOffsetHours: 18 },
  { userId: 4, itemId: 13, createdAtOffsetHours: 24 },
  { userId: 4, itemId: 25, createdAtOffsetHours: 30 },
  { userId: 5, itemId: 2, createdAtOffsetHours: 36 },
  { userId: 5, itemId: 29, createdAtOffsetHours: 42 },
  { userId: 6, itemId: 5, createdAtOffsetHours: 48 },
  { userId: 6, itemId: 17, createdAtOffsetHours: 54 },
  { userId: 7, itemId: 6, createdAtOffsetHours: 60 },
  { userId: 7, itemId: 23, createdAtOffsetHours: 66 },
  { userId: 8, itemId: 12, createdAtOffsetHours: 72 },
  { userId: 8, itemId: 31, createdAtOffsetHours: 78 },
  { userId: 9, itemId: 8, createdAtOffsetHours: 84 },
  { userId: 9, itemId: 35, createdAtOffsetHours: 90 },
  { userId: 10, itemId: 10, createdAtOffsetHours: 96 },
  { userId: 11, itemId: 11, createdAtOffsetHours: 102 },
  { userId: 12, itemId: 14, createdAtOffsetHours: 108 },
  { userId: 13, itemId: 15, createdAtOffsetHours: 114 }
];

/**
 * 转义 SQL 字符串字面量
 * @param {string|number} xu_value 原始值
 * @returns {string}
 */
function xu_escapeSql(xu_value) {
  if (xu_value === null || xu_value === undefined) {
    return 'NULL';
  }
  if (typeof xu_value === 'number') {
    return String(xu_value);
  }
  const xu_text = String(xu_value).replace(/\\/g, '\\\\').replace(/'/g, "''");
  return "'" + xu_text + "'";
}

/**
 * 生成全部种子 INSERT 语句（按外键执行顺序）
 * @param {string} xu_adminHash 管理员密码哈希
 * @param {string} xu_userHash 普通用户密码哈希
 * @returns {string[]}
 */
function xu_buildSeedStatements(xu_adminHash, xu_userHash) {
  const xu_statements = [];

  xu_users.forEach(function (xu_user, xu_index) {
    xu_statements.push(
      'INSERT INTO xu_user (username, password_hash, nickname, email, phone, role, avatar, status, created_at) VALUES (' +
      [
        xu_escapeSql(xu_user.username),
        xu_escapeSql(xu_user.role === 'admin' ? xu_adminHash : xu_userHash),
        xu_escapeSql(xu_user.nickname),
        xu_escapeSql(xu_user.email),
        xu_escapeSql(xu_user.phone),
        xu_escapeSql(xu_user.role),
        xu_escapeSql(''),
        1,
        'DATE_SUB(NOW(), INTERVAL ' + (30 - xu_index) + ' DAY)'
      ].join(', ') +
      ');'
    );
  });

  xu_categories.forEach(function (xu_category) {
    xu_statements.push(
      'INSERT INTO xu_category (name, icon, sort_order, created_at) VALUES (' +
      [
        xu_escapeSql(xu_category.name),
        xu_escapeSql(xu_category.icon),
        xu_category.sortOrder,
        'DATE_SUB(NOW(), INTERVAL 30 DAY)'
      ].join(', ') +
      ');'
    );
  });

  xu_items.forEach(function (xu_item) {
    xu_statements.push(
      'INSERT INTO xu_item (title, description, category_id, condition_level, exchange_type, expected_tags, location, distance_km, available_time, owner_id, status, image_path, created_at) VALUES (' +
      [
        xu_escapeSql(xu_item.title),
        xu_escapeSql(xu_item.description),
        xu_item.categoryId,
        xu_escapeSql(xu_item.conditionLevel),
        xu_escapeSql(xu_item.exchangeType),
        xu_escapeSql(xu_item.expectedTags),
        xu_escapeSql(xu_item.location),
        xu_item.distanceKm,
        xu_escapeSql(xu_item.availableTime),
        xu_item.ownerId,
        xu_escapeSql(xu_item.status),
        xu_escapeSql(xu_item.imagePath),
        'DATE_SUB(NOW(), INTERVAL ' + xu_item.createdAtOffsetHours + ' HOUR)'
      ].join(', ') +
      ');'
    );
  });

  xu_matchRecords.forEach(function (xu_record) {
    xu_statements.push(
      'INSERT INTO xu_match_record (user_id, demand_features_json, result_item_id, match_score, llm_explanation, status, created_at) VALUES (' +
      [
        xu_record.userId,
        xu_escapeSql(JSON.stringify(xu_record.demand)),
        xu_record.resultItemId,
        xu_record.score,
        xu_escapeSql(xu_record.explanation),
        xu_escapeSql(xu_record.status),
        'DATE_SUB(NOW(), INTERVAL ' + xu_record.createdAtOffsetHours + ' HOUR)'
      ].join(', ') +
      ');'
    );
  });

  xu_favoriteRecords.forEach(function (xu_favorite) {
    xu_statements.push(
      'INSERT INTO xu_favorite (user_id, item_id, created_at) VALUES (' +
      [
        xu_favorite.userId,
        xu_favorite.itemId,
        'DATE_SUB(NOW(), INTERVAL ' + xu_favorite.createdAtOffsetHours + ' HOUR)'
      ].join(', ') +
      ');'
    );
  });

  return xu_statements;
}

module.exports = {
  xu_users: xu_users,
  xu_categories: xu_categories,
  xu_items: xu_items,
  xu_matchRecords: xu_matchRecords,
  xu_favoriteRecords: xu_favoriteRecords,
  xu_buildSeedStatements: xu_buildSeedStatements,
  xu_escapeSql: xu_escapeSql
};
