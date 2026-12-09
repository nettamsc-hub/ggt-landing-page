import assert from "node:assert/strict";

// Use only against a LOCAL Workers preview. This writes synthetic test contacts.
const base = process.argv[2] ?? "http://127.0.0.1:8787";
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(new URL(base).hostname));
const unavailable = process.argv.includes("--expect-unavailable");
const payload = {
  nome: " Teste D1 local ",
  email: "stage02-local@example.invalid",
  empresa: " Empresa teste ",
  interesse: " Consultoria ",
  mensagem: " Contato sintético de validação local. ",
};

async function post(body) {
  return fetch(new URL("/api/public/contact", base), {
    method: "POST",
    headers: { "Content-Type": "application/json", "cf-connecting-ip": "stage02-local" },
    body: JSON.stringify(body),
  });
}

const response = await post(payload);
assert.equal(response.status, unavailable ? 500 : 200);
assert.match(response.headers.get("content-type"), /application\/json/);
assert.deepEqual(
  await response.json(),
  unavailable
    ? { error: "Não foi possível registrar sua mensagem. Tente novamente." }
    : { ok: true },
);
console.log(
  unavailable ? "PASS database unavailable: generic JSON 500" : "PASS D1 contact insert: 200",
);

if (!unavailable) {
  const defaults = await post({ nome: "Teste padrão", email: payload.email, mensagem: "Teste" });
  assert.equal(defaults.status, 200);
  assert.deepEqual(await defaults.json(), { ok: true });
  console.log("PASS omitted optional fields: 200");
  const invalid = await post({ ...payload, email: "invalid" });
  assert.equal(invalid.status, 400);
  assert.ok((await invalid.json()).error);
  console.log("PASS invalid contact: JSON 400");
}
