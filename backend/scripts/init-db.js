// 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash

'use strict';

/**
 * 数据库初始化脚本：可重复执行
 * 1. 读取 sql/schema.sql，DROP 并重建数据库与全部表
 * 2. 使用 bcrypt 生成密码哈希并写入种子数据
 * 3. 统计各表行数验证
 * 4. 导出根目录 xu_database.sql，并追加记录到 xu_database.md
 */

const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const xu_seed = require('../seed/xu_seed_data');

const xu_backendDir = path.join(__dirname, '..');
const xu_projectDir = path.join(xu_backendDir, '..');
const xu_schemaPath = path.join(xu_backendDir, 'sql', 'schema.sql');
const xu_exportSqlPath = path.join(xu_projectDir, 'xu_database.sql');
const xu_databaseMdPath = path.join(xu_projectDir, 'xu_database.md');

/**
 * 当前时间字符串（用于记录文件）
 * @returns {string}
 */
function xu_nowText() {
  const xu_date = new Date();
  const xu_pad = function (xu_value) {
    return String(xu_value).padStart(2, '0');
  };
  return xu_date.getFullYear() + '-' + xu_pad(xu_date.getMonth() + 1) + '-' + xu_pad(xu_date.getDate()) +
    ' ' + xu_pad(xu_date.getHours()) + ':' + xu_pad(xu_date.getMinutes()) + ':' + xu_pad(xu_date.getSeconds());
}

/**
 * 主流程
 */
async function xu_main() {
  const xu_schemaSql = fs.readFileSync(xu_schemaPath, 'utf8');

  const xu_connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4',
    allowPublicKeyRetrieval: true
  });

  try {
    console.log('[xu_init_db] 开始重建数据库：' + (process.env.DB_NAME || 'xu_campus_help'));

    await xu_connection.query(xu_schemaSql);
    console.log('[xu_init_db] 数据库与表结构创建完成');

    const xu_adminHash = bcrypt.hashSync('admin123', 10);
    const xu_userHash = bcrypt.hashSync('123456', 10);
    const xu_statements = xu_seed.xu_buildSeedStatements(xu_adminHash, xu_userHash);

    for (const xu_statement of xu_statements) {
      await xu_connection.query(xu_statement);
    }
    console.log('[xu_init_db] 种子数据写入完成，共 ' + xu_statements.length + ' 条 INSERT 语句');

    const xu_tables = ['xu_user', 'xu_category', 'xu_item', 'xu_match_record', 'xu_favorite'];
    const xu_counts = {};
    for (const xu_table of xu_tables) {
      const [xu_rows] = await xu_connection.query('SELECT COUNT(*) AS xu_count FROM ' + xu_table);
      xu_counts[xu_table] = Number(xu_rows[0].xu_count);
      console.log('[xu_init_db] ' + xu_table + ' 行数：' + xu_counts[xu_table]);
    }

    const xu_exportContent =
      '-- 姓名：徐梓轩 | 学号：24001011020 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash\n' +
      '-- 校园物品互助平台数据库导出文件（结构与测试数据）\n' +
      '-- 生成时间：' + xu_nowText() + '\n\n' +
      xu_schemaSql.trim() + '\n\n' +
      xu_statements.join('\n') + '\n';
    fs.writeFileSync(xu_exportSqlPath, xu_exportContent, 'utf8');
    console.log('[xu_init_db] 已导出 SQL 文件：' + xu_exportSqlPath);

    const xu_mdSection =
      '\n## ' + xu_nowText() + ' | 初始化校园互助平台数据库\n\n' +
      '执行说明：重建数据库 `xu_campus_help`，创建 5 张表并写入种子数据（用户 20、分类 6、物品 40、匹配记录 20、收藏 20），' +
      '密码使用 bcrypt 加密（普通用户 123456，管理员 admin123）。\n\n' +
      '各表行数：' + xu_tables.map(function (xu_table) {
        return xu_table + '=' + xu_counts[xu_table];
      }).join('，') + '。\n\n' +
      '完整 SQL（按执行顺序：建库建表 -> 用户 -> 分类 -> 物品 -> 匹配记录 -> 收藏）：\n\n' +
      '```sql\n' + xu_schemaSql.trim() + '\n\n' + xu_statements.join('\n') + '\n```\n';
    fs.appendFileSync(xu_databaseMdPath, xu_mdSection, 'utf8');
    console.log('[xu_init_db] 已追加记录到：' + xu_databaseMdPath);
    console.log('[xu_init_db] 初始化成功');
  } finally {
    await xu_connection.end();
  }
}

xu_main().catch(function (xu_error) {
  console.error('[xu_init_db] 初始化失败：' + (xu_error && xu_error.stack ? xu_error.stack : xu_error));
  process.exitCode = 1;
});
