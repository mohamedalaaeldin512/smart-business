const { body, validationResult } = require('express-validator');

const ACTIVITY_TYPES = ['tour_guide', 'tour_company', 'tourist_site', 'transport_company', 'hotel', 'other'];

const registrationRules = [
  body('full_name').trim().notEmpty().withMessage('الاسم الكامل مطلوب').isLength({ max: 150 }),
  body('activity_type').isIn(ACTIVITY_TYPES).withMessage('نوع النشاط غير صالح'),
  body('phone').trim().notEmpty().withMessage('رقم الهاتف مطلوب').isLength({ max: 30 }),
  body('email').trim().isEmail().withMessage('البريد الإلكتروني غير صالح').normalizeEmail(),
  body('whatsapp').optional({ checkFalsy: true }).isLength({ max: 30 }),
  body('business_name').optional({ checkFalsy: true }).isLength({ max: 150 }),
  body('service_name').optional({ checkFalsy: true }).isLength({ max: 200 }),
  body('google_maps_url').optional({ checkFalsy: true }).isURL().withMessage('رابط خرائط Google غير صالح'),
  body('price_per_person').optional({ checkFalsy: true }).isFloat({ min: 0 }),
  body('price_per_group').optional({ checkFalsy: true }).isFloat({ min: 0 }),
  body('min_people').optional({ checkFalsy: true }).isInt({ min: 1 }),
  body('max_people').optional({ checkFalsy: true }).isInt({ min: 1 }),
];

function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({ success: false, message: 'بيانات غير صالحة', errors: errors.array() });
  }
  next();
}

module.exports = { registrationRules, validate, ACTIVITY_TYPES };
