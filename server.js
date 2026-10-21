require("dotenv").config();

const express = require("express");
const { rateLimit } = require("express-rate-limit");
const nodemailer = require("nodemailer");
const fs = require("node:fs");
const path = require("node:path");

const app = express();
const port = Number(process.env.PORT) || 3000;
const siteRoot = __dirname;
const recipient = "credilibranza.avanzar@gmail.com";
const subjectLabels = {
  credito: "Crédito",
  informacion: "Información",
  otro: "Otro"
};

const smtpConfigured = Boolean(
  process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
);
const transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 465,
      secure: process.env.SMTP_SECURE
        ? process.env.SMTP_SECURE.toLowerCase() === "true"
        : Number(process.env.SMTP_PORT) === 465 || !process.env.SMTP_PORT,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })
  : null;

app.disable("x-powered-by");
app.use(express.json({ limit: "10kb" }));

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Se alcanzó el límite de envíos. Inténtalo de nuevo más tarde." }
});

function getString(value) {
  return typeof value === "string" ? value.trim() : "";
}

app.post("/api/contact", contactLimiter, async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const email = getString(body.email);
  const firstName = getString(body.firstName);
  const lastName = getString(body.lastName);
  const subject = getString(body.subject);
  const whatsapp = getString(body.whatsapp);
  const message = getString(body.message);

  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !firstName ||
    firstName.length > 100 ||
    !lastName ||
    lastName.length > 100 ||
    !subjectLabels[subject] ||
    !whatsapp ||
    whatsapp.length > 30 ||
    !message ||
    message.length > 5000
  ) {
    return res.status(400).json({ message: "Revisa los datos del formulario e inténtalo de nuevo." });
  }

  if (!transporter) {
    console.error("Formulario de contacto no disponible: faltan las variables SMTP_HOST, SMTP_USER o SMTP_PASS.");
    return res.status(503).json({
      message: "El envío de correo aún no está configurado. Por favor, contáctanos por WhatsApp."
    });
  }

  const fullName = `${firstName} ${lastName}`;
  const mail = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: recipient,
    replyTo: email,
    subject: `Mensaje web: ${subjectLabels[subject]}`,
    text: [
      "Nuevo mensaje recibido desde el formulario del sitio web.",
      "",
      `Nombre: ${fullName}`,
      `Correo: ${email}`,
      `WhatsApp: ${whatsapp}`,
      `Asunto: ${subjectLabels[subject]}`,
      "",
      "Mensaje:",
      message
    ].join("\n")
  };

  try {
    await transporter.sendMail(mail);
    return res.status(200).json({
      message: "Tu mensaje fue enviado correctamente. La empresa podrá responderte al correo que proporcionaste."
    });
  } catch (error) {
    console.error("No se pudo enviar el mensaje del formulario:", error.message);
    return res.status(502).json({
      message: "No se pudo enviar el mensaje por correo. Inténtalo más tarde o contáctanos por WhatsApp."
    });
  }
});

app.get(/.*/, (req, res) => {
  const requestedPath = req.path === "/" ? "/index.html" : req.path;
  const allowedPath =
    /^\/[a-z0-9_-]+\.html$/i.test(requestedPath) ||
    /^\/css\/custom\.css$/i.test(requestedPath) ||
    /^\/js\/interacciones\.js$/i.test(requestedPath) ||
    /^\/img\/[a-z0-9_.-]+\.png$/i.test(requestedPath);

  if (!allowedPath) {
    return res.status(404).send("No encontrado");
  }

  const filePath = path.join(siteRoot, requestedPath.slice(1));
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return res.status(404).send("No encontrado");
  }

  return res.sendFile(filePath);
});

app.listen(port, () => {
  console.log(`Sitio y API disponibles en http://localhost:${port}`);
  if (!transporter) {
    console.warn("SMTP sin configurar: el formulario devolverá un error hasta completar las variables SMTP.");
  }
});
