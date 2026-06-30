require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function seedAdmin() {
  try {
    const name = process.env.SEED_ADMIN_NAME || 'Super Admin';
    const email = process.env.SEED_ADMIN_EMAIL;
    const password = process.env.SEED_ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error('الرجاء تعيين SEED_ADMIN_EMAIL و SEED_ADMIN_PASSWORD في ملف .env');
    }

    const existing = await pool.query('SELECT id FROM admins WHERE email = $1', [email]);
    if (existing.rows[0]) {
      console.log('ℹ️  يوجد مشرف بهذا البريد الإلكتروني مسبقاً');
      return;
    }

    const hash = await bcrypt.hash(password, 12);
    await pool.query(
      `INSERT INTO admins (full_name, email, password_hash, role) VALUES ($1,$2,$3,'super_admin')`,
      [name, email, hash]
    );

    console.log('✅ تم إنشاء حساب المشرف الرئيسي بنجاح');
    console.log(`   البريد: ${email}`);
    console.log('   ⚠️  قم بتغيير كلمة المرور فوراً بعد أول تسجيل دخول');
  } catch (err) {
    console.error('❌ فشل إنشاء حساب المشرف:', err.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedAdmin();
