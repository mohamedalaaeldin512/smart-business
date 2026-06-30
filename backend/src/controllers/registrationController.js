const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const { sendMail, newRegistrationAdminTemplate, confirmationClientTemplate } = require('../config/email');

const FILE_FIELD_TO_TYPE = {
  profile_photo: 'profile_photo',
  company_logo: 'company_logo',
  gallery_photos: 'gallery_photo',
  intro_video: 'intro_video',
  passport_id: 'passport_id',
  tourism_license: 'tourism_license',
  commercial_register: 'commercial_register',
  tax_card: 'tax_card',
};

async function createRegistration(req, res) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const b = req.body;
    const languages = Array.isArray(b.languages)
      ? b.languages
      : (b.languages ? String(b.languages).split(',').map((s) => s.trim()).filter(Boolean) : []);

    const insertQuery = `
      INSERT INTO registrations (
        full_name, business_name, activity_type, phone, whatsapp, email,
        service_name, description, city, country, address, google_maps_url,
        trip_duration, price_per_person, price_per_group, min_people, max_people,
        languages, included_services, excluded_services, cancellation_policy
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
      RETURNING *;
    `;
    const values = [
      b.full_name, b.business_name || null, b.activity_type, b.phone, b.whatsapp || null, b.email,
      b.service_name || null, b.description || null, b.city || null, b.country || null,
      b.address || null, b.google_maps_url || null,
      b.trip_duration || null, b.price_per_person || null, b.price_per_group || null,
      b.min_people || null, b.max_people || null,
      languages, b.included_services || null, b.excluded_services || null, b.cancellation_policy || null,
    ];

    const { rows } = await client.query(insertQuery, values);
    const registration = rows[0];

    // حفظ الملفات المرفوعة في قاعدة البيانات
    const files = req.files || {};
    for (const fieldName of Object.keys(files)) {
      const fileType = FILE_FIELD_TO_TYPE[fieldName];
      for (const f of files[fieldName]) {
        const relativePath = path.join(req.uploadFolder, f.filename);
        await client.query(
          `INSERT INTO registration_files (registration_id, file_type, file_path, original_name, mime_type, size_bytes)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [registration.id, fileType, relativePath, f.originalname, f.mimetype, f.size]
        );
      }
    }

    // إشعار داخل لوحة التحكم
    await client.query(
      `INSERT INTO notifications (registration_id, message) VALUES ($1, $2)`,
      [registration.id, `طلب تسجيل جديد من ${registration.full_name} (#${registration.request_number})`]
    );

    await client.query('COMMIT');

    // إرسال الإيميلات (لا توقف الاستجابة في حال الفشل)
    if (process.env.ADMIN_NOTIFY_EMAIL) {
      sendMail({
        to: process.env.ADMIN_NOTIFY_EMAIL,
        subject: `طلب تسجيل جديد #${registration.request_number}`,
        html: newRegistrationAdminTemplate(registration),
      });
    }
    sendMail({
      to: registration.email,
      subject: 'تم استلام طلبك - SmaRt Business',
      html: confirmationClientTemplate(registration),
    });

    res.status(201).json({
      success: true,
      message: 'تم إرسال طلبك بنجاح، سيتم التواصل معك قريباً',
      data: { id: registration.id, request_number: registration.request_number },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ success: false, message: 'حدث خطأ أثناء إرسال الطلب' });
  } finally {
    client.release();
  }
}

module.exports = { createRegistration };
