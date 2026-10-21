const nodemailer = require("nodemailer");

function createEmailService(config) {
  const transporter = config.smtp
    ? nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.secure,
        auth: {
          user: config.smtp.user,
          pass: config.smtp.password
        }
      })
    : null;

  async function sendContactMessage(data, subjectLabel) {
    if (!transporter) {
      const error = new Error("El servicio de correo no está configurado.");
      error.status = 503;
      throw error;
    }

    const mail = {
      from: config.smtp.from,
      to: config.contactRecipient,
      replyTo: data.email,
      subject: `Mensaje web: ${subjectLabel}`,
      text: [
        "Nuevo mensaje recibido desde el formulario del sitio web.",
        "",
        `Nombre: ${data.firstName} ${data.lastName}`,
        `Correo: ${data.email}`,
        `WhatsApp: ${data.whatsapp}`,
        `Asunto: ${subjectLabel}`,
        "",
        "Mensaje:",
        data.message
      ].join("\n")
    };

    try {
      await transporter.sendMail(mail);
    } catch (cause) {
      const error = new Error("No se pudo entregar el correo al servidor SMTP.");
      error.status = 502;
      error.cause = cause;
      throw error;
    }
  }

  return { sendContactMessage };
}

module.exports = { createEmailService };
