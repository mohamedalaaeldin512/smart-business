const express = require('express');
const router = express.Router();
const { createRegistration } = require('../controllers/registrationController');
const { uploadFields } = require('../middleware/upload');
const { registrationRules, validate } = require('../middleware/validate');
const { registerLimiter } = require('../middleware/rateLimit');

router.post('/', registerLimiter, uploadFields, registrationRules, validate, createRegistration);

module.exports = router;
