const cors = require("cors");
const express = require("express");
const helmet = require("helmet");
const { errorHandler } = require("./middleware/error-handler");
const { createContactRouter } = require("./routes/contact.routes");

function createApp(config) {
  const app = express();
  const allowedOrigins = new Set(config.frontendOrigins);

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(null, false);
      }
    })
  );
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });
  app.use("/api/contact", createContactRouter(config));
  app.use("/api", (req, res) => {
    res.status(404).json({ message: "Ruta de API no encontrada." });
  });
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
