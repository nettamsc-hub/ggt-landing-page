import "@tanstack/react-start/server-only";
import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import { contactSubmissions } from "../../drizzle/schema";

type ContactSubmission = Pick<
  typeof contactSubmissions.$inferInsert,
  "nome" | "email" | "empresa" | "interesse" | "mensagem"
>;

export async function insertContactSubmission(submission: ContactSubmission) {
  // Resolve the binding within the request; never keep a shared database client.
  const db = drizzle(env.DB);
  await db.insert(contactSubmissions).values(submission).run();
}
