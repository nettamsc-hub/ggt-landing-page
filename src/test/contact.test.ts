// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { insert, createClient } = vi.hoisted(() => ({
  insert: vi.fn(),
  createClient: vi.fn(),
}));
vi.mock("@supabase/supabase-js", () => ({ createClient }));

import { Route } from "../routes/api/public/contact";

const handlers = Route.options.server!.handlers as {
  POST: (context: { request: Request }) => Promise<Response>;
  ANY: () => Response;
};
const valid = { nome: " Maria ", email: " maria@example.com ", mensagem: " Olá! " };
const limit = 32 * 1024;
let ip = 0;

function post(body: BodyInit | null, headers: HeadersInit = {}) {
  return handlers.POST({
    request: new Request("https://example.com/api/public/contact", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "cf-connecting-ip": `test-${ip++}`,
        ...headers,
      },
      body,
      duplex: "half",
    } as RequestInit),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  createClient.mockReturnValue({ from: vi.fn().mockReturnValue({ insert }) });
  insert.mockResolvedValue({ error: null });
});

describe("contact endpoint", () => {
  it("validates, trims and persists a valid form with existing defaults", async () => {
    const response = await post(JSON.stringify({ ...valid, extra: "ignored" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(insert).toHaveBeenCalledWith({
      nome: "Maria",
      email: "maria@example.com",
      mensagem: "Olá!",
      interesse: "Outros assuntos",
      empresa: null,
    });
  });

  it("preserves supplied optional fields", async () => {
    await post(JSON.stringify({ ...valid, empresa: " Empresa ", interesse: " Consultoria " }));
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({ empresa: "Empresa", interesse: "Consultoria" }),
    );
  });

  it.each([
    {},
    null,
    [],
    { ...valid, nome: " " },
    { ...valid, email: "invalid" },
    { ...valid, mensagem: " " },
    { ...valid, empresa: 123 },
    { ...valid, interesse: null },
  ])("rejects invalid fields: %j", async (payload) => {
    const response = await post(JSON.stringify(payload));
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: expect.any(String) });
    expect(createClient).not.toHaveBeenCalled();
  });

  it.each(["nome", "email", "empresa", "interesse", "mensagem"] as const)(
    "rejects %s above its limit",
    async (field) => {
      const limits = { nome: 100, email: 255, empresa: 150, interesse: 100, mensagem: 2000 };
      const value =
        field === "email"
          ? `${"a".repeat(64)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(63)}`
          : "a".repeat(limits[field] + 1);
      expect((await post(JSON.stringify({ ...valid, [field]: value }))).status).toBe(400);
      expect(createClient).not.toHaveBeenCalled();
    },
  );

  it("accepts all fields at their limits including escaped Unicode", async () => {
    const email = `${"a".repeat(64)}@${"b".repeat(63)}.${"c".repeat(63)}.${"d".repeat(62)}`;
    expect(email.length).toBe(255);
    const body = JSON.stringify({
      nome: "á".repeat(100),
      email,
      empresa: "á".repeat(150),
      interesse: "á".repeat(100),
      mensagem: "á".repeat(2000),
    }).replaceAll("á", "\\u00e1");
    expect((await post(body)).status).toBe(200);
  });

  it.each(["{", "", "null"])('rejects malformed or invalid JSON "%s"', async (body) => {
    expect((await post(body)).status).toBe(400);
    expect(createClient).not.toHaveBeenCalled();
  });

  it("rejects oversized Content-Length without reading the stream", async () => {
    const cancel = vi.fn();
    const stream = new ReadableStream({ cancel }, { highWaterMark: 0 });
    expect((await post(stream, { "content-length": String(limit + 1) })).status).toBe(413);
    expect(cancel).toHaveBeenCalled();
    expect(createClient).not.toHaveBeenCalled();
  });

  it.each([{}, { "content-length": "1" }])(
    "counts streamed bytes regardless of Content-Length: %j",
    async (headers) => {
      const cancel = vi.fn();
      const stream = new ReadableStream({
        pull(controller) {
          controller.enqueue(new Uint8Array(8192).fill(32));
        },
        cancel,
      });
      const response = await post(stream, headers);
      expect(response.status).toBe(413);
      expect(await response.json()).toEqual({ error: "Pedido excede o tamanho permitido." });
      expect(cancel).toHaveBeenCalled();
      expect(createClient).not.toHaveBeenCalled();
    },
  );

  it("measures UTF-8 bytes and rejects before JSON parsing", async () => {
    expect((await post(`"${"á".repeat(limit / 2)}"`)).status).toBe(413);
    expect(createClient).not.toHaveBeenCalled();
  });

  it("accepts exactly the byte limit", async () => {
    const body = JSON.stringify(valid);
    expect(
      (await post(body + " ".repeat(limit - new TextEncoder().encode(body).length))).status,
    ).toBe(200);
  });

  it("preserves database errors without claiming delivery", async () => {
    insert.mockResolvedValue({ error: { message: "private detail" } });
    const response = await post(JSON.stringify(valid));
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      error: "Não foi possível registrar sua mensagem. Tente novamente.",
    });
  });

  it("preserves method restrictions", () => {
    const response = handlers.ANY();
    expect(response.status).toBe(405);
    expect(response.headers.get("allow")).toBe("POST");
  });

  it("preserves the five submissions per IP rate limit", async () => {
    const submit = () => post("{}", { "cf-connecting-ip": "rate-limit-test" });
    for (let attempt = 0; attempt < 5; attempt++) expect((await submit()).status).toBe(400);
    expect((await submit()).status).toBe(429);
    expect(createClient).not.toHaveBeenCalled();
  });
});
