import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter, PageHeading, ContactBand, pageHead } from "@/components/site";
import team from "@/assets/ggt-team.jpg";
export const Route = createFileRoute("/quem-somos")({
  head: () =>
    pageHead(
      "Quem somos",
      "Conheça a GGT Transformação Empresarial e nossa visão integrada de estratégia, tecnologia e pessoas.",
    ),
  component: About,
});
function About() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHeading
          label="QUEM SOMOS"
          title="Conexões que transformam."
          text="Somos a GGT Transformação Empresarial. Nossa visão é aproximar estratégia e execução para abrir novas possibilidades de crescimento."
        />
        <section className="page-body">
          <div className="site-container company-layout">
            <img
              src={team}
              alt="Pessoas trocando perspectivas em uma reunião de negócios"
              className="company-image"
              width={1024}
              height={768}
              loading="lazy"
            />
            <div>
              <div className="section-kicker">NOSSO PROPÓSITO</div>
              <h2 className="section-heading">
                Um olhar próximo.
                <br />
                Uma visão de futuro.
              </h2>
              <p className="body-copy">
                Acreditamos na força de uma transformação construída com as pessoas. Entender o
                contexto, escutar os desafios e conectar diferentes perspectivas é o nosso ponto de
                partida.
              </p>
              <p className="body-copy">
                Da estratégia à evolução dos processos, da tecnologia ao desenvolvimento de
                lideranças: nossa abordagem coloca o negócio no centro e a colaboração em cada
                etapa.
              </p>
            </div>
          </div>
        </section>
        <ContactBand />
      </main>
      <SiteFooter />
    </>
  );
}
