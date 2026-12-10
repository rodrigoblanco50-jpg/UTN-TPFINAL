import { getTransporter, nodemailer } from '../config/mailer.js';
import { env } from '../config/env.js';

// Envía el mail con el link de activación de la cuenta.
// El link apunta al FRONTEND (/verify/:token); esa página llama a GET /api/auth/verify/:token
export async function sendVerificationEmail(user, token) {
  const link = `${env.frontendUrl}/verify/${token}`;
  const transporter = await getTransporter();

  const info = await transporter.sendMail({
    from: env.mailFrom,
    to: user.email,
    subject: 'Activá tu cuenta en Canchas Basket 🏀',
    text: `Hola ${user.name}! Para activar tu cuenta entrá a: ${link} (vence en 24 horas).`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
        <h2 style="color:#ea580c">¡Hola ${escapeHtml(user.name)}! 🏀</h2>
        <p>Gracias por registrarte en <b>Canchas Basket</b>. Confirmá tu email para poder iniciar sesión:</p>
        <p style="text-align:center;margin:28px 0">
          <a href="${link}" style="background:#ea580c;color:#fff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">
            Activar mi cuenta
          </a>
        </p>
        <p style="font-size:13px;color:#555">Si el botón no funciona, copiá este link:<br>${link}</p>
        <p style="font-size:13px;color:#555">El link vence en 24 horas.</p>
      </div>`,
  });

  // En desarrollo mostramos el link en consola (y la vista previa si es Ethereal)
  if (env.nodeEnv !== 'production') {
    console.log(`📧 Mail de verificación para ${user.email}: ${link}`);
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log(`   Vista previa: ${preview}`);
  }
}

// Evita inyectar HTML con el nombre que escribe el usuario
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
