const test = require("node:test");
const assert = require("node:assert/strict");
const handler = require("./contact");

function createResponse() {
  return {
    statusCode: null,
    headers: {},
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

function validRequest() {
  return {
    method: "POST",
    body: {
      email: "ana@example.com",
      firstName: "Ana",
      lastName: "Pérez",
      phone: "3159906847",
      subject: "credito",
      message: "Quiero información."
    }
  };
}

test("stores valid contact data in Supabase", async (t) => {
  const previousUrl = process.env.SUPABASE_URL;
  const previousKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const previousFetch = global.fetch;
  t.after(() => {
    if (previousUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previousUrl;
    if (previousKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previousKey;
    global.fetch = previousFetch;
  });

  process.env.SUPABASE_URL = "https://project.supabase.co/";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "server-only-test-key";
  global.fetch = async (url, options) => {
    assert.equal(url, "https://project.supabase.co/rest/v1/contact_messages");
    assert.equal(options.headers.apikey, "server-only-test-key");
    assert.equal(options.headers.Authorization, "Bearer server-only-test-key");
    assert.deepEqual(JSON.parse(options.body), {
      email: "ana@example.com",
      first_name: "Ana",
      last_name: "Pérez",
      phone: "3159906847",
      subject: "credito",
      message: "Quiero información."
    });
    return { ok: true, status: 201 };
  };

  const response = createResponse();
  await handler(validRequest(), response);

  assert.equal(response.statusCode, 201);
  assert.equal(response.body.message, "Tu solicitud se guardó correctamente.");
});

test("rejects invalid contact data without calling Supabase", async (t) => {
  const previousUrl = process.env.SUPABASE_URL;
  const previousKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const previousFetch = global.fetch;
  t.after(() => {
    if (previousUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previousUrl;
    if (previousKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previousKey;
    global.fetch = previousFetch;
  });

  process.env.SUPABASE_URL = "https://project.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "server-only-test-key";
  global.fetch = async () => {
    assert.fail("Supabase should not be called for invalid data.");
  };

  const request = validRequest();
  request.body.email = "invalid";
  const response = createResponse();
  await handler(request, response);

  assert.equal(response.statusCode, 400);
});

test("allows only POST requests", async () => {
  const response = createResponse();
  await handler({ method: "GET" }, response);

  assert.equal(response.statusCode, 405);
  assert.equal(response.headers.Allow, "POST");
});
