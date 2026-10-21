const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateContactPayload
} = require("../src/services/contact-validation.service");

const validPayload = {
  email: "cliente@example.com",
  firstName: "Ana",
  lastName: "Pérez",
  subject: "credito",
  whatsapp: "3159906847",
  message: "Quiero recibir información."
};

test("accepts a valid contact payload and trims fields", () => {
  const result = validateContactPayload({
    ...validPayload,
    firstName: " Ana "
  });

  assert.equal(result.valid, true);
  assert.equal(result.data.firstName, "Ana");
});

test("rejects malformed email addresses", () => {
  const result = validateContactPayload({
    ...validPayload,
    email: "not-an-email"
  });

  assert.equal(result.valid, false);
});

test("rejects unsupported subjects", () => {
  const result = validateContactPayload({
    ...validPayload,
    subject: "admin"
  });

  assert.equal(result.valid, false);
});

test("rejects overlong message and malformed request bodies", () => {
  assert.equal(
    validateContactPayload({ ...validPayload, message: "x".repeat(5001) }).valid,
    false
  );
  assert.equal(validateContactPayload(null).valid, false);
  assert.equal(validateContactPayload([]).valid, false);
});
