import nodemailer from 'nodemailer';
import { env } from './env.js';

// Crea el "transporter" de nodemailer una sola vez y lo reutiliza.
// - Con SMTP_HOST configurado: usa ese servidor (Gmail / Brevo).
// - En desarrollo SIN SMTP: crea una cuenta de prueba en Ethereal (los mails no se
//   entregan de verdad; en consola se muestra un link para verlos).
let transporterPromise;

export function getTransporter() {
  if (!transporterPromise) transporterPromise = createTransporter();
  return transporterPromise;
}

async function createTransporter() {
  if (env.smtp.host) {
    return nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465, // 465 = SSL directo; 587/2525 = STARTTLS
      auth: { user: env.smtp.user, pass: env.smtp.pass },
      connectionTimeout: 10000,
    });
  }

  if (env.nodeEnv === 'production') {
    throw new Error('SMTP_HOST no configurado en producción');
  }

  const testAccount = await nodemailer.createTestAccount();
  console.log('📧 SMTP no configurado: usando Ethereal (mails de prueba)');
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    auth: { user: testAccount.user, pass: testAccount.pass },
  });
}

export { nodemailer };
