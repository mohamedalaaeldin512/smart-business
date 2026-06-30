const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'غير مصرح - الرجاء تسجيل الدخول' });
  }
  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'الجلسة منتهية أو غير صالحة' });
  }
}

function requireSuperAdmin(req, res, next) {
  if (req.admin?.role !== 'super_admin') {
    return res.status(403).json({ success: false, message: 'هذه الصلاحية لمدير النظام فقط' });
  }
  next();
}

module.exports = { authenticate, requireSuperAdmin };
