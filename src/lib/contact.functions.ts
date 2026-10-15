import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const contactSchema = z.object({
  nome: z.string().trim().min(1, "Informe seu nome").max(100),
  email: z.string().trim().email("E-mail inválido").max(255),
  empresa: z.string().trim().max(150).optional().or(z.literal("")),
  interesse: z.string().trim().min(1).max(100),
  mensagem: z.string().trim().min(1, "Conte seu desafio").max(2000),
});

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const supabase = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
            h.delete("Authorization");
          h.set("apikey", key);
          return fetch(input, { ...init, headers: h });
        },
      },
    });

    const { data: row, error } = await supabase
      .from("contact_submissions")
      .insert({
        nome: data.nome,
        email: data.email,
        empresa: data.empresa || null,
        interesse: data.interesse,
        mensagem: data.mensagem,
      })
      .select("id")
      .single();

    if (error) throw new Error("Não foi possível registrar sua mensagem.");

    return { id: row.id };
  });
