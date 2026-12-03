import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter, PageHeading, ContactBand, pageHead } from "@/components/site";
import team from "@/assets/ggt-team.jpg";
export const Route = createFileRoute("/quem-somos")({
  head: () =>
    pageHead(
      "Quem somos",
      "Conheça a GGT Transformação Empresarial e nossa visão integrada de estratégia, tecnologia e pessoas.",
      { path: "/quem-somos", type: "AboutPage" },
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
          text="Somos a GGT Transformação Empresarial. Nossa visão é aproximar estratégia e execução para abrir novas possibilidades de crescimento"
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
                Um olhar próximo
                <br />
                Uma visão de futuro
              </h2>
              <p className="body-copy">
                Em empresas de médio e grande porte, a contratação de serviços de reestruturação
                empresarial pode gerar ganhos significativos em lucratividade, eficiência
                operacional, expansão de novos negócios, controle financeiro e competitividade.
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
