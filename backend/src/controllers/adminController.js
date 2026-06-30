const pool = require('../config/db');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

// ============ الإحصائيات ============
async function getStats(req, res) {
  try {
    const total = await pool.query('SELECT COUNT(*) FROM registrations');
    const guides = await pool.query("SELECT COUNT(*) FROM registrations WHERE activity_type = 'tour_guide'");
    const companies = await pool.query("SELECT COUNT(*) FROM registrations WHERE activity_type = 'tour_company'");
    const sites = await pool.query("SELECT COUNT(*) FROM registrations WHERE activity_type = 'tourist_site'");
    const pending = await pool.query("SELECT COUNT(*) FROM registrations WHERE status = 'pending'");

    res.json({
      success: true,
      data: {
        total_requests: Number(total.rows[0].count),
        total_guides: Number(guides.rows[0].count),
        total_companies: Number(companies.rows[0].count),
        total_sites: Number(sites.rows[0].count),
        new_requests: Number(pending.rows[0].count),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
  }
}

// ============ قائمة الطلبات (بحث / فلترة / صفحات) ============
async function listRegistrations(req, res) {
  try {
    const { search = '', activity_type, status, page = 1, limit = 20 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    const conditions = [];
    const values = [];
    let idx = 1;

    if (search) {
      conditions.push(`(full_name ILIKE $${idx} OR business_name ILIKE $${idx} OR email ILIKE $${idx} OR phone ILIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }
    if (activity_type) {
      conditions.push(`activity_type = $${idx}`);
      values.push(activity_type);
      idx++;
    }
    if (status) {
      conditions.push(`status = $${idx}`);
      values.push(status);
      idx++;
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(`SELECT COUNT(*) FROM registrations ${whereClause}`, values);
    const dataResult = await pool.query(
      `SELECT id, request_number, full_name, business_name, activity_type, phone, email, status, created_at
       FROM registrations ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...values, Number(limit), offset]
    );

    res.json({
      success: true,
      data: dataResult.rows,
      pagination: {
        total: Number(countResult.rows[0].count),
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(Number(countResult.rows[0].count) / Number(limit)),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
  }
}

// ============ تفاصيل طلب واحد ============
async function getRegistration(req, res) {
  try {
    const { id } = req.params;
    const reg = await pool.query('SELECT * FROM registrations WHERE id = $1', [id]);
    if (!reg.rows[0]) return res.status(404).json({ success: false, message: 'الطلب غير موجود' });

    const files = await pool.query(
      'SELECT id, file_type, file_path, original_name, mime_type, size_bytes FROM registration_files WHERE registration_id = $1',
      [id]
    );

    res.json({ success: true, data: { ...reg.rows[0], files: files.rows } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
  }
}

// ============ تعديل طلب ============
async function updateRegistration(req, res) {
  try {
    const { id } = req.params;
    const allowedFields = [
      'full_name', 'business_name', 'activity_type', 'phone', 'whatsapp', 'email',
      'service_name', 'description', 'city', 'country', 'address', 'google_maps_url',
      'trip_duration', 'price_per_person', 'price_per_group', 'min_people', 'max_people',
      'included_services', 'excluded_services', 'cancellation_policy', 'status',
    ];

    const sets = [];
    const values = [];
    let idx = 1;
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        sets.push(`${field} = $${idx}`);
        values.push(req.body[field]);
        idx++;
      }
    }
    if (!sets.length) return res.status(400).json({ success: false, message: 'لا توجد بيانات للتحديث' });

    values.push(id);
    const { rows } = await pool.query(
      `UPDATE registrations SET ${sets.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    if (!rows[0]) return res.status(404).json({ success: false, message: 'الطلب غير موجود' });

    res.json({ success: true, message: 'تم تحديث الطلب بنجاح', data: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
  }
}

// ============ حذف طلب ============
async function deleteRegistration(req, res) {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('DELETE FROM registrations WHERE id = $1 RETURNING id', [id]);
    if (!rows[0]) return res.status(404).json({ success: false, message: 'الطلب غير موجود' });
    res.json({ success: true, message: 'تم حذف الطلب بنجاح' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
  }
}

// ============ تصدير Excel ============
async function exportExcel(req, res) {
  try {
    const { rows } = await pool.query('SELECT * FROM registrations ORDER BY created_at DESC');

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('الطلبات');
    sheet.views = [{ rightToLeft: true }];

    sheet.columns = [
      { header: 'رقم الطلب', key: 'request_number', width: 12 },
      { header: 'الاسم الكامل', key: 'full_name', width: 25 },
      { header: 'النشاط', key: 'activity_type', width: 18 },
      { header: 'الهاتف', key: 'phone', width: 18 },
      { header: 'البريد الإلكتروني', key: 'email', width: 25 },
      { header: 'المدينة', key: 'city', width: 15 },
      { header: 'الحالة', key: 'status', width: 15 },
      { header: 'تاريخ التسجيل', key: 'created_at', width: 20 },
    ];
    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF111111' } };

    rows.forEach((r) => sheet.addRow(r));

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="smart-business-registrations.xlsx"');
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ أثناء التصدير' });
  }
}

// ============ تصدير / طباعة PDF لطلب واحد ============
async function exportPdf(req, res) {
  try {
    const { id } = req.params;
    const { rows } = await pool.query('SELECT * FROM registrations WHERE id = $1', [id]);
    const reg = rows[0];
    if (!reg) return res.status(404).json({ success: false, message: 'الطلب غير موجود' });

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="registration-${reg.request_number}.pdf"`);
    doc.pipe(res);

    doc.fontSize(20).fillColor('#D4AF37').text('SmaRt Business', { align: 'center' });
    doc.moveDown();
    doc.fontSize(14).fillColor('#111111').text(`تفاصيل الطلب رقم: ${reg.request_number}`, { align: 'center' });
    doc.moveDown();

    const fields = [
      ['الاسم الكامل', reg.full_name],
      ['اسم النشاط', reg.business_name],
      ['نوع النشاط', reg.activity_type],
      ['الهاتف', reg.phone],
      ['واتساب', reg.whatsapp],
      ['البريد الإلكتروني', reg.email],
      ['المدينة', reg.city],
      ['الدولة', reg.country],
      ['الحالة', reg.status],
      ['تاريخ التسجيل', new Date(reg.created_at).toLocaleString('ar-EG')],
    ];

    fields.forEach(([label, value]) => {
      doc.fontSize(11).fillColor('#111111').text(`${label}: ${value || '-'}`, { align: 'right' });
      doc.moveDown(0.3);
    });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ أثناء إنشاء PDF' });
  }
}

// ============ الإشعارات ============
async function getNotifications(req, res) {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
  }
}

async function markNotificationRead(req, res) {
  try {
    const { id } = req.params;
    await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ في الخادم' });
  }
}

module.exports = {
  getStats,
  listRegistrations,
  getRegistration,
  updateRegistration,
  deleteRegistration,
  exportExcel,
  exportPdf,
  getNotifications,
  markNotificationRead,
};
