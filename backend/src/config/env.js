const defaultFrontendOrigins = ["http://localhost:5500", "http://127.0.0.1:5500"];

function getNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function loadConfig(environment = process.env) {
  const smtpValues = [
    environment.SMTP_HOST,
    environment.SMTP_USER,
    environment.SMTP_PASS
  ];
  const smtpConfigured = smtpValues.every(Boolean);
  const smtpPartiallyConfigured = smtpValues.some(Boolean) && !smtpConfigured;

  if (smtpPartiallyConfigured) {
    throw new Error("SMTP_HOST, SMTP_USER y SMTP_PASS deben configurarse juntos.");
  }

  const frontendOrigins = environment.FRONTEND_ORIGINS
    ? environment.FRONTEND_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean)
    : defaultFrontendOrigins;

  return {
    port: getNumber(environment.PORT, 3000),
    frontendOrigins,
    contactRecipient:
      environment.CONTACT_RECIPIENT || "credilibranza.avanzar@gmail.com",
    smtp: smtpConfigured
      ? {
          host: environment.SMTP_HOST,
          port: getNumber(environment.SMTP_PORT, 465),
          secure:
            environment.SMTP_SECURE === undefined
              ? getNumber(environment.SMTP_PORT, 465) === 465
              : environment.SMTP_SECURE.toLowerCase() === "true",
          user: environment.SMTP_USER,
          password: environment.SMTP_PASS,
          from: environment.SMTP_FROM || environment.SMTP_USER
        }
      : null
  };
}

module.exports = { loadConfig };
