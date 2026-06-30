require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');

const { generalLimiter } = require('./middleware/rateLimit');
const authRoutes = require('./routes/authRoutes');
const registrationRoutes = require('./routes/registrationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// ===== الأمان =====
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  })
);
app.use(compression());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);

// ===== الملفات المرفوعة (محمية - راجع ملاحظة الأمان في README) =====
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ===== المسارات =====
app.use('/api/auth', authRoutes);
app.use('/api/register', registrationRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => res.json({ success: true, message: 'SmaRt Business API يعمل بنجاح' }));

// ===== معالجة الأخطاء =====
app.use((req, res) => res.status(404).json({ success: false, message: 'المسار غير موجود' }));

app.use((err, req, res, next) => {
  console.error(err);
  if (err.message && err.message.includes('نوع الملف')) {
    return res.status(400).json({ success: false, message: err.message });
  }
  res.status(500).json({ success: false, message: 'حدث خطأ داخلي في الخادم' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 SmaRt Business API يعمل على المنفذ ${PORT}`);
});
