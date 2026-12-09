import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const contactSchema = z.object({
  nome: z.string().trim().min(1, { error: "Nome é obrigatório" }).max(100),
  email: z
    .string()
    .trim()
    .pipe(z.email({ error: "E-mail inválido" }).max(255)),
  empresa: z.string().trim().max(150).optional().or(z.literal("")),
  interesse: z.string().trim().max(100).optional().or(z.literal("")),
  mensagem: z.string().trim().min(1, { error: "Mensagem é obrigatória" }).max(2000),
});

// Allows all fields at their limits, including escaped Unicode in JSON.
const MAX_BODY_BYTES = 32 * 1024;
class BodyTooLargeError extends Error {}

async function readContactJson(request: Request): Promise<unknown> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null && Number(declaredLength) > MAX_BODY_BYTES) {
    void request.body?.cancel().catch(() => {});
    throw new BodyTooLargeError();
  }
  if (!request.body) throw new SyntaxError("Empty body");

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        throw new BodyTooLargeError();
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return JSON.parse(text);
  } finally {
    reader.releaseLock();
  }
}

// Simple in-memory rate limit: max 5 submissions per IP per 10 minutes.
const submissions = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (submissions.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    submissions.set(ip, recent);
    return true;
  }
  recent.push(now);
  submissions.set(ip, recent);
  return false;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const Route = createFileRoute("/api/public/contact")({
  server: {
    handlers: {
      ANY: () =>
        new Response(JSON.stringify({ error: "Método não permitido." }), {
          status: 405,
          headers: { "Content-Type": "application/json", Allow: "POST" },
        }),
      POST: async ({ request }) => {
        const ip =
          request.headers.get("cf-connecting-ip") ??
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
          "unknown";
        if (isRateLimited(ip)) {
          return json(
            { error: "Muitas mensagens em pouco tempo. Tente novamente em alguns minutos." },
            429,
          );
        }

        let payload: unknown;
        try {
          payload = await readContactJson(request);
        } catch (error) {
          if (error instanceof BodyTooLargeError) {
            return json({ error: "Pedido excede o tamanho permitido." }, 413);
          }
          return json({ error: "Pedido inválido." }, 400);
        }

        const parsed = contactSchema.safeParse(payload);
        if (!parsed.success) {
          return json({ error: parsed.error.issues[0]?.message ?? "Dados inválidos." }, 400);
        }

        const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        const supabase = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
          auth: { persistSession: false },
          global: {
            fetch: (input: RequestInfo | URL, init?: RequestInit) => {
              const h = new Headers(init?.headers);
              if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
                h.delete("Authorization");
              }
              h.set("apikey", key);
              return fetch(input, { ...init, headers: h });
            },
          },
        });

        const { error } = await supabase.from("contact_submissions").insert({
          nome: parsed.data.nome,
          email: parsed.data.email,
          mensagem: parsed.data.mensagem,
          interesse: parsed.data.interesse || "Outros assuntos",
          empresa: parsed.data.empresa || null,
        });

        if (error) {
          return json({ error: "Não foi possível registrar sua mensagem. Tente novamente." }, 500);
        }

        return json({ ok: true });
      },
    },
  },
});
