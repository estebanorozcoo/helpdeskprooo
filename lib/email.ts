import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD || process.env.SMTP_PASS,
  },
});

const fromEmail = process.env.SMTP_FROM || 'noreply@helpdeskpro.com';
const appName = 'HelpDeskPro';
const appUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

export async function sendWelcomeEmail(email: string, name: string) {
  const mailOptions = {
    from: `${appName} <${fromEmail}>`,
    to: email,
    subject: `¡Bienvenido a ${appName}!`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #f9fafb; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: #000; color: #fbbf24; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .content h2 { color: #111827; margin-top: 0; }
          .content p { color: #6b7280; line-height: 1.6; }
          .btn { display: inline-block; background: #fbbf24; color: #000; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 20px; }
          .footer { background: #f3f4f6; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${appName}</h1>
          </div>
          <div class="content">
            <h2>¡Hola ${name}!</h2>
            <p>¡Bienvenido a ${appName}! Tu cuenta ha sido creada exitosamente.</p>
            <p>Ahora puedes crear tickets de soporte y dar seguimiento a tus solicitudes de manera fácil y rápida.</p>
            <a href="${appUrl}/tickets" class="btn">Ir a mis tickets</a>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} ${appName}. Todos los derechos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  return transporter.sendMail(mailOptions);
}

export async function sendTicketCreatedEmail(
  email: string,
  name: string,
  ticketId: string,
  ticketTitle: string
) {
  const mailOptions = {
    from: `${appName} <${fromEmail}>`,
    to: email,
    subject: `Ticket #${ticketId} creado - ${ticketTitle}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #f9fafb; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: #000; color: #fbbf24; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .content h2 { color: #111827; margin-top: 0; }
          .content p { color: #6b7280; line-height: 1.6; }
          .ticket-info { background: #fef3c7; padding: 15px; border-radius: 6px; margin: 20px 0; }
          .ticket-info strong { color: #92400e; }
          .btn { display: inline-block; background: #fbbf24; color: #000; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 20px; }
          .footer { background: #f3f4f6; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1> ${appName}</h1>
          </div>
          <div class="content">
            <h2>¡Hola ${name}!</h2>
            <p>Tu ticket ha sido creado exitosamente.</p>
            <div class="ticket-info">
              <strong>Ticket #${ticketId}</strong><br>
              ${ticketTitle}
            </div>
            <p>Nuestro equipo revisará tu solicitud y te responderemos lo antes posible.</p>
            <a href="${appUrl}/tickets/${ticketId}" class="btn">Ver ticket</a>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} ${appName}. Todos los derechos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  return transporter.sendMail(mailOptions);
}

export async function sendNewCommentEmail(
  email: string,
  name: string,
  ticketId: string,
  ticketTitle: string,
  commentAuthor: string
) {
  const mailOptions = {
    from: `${appName} <${fromEmail}>`,
    to: email,
    subject: `Nuevo comentario en Ticket #${ticketId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #f9fafb; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: #000; color: #fbbf24; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .content h2 { color: #111827; margin-top: 0; }
          .content p { color: #6b7280; line-height: 1.6; }
          .btn { display: inline-block; background: #fbbf24; color: #000; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 20px; }
          .footer { background: #f3f4f6; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1> ${appName}</h1>
          </div>
          <div class="content">
            <h2>¡Hola ${name}!</h2>
            <p><strong>${commentAuthor}</strong> ha agregado un nuevo comentario a tu ticket:</p>
            <p><strong>Ticket #${ticketId}:</strong> ${ticketTitle}</p>
            <a href="${appUrl}/tickets/${ticketId}" class="btn">Ver comentario</a>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} ${appName}. Todos los derechos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  return transporter.sendMail(mailOptions);
}

export async function sendStatusChangedEmail(
  email: string,
  name: string,
  ticketId: string,
  ticketTitle: string,
  newStatus: string
) {
  const statusLabels: Record<string, string> = {
    open: 'Abierto',
    in_progress: 'En progreso',
    on_hold: 'En espera',
    resolved: 'Resuelto',
    closed: 'Cerrado',
  };

  const mailOptions = {
    from: `${appName} <${fromEmail}>`,
    to: email,
    subject: `Ticket #${ticketId} - Estado actualizado a ${statusLabels[newStatus] || newStatus}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #f9fafb; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: #000; color: #fbbf24; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .content h2 { color: #111827; margin-top: 0; }
          .content p { color: #6b7280; line-height: 1.6; }
          .status-badge { display: inline-block; background: #fef3c7; color: #92400e; padding: 8px 16px; border-radius: 20px; font-weight: 600; margin: 10px 0; }
          .btn { display: inline-block; background: #fbbf24; color: #000; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 20px; }
          .footer { background: #f3f4f6; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1> ${appName}</h1>
          </div>
          <div class="content">
            <h2>¡Hola ${name}!</h2>
            <p>El estado de tu ticket ha sido actualizado:</p>
            <p><strong>Ticket #${ticketId}:</strong> ${ticketTitle}</p>
            <p>Nuevo estado:</p>
            <span class="status-badge">${statusLabels[newStatus] || newStatus}</span>
            <br>
            <a href="${appUrl}/tickets/${ticketId}" class="btn">Ver ticket</a>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} ${appName}. Todos los derechos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  return transporter.sendMail(mailOptions);
}

export async function sendSLAWarningEmail(
  email: string,
  name: string,
  ticketId: string,
  ticketTitle: string,
  hoursRemaining: number
) {
  const mailOptions = {
    from: `${appName} <${fromEmail}>`,
    to: email,
    subject: ` Alerta SLA - Ticket #${ticketId} próximo a vencer`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #f9fafb; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: #ef4444; color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .content h2 { color: #111827; margin-top: 0; }
          .content p { color: #6b7280; line-height: 1.6; }
          .warning { background: #fecaca; color: #dc2626; padding: 15px; border-radius: 6px; margin: 20px 0; font-weight: 600; }
          .btn { display: inline-block; background: #ef4444; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 20px; }
          .footer { background: #f3f4f6; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1> Alerta SLA</h1>
          </div>
          <div class="content">
            <h2>¡Atención ${name}!</h2>
            <div class="warning">
              El Ticket #${ticketId} vence en ${hoursRemaining} hora(s)
            </div>
            <p><strong>Título:</strong> ${ticketTitle}</p>
            <p>Por favor, revisa este ticket lo antes posible para cumplir con el SLA.</p>
            <a href="${appUrl}/tickets/${ticketId}" class="btn">Atender ticket</a>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} ${appName}. Todos los derechos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  return transporter.sendMail(mailOptions);
}

export async function sendTicketAssignedEmail(
  email: string,
  name: string,
  ticketId: string,
  ticketTitle: string
) {
  const mailOptions = {
    from: `${appName} <${fromEmail}>`,
    to: email,
    subject: `Ticket #${ticketId} asignado a ti`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; background: #f9fafb; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
          .header { background: #000; color: #fbbf24; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .content h2 { color: #111827; margin-top: 0; }
          .content p { color: #6b7280; line-height: 1.6; }
          .ticket-info { background: #dbeafe; padding: 15px; border-radius: 6px; margin: 20px 0; }
          .ticket-info strong { color: #1e40af; }
          .btn { display: inline-block; background: #fbbf24; color: #000; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 20px; }
          .footer { background: #f3f4f6; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1> ${appName}</h1>
          </div>
          <div class="content">
            <h2>¡Hola ${name}!</h2>
            <p>Se te ha asignado un nuevo ticket:</p>
            <div class="ticket-info">
              <strong>Ticket #${ticketId}</strong><br>
              ${ticketTitle}
            </div>
            <p>Por favor, revísalo y responde lo antes posible.</p>
            <a href="${appUrl}/tickets/${ticketId}" class="btn">Ver ticket</a>
          </div>
          <div class="footer">
            <p>© ${new Date().getFullYear()} ${appName}. Todos los derechos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  return transporter.sendMail(mailOptions);
}
