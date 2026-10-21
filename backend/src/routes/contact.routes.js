const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { createContactController } = require("../controllers/contact.controller");
const { createEmailService } = require("../services/email.service");

function createContactRouter(config) {
  const router = express.Router();
  const controller = createContactController(createEmailService(config));
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
      message: "Se alcanzó el límite de envíos. Inténtalo de nuevo más tarde."
    }
  });

  router.post("/", limiter, controller.submitContact);
  return router;
}

module.exports = { createContactRouter };
