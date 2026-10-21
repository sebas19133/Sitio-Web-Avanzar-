const subjectLabels = Object.freeze({
  credito: "Crédito",
  informacion: "Información",
  otro: "Otro"
});

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateContactPayload(payload) {
  const body =
    payload && typeof payload === "object" && !Array.isArray(payload) ? payload : {};
  const data = {
    email: cleanString(body.email),
    firstName: cleanString(body.firstName),
    lastName: cleanString(body.lastName),
    subject: cleanString(body.subject),
    whatsapp: cleanString(body.whatsapp),
    message: cleanString(body.message)
  };

  const valid =
    data.email.length <= 254 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) &&
    data.firstName.length > 0 &&
    data.firstName.length <= 100 &&
    data.lastName.length > 0 &&
    data.lastName.length <= 100 &&
    Object.hasOwn(subjectLabels, data.subject) &&
    data.whatsapp.length > 0 &&
    data.whatsapp.length <= 30 &&
    data.message.length > 0 &&
    data.message.length <= 5000;

  return valid ? { valid: true, data } : { valid: false };
}

module.exports = { subjectLabels, validateContactPayload };
