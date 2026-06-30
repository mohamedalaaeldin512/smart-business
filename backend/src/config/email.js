const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

async function sendMail({ to, subject, html }) {
  if (!process.env.SMTP_USER) {
    console.warn('⚠️  لم يتم إعداد SMTP — تم تجاهل إرسال البريد:', subject);
    return;
  }
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error('فشل إرسال البريد الإلكتروني:', err.message);
  }
}

function newRegistrationAdminTemplate(reg) {
  return `
    <div dir="rtl" style="font-family:Arial,sans-serif">
      <h2 style="color:#D4AF37">طلب تسجيل جديد - SmaRt Business</h2>
      <p><b>رقم الطلب:</b> ${reg.request_number}</p>
      <p><b>الاسم:</b> ${reg.full_name}</p>
      <p><b>النشاط:</b> ${reg.activity_type}</p>
      <p><b>الهاتف:</b> ${reg.phone}</p>
      <p><b>البريد الإلكتروني:</b> ${reg.email}</p>
    </div>`;
}

function confirmationClientTemplate(reg) {
  return `
    <div dir="rtl" style="font-family:Arial,sans-serif">
      <h2 style="color:#D4AF37">شكراً لتسجيلك في SmaRt Business</h2>
      <p>عزيزي/عزيزتي ${reg.full_name}،</p>
      <p>تم استلام طلبك رقم <b>${reg.request_number}</b> بنجاح، وسيقوم فريقنا بمراجعته والتواصل معك قريباً.</p>
      <p style="color:#111">فريق SmaRt Business</p>
    </div>`;
}

module.exports = { sendMail, newRegistrationAdminTemplate, confirmationClientTemplate };
