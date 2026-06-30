const rateLimit = require('express-rate-limit');

// حد عام لكل الـ API
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 دقيقة
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'تم تجاوز عدد الطلبات المسموح، حاول لاحقاً' },
});

// حد صارم لتسجيل الدخول لمنع Brute force
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'محاولات تسجيل دخول كثيرة، حاول بعد قليل' },
});

// حد لإرسال نموذج التسجيل (منع السبام)
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // ساعة
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'تم تجاوز عدد محاولات التسجيل المسموح' },
});

module.exports = { generalLimiter, loginLimiter, registerLimiter };
