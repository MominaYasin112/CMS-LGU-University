const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

async function sendEmail(to, subject, html) {
  const transport = getTransporter();
  if (!transport) {
    console.log(`[Email skipped - SMTP not configured] To: ${to}, Subject: ${subject}`);
    return false;
  }

  await transport.sendMail({
    from: process.env.SMTP_FROM || 'UniCallManager <noreply@unicallmanager.local>',
    to,
    subject,
    html,
  });
  return true;
}

module.exports = { sendEmail };
