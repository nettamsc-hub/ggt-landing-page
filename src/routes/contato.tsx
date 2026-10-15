import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowRight, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter, PageHeading, pageHead } from "@/components/site";
export const Route = createFileRoute("/contato")({
  head: () =>
    pageHead(
      "Fale com a GGT",
      "Conte à GGT os desafios da sua empresa em estratégia, tecnologia ou pessoas. Prepare sua mensagem para iniciar uma conversa sobre transformação empresarial.",
      { path: "/contato", type: "ContactPage" },
    ),
  component: Contact,
});
function Contact() {
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setMessage(
      `Olá, GGT!\n\nMeu nome é ${data.get("nome")} e represento ${data.get("empresa") || "minha organização"}.\nE-mail: ${data.get("email")}\nInteresse: ${data.get("interesse")}\n\n${data.get("mensagem")}`,
    );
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
            <form className="contact-form" onSubmit={prepare}>
              <label className="form-field">
                Nome
                <input name="nome" autoComplete="name" required />
              </label>
              <label className="form-field">
                E-mail profissional
                <input name="email" type="email" autoComplete="email" required />
              </label>
              <label className="form-field form-wide">
                Empresa
                <input name="empresa" autoComplete="organization" />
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
                <textarea name="mensagem" rows={4} required />
              </label>
              <p className="form-note form-wide">
                O envio direto ainda não está disponível. Você pode preparar e copiar sua mensagem;
                nenhum dado será enviado.
              </p>
              <Button variant="brand" className="hero-cta form-wide" type="submit">
                Preparar mensagem <ArrowRight />
              </Button>
              {message && (
                <div className="contact-result form-wide" role="status">
                  <h3>Mensagem preparada</h3>
                  <p className="whitespace-pre-wrap text-sm">{message}</p>
                  <Button
                    variant="editorial"
                    className="text-action"
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(message);
                        setCopied(true);
                      } catch {
                        setCopied(false);
                      }
                    }}
                  >
                    {copied ? (
                      <>
                        <Check /> Mensagem copiada
                      </>
                    ) : (
                      <>
                        <Copy /> Copiar mensagem
                      </>
                    )}
                  </Button>
                </div>
              )}
            </form>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
