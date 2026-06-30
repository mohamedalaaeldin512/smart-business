require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

async function migrate() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '..', '..', 'migrations', '001_init.sql'), 'utf8');
    await pool.query(sql);
    console.log('✅ تم تنفيذ الـ Migration بنجاح - تم إنشاء جميع الجداول');
  } catch (err) {
    console.error('❌ فشل تنفيذ الـ Migration:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

migrate();
