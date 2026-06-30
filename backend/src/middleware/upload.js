const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const UPLOAD_ROOT = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(UPLOAD_ROOT)) fs.mkdirSync(UPLOAD_ROOT, { recursive: true });

const ALLOWED_IMAGE = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_DOC = [...ALLOWED_IMAGE, 'application/pdf'];
const ALLOWED_VIDEO = ['video/mp4', 'video/quicktime', 'video/webm'];

const FIELD_RULES = {
  profile_photo: { max: 1, types: ALLOWED_IMAGE },
  company_logo: { max: 1, types: ALLOWED_IMAGE },
  gallery_photos: { max: Number(process.env.MAX_GALLERY_PHOTOS) || 20, types: ALLOWED_IMAGE },
  intro_video: { max: 1, types: ALLOWED_VIDEO },
  passport_id: { max: 1, types: ALLOWED_DOC },
  tourism_license: { max: 1, types: ALLOWED_DOC },
  commercial_register: { max: 1, types: ALLOWED_DOC },
  tax_card: { max: 1, types: ALLOWED_DOC },
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // كل طلب يحصل على مجلد فرعي مؤقت بمعرف عشوائي آمن
    if (!req.uploadFolder) {
      req.uploadFolder = crypto.randomUUID();
      fs.mkdirSync(path.join(UPLOAD_ROOT, req.uploadFolder), { recursive: true });
    }
    cb(null, path.join(UPLOAD_ROOT, req.uploadFolder));
  },
  filename: (req, file, cb) => {
    const safeExt = path.extname(file.originalname).toLowerCase().replace(/[^a-z0-9.]/g, '');
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
    cb(null, unique);
  },
});

function fileFilter(req, file, cb) {
  const rule = FIELD_RULES[file.fieldname];
  if (!rule) return cb(new Error('حقل ملف غير معروف: ' + file.fieldname));
  if (!rule.types.includes(file.mimetype)) {
    return cb(new Error(`نوع الملف غير مسموح لحقل ${file.fieldname}`));
  }
  cb(null, true);
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: (Number(process.env.MAX_FILE_SIZE_MB) || 10) * 1024 * 1024,
  },
});

// تحديد الحقول المسموحة دفعة واحدة
const uploadFields = upload.fields(
  Object.keys(FIELD_RULES).map((name) => ({ name, maxCount: FIELD_RULES[name].max }))
);

module.exports = { uploadFields, UPLOAD_ROOT };
