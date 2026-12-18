const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: Number(process.env.MAILTRAP_PORT || 2525),
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

async function sendWelcomeEmail(to, name) {
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || 'SplitBill <no-reply@splitbill.local>',
      to,
      subject: 'Selamat Datang di SplitBill & Kas Patungan',
      text: `Halo ${name || 'Pengguna'}, akun kamu berhasil terdaftar.`,
    });
  } catch (error) {
    console.error('Gagal mengirim welcome email:', error.message);
  }
}

module.exports = { sendWelcomeEmail };