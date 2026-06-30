const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate); // كل مسارات لوحة التحكم تتطلب تسجيل دخول

router.get('/stats', ctrl.getStats);
router.get('/registrations', ctrl.listRegistrations);
router.get('/registrations/export/excel', ctrl.exportExcel);
router.get('/registrations/:id', ctrl.getRegistration);
router.put('/registrations/:id', ctrl.updateRegistration);
router.delete('/registrations/:id', ctrl.deleteRegistration);
router.get('/registrations/:id/export/pdf', ctrl.exportPdf);

router.get('/notifications', ctrl.getNotifications);
router.put('/notifications/:id/read', ctrl.markNotificationRead);

module.exports = router;
