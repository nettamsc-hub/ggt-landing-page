import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const contactSchema = z.object({
  nome: z.string().trim().min(1, "Nome é obrigatório").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  empresa: z.string().trim().max(150).optional().or(z.literal("")),
  interesse: z.string().trim().max(100).optional().or(z.literal("")),
  mensagem: z.string().trim().min(1, "Mensagem é obrigatória").max(2000),
});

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
          payload = await request.json();
        } catch {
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
