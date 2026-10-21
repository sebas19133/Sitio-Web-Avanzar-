function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = Number.isInteger(error.status) ? error.status : 500;
  if (status >= 500) {
    console.error("API request failed:", error.cause?.code || error.message);
  }

  const messages = {
    502: "No se pudo enviar el mensaje por correo. Inténtalo más tarde o contáctanos por WhatsApp.",
    503: "El envío de correo aún no está configurado. Por favor, contáctanos por WhatsApp."
  };

  return res.status(status).json({
    message:
      messages[status] ||
      (status === 500
        ? "Ocurrió un error inesperado. Inténtalo más tarde."
        : "No se pudo procesar la solicitud.")
  });
}

module.exports = { errorHandler };
