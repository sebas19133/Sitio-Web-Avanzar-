const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("node:http");
const { createApp } = require("../src/app");
const { loadConfig } = require("../src/config/env");

test("contact recipient defaults to the test email", () => {
  assert.equal(loadConfig({}).contactRecipient, "sebastian.bedoya965@gmail.com");
});

async function startTestServer() {
  const server = createServer(createApp({
    frontendOrigins: ["http://localhost:5500"],
    contactRecipient: "credilibranza.avanzar@gmail.com",
    smtp: null
  }));

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    })
  };
}

test("health endpoint reports the API as available", async (t) => {
  const api = await startTestServer();
  t.after(api.close);

  const response = await fetch(`${api.baseUrl}/api/health`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
});

test("contact endpoint rejects invalid data and reports missing SMTP configuration", async (t) => {
  const api = await startTestServer();
  t.after(api.close);

  const invalidResponse = await fetch(`${api.baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "invalid" })
  });
  assert.equal(invalidResponse.status, 400);

  const validResponse = await fetch(`${api.baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "cliente@example.com",
      firstName: "Ana",
      lastName: "Pérez",
      subject: "credito",
      whatsapp: "3159906847",
      message: "Quiero información."
    })
  });
  assert.equal(validResponse.status, 503);
});
