const {
  validateContactPayload
} = require("../backend/src/services/contact-validation.service");

function respond(res, status, message) {
  return res.status(status).json({ message });
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, "Método no permitido.");
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return respond(res, 503, "El servicio de contacto no está configurado.");
  }

  const payload =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? { ...req.body, whatsapp: req.body.phone }
      : req.body;
  const result = validateContactPayload(payload);
  if (!result.valid) {
    return respond(res, 400, "Revisa los datos del formulario e inténtalo de nuevo.");
  }

  const { data } = result;
  try {
    const response = await fetch(`${supabaseUrl.replace(/\/+$/, "")}/rest/v1/contact_messages`, {
      method: "POST",
      headers: {
        apikey: serviceRoleKey,
        Authorization: `Bearer ${serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify({
        email: data.email,
        first_name: data.firstName,
        last_name: data.lastName,
        phone: data.whatsapp,
        subject: data.subject,
        message: data.message
      })
    });

    if (!response.ok) {
      console.error(`Supabase contact insert failed with status ${response.status}.`);
      return respond(res, 502, "No se pudo guardar la solicitud.");
    }

    return respond(res, 201, "Tu solicitud se guardó correctamente.");
  } catch (error) {
    console.error("Supabase contact insert request failed.", error);
    return respond(res, 502, "No se pudo guardar la solicitud.");
  }
};
