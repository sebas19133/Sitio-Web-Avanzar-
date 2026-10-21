require("dotenv").config();

const { createApp } = require("./app");
const { loadConfig } = require("./config/env");

const config = loadConfig();
const app = createApp(config);

app.listen(config.port, () => {
  console.log(`API de Avanzar disponible en el puerto ${config.port}`);
  if (!config.smtp) {
    console.warn("SMTP sin configurar: el endpoint de contacto responderá con error 503.");
  }
});
