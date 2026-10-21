const {
  subjectLabels,
  validateContactPayload
} = require("../services/contact-validation.service");

function createContactController(emailService) {
  async function submitContact(req, res, next) {
    const result = validateContactPayload(req.body);
    if (!result.valid) {
      return res
        .status(400)
        .json({ message: "Revisa los datos del formulario e inténtalo de nuevo." });
    }

    try {
      await emailService.sendContactMessage(
        result.data,
        subjectLabels[result.data.subject]
      );
      return res.status(200).json({
        message:
          "Tu mensaje fue enviado correctamente. La empresa podrá responderte al correo que proporcionaste."
      });
    } catch (error) {
      return next(error);
    }
  }

  return { submitContact };
}

module.exports = { createContactController };
