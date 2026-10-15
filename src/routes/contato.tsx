import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter, PageHeading, pageHead } from "@/components/site";
import { submitContact } from "@/lib/contact.functions";

export const Route = createFileRoute("/contato")({
  head: () =>
    pageHead(
      "Fale com a GGT",
      "Conte à GGT os desafios da sua empresa em estratégia, tecnologia ou pessoas. Envie sua mensagem para iniciar uma conversa sobre transformação empresarial.",
      { path: "/contato", type: "ContactPage" },
    ),
  component: Contact,
});

type Status = "idle" | "sending" | "sent" | "error";

function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setErrorMsg("");
    try {
      await submitContact({
        data: {
          nome: String(data.get("nome") ?? ""),
          email: String(data.get("email") ?? ""),
          empresa: String(data.get("empresa") ?? ""),
          interesse: String(data.get("interesse") ?? ""),
          mensagem: String(data.get("mensagem") ?? ""),
        },
      });
      setStatus("sent");
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : "Não foi possível enviar. Tente novamente.",
      );
    }
  }

  return (
    <>
      <SiteHeader />
      <main>
        <PageHeading
          label="FALE COM A GGT"
          title="Toda transformação começa com uma conversa."
          text="Conte um pouco sobre sua empresa e o que você quer transformar."
        />
        <section className="page-body">
          <div className="site-container contact-layout">
            <div>
              <div className="section-kicker">NOVAS POSSIBILIDADES</div>
              <h2 className="section-heading">
                Qual é o seu
                <br />
                próximo desafio?
              </h2>
              <p className="body-copy">
                Estratégia, tecnologia ou pessoas. Estamos aqui para pensar no próximo passo com
                você.
              </p>
            </div>
            {status === "sent" ? (
              <div className="contact-result" role="status">
                <h3>
                  <CheckCircle2 size={20} style={{ verticalAlign: "-4px", marginRight: 8 }} />
                  Mensagem enviada
                </h3>
                <p className="text-sm">
                  Obrigado pelo contato! A equipe da GGT recebeu sua mensagem e retornará em breve.
                </p>
                <Button variant="editorial" className="text-action" onClick={() => setStatus("idle")}>
                  Enviar outra mensagem
                </Button>
              </div>
            ) : (
              <form className="contact-form" onSubmit={send}>
                <label className="form-field">
                  Nome
                  <input name="nome" autoComplete="name" maxLength={100} required />
                </label>
                <label className="form-field">
                  E-mail profissional
                  <input name="email" type="email" autoComplete="email" maxLength={255} required />
                </label>
                <label className="form-field form-wide">
                  Empresa
                  <input name="empresa" autoComplete="organization" maxLength={150} />
                </label>
                <label className="form-field form-wide">
                  Área de interesse
                  <select name="interesse">
                    <option>Estratégia e gestão</option>
                    <option>Transformação digital</option>
                    <option>Pessoas e organização</option>
                    <option>Outros assuntos</option>
                  </select>
                </label>
                <label className="form-field form-wide">
                  Seu desafio
                  <textarea name="mensagem" rows={4} maxLength={2000} required />
                </label>
                {status === "error" && (
                  <p className="form-note form-wide" role="alert">
                    {errorMsg}
                  </p>
                )}
                <Button
                  variant="brand"
                  className="hero-cta form-wide"
                  type="submit"
                  disabled={status === "sending"}
                >
                  {status === "sending" ? (
                    <>
                      Enviando… <Loader2 className="animate-spin" />
                    </>
                  ) : (
                    <>
                      Enviar mensagem <ArrowRight />
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
