import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader, SiteFooter, ContactBand, pageHead } from "@/components/site";
import { SolutionCards, PerspectiveCards } from "@/components/content-cards";
import { BusinessPartnerOverview } from "@/components/business-partner-overview";
import { nr1Content } from "@/lib/ggt-content";
import architecture from "@/assets/ggt-architecture.jpg";
import innovation from "@/assets/ggt-innovation.jpg";
import team from "@/assets/ggt-team.jpg";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Estratégia e transformação empresarial",
      "Conheça a GGT: estratégia e gestão, transformação digital e desenvolvimento de pessoas para ampliar as possibilidades da sua empresa.",
      { path: "/" },
    ),
  component: Index,
});

const slides = [
  {
    image: architecture,
    label: "NOVAS PERSPECTIVAS. NOVOS CAMINHOS.",
    title: (
      <>
        GGT Transformação
        <br />
        Empresarial
      </>
    ),
    text: "Conectamos estratégia, tecnologia e pessoas para transformar desafios em um novo futuro para o seu negócio",
    cta: "Conheça nossas soluções",
    path: "/solucoes" as const,
  },
  {
    image: innovation,
    label: "INOVAÇÃO COM PROPÓSITO",
    title: (
      <>
        Novas possibilidades.
        <br />
        Impacto de verdade
      </>
    ),
    text: "Uma transformação digital que começa no seu negócio e abre caminhos para o que vem a seguir",
    cta: "Explore nossas soluções",
    path: "/solucoes" as const,
  },
  {
    image: team,
    label: "PESSOAS QUE MOVEM O FUTURO",
    title: (
      <>
        Conexões que
        <br />
        transformam
      </>
    ),
    text: "Juntos, construímos uma visão clara e desenvolvemos as capacidades para colocá-la em movimento",
    cta: "Conheça a GGT",
    path: "/quem-somos" as const,
  },
] as const;

function Index() {
  const [active, setActive] = useState(0);
  const slide = slides[active] ?? slides[0];
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <img
            className="hero-image"
            src={slide.image}
            alt="Arquitetura e conexões que inspiram a transformação empresarial"
            width={1920}
            height={1024}
          />
          <div className="site-container hero-content">
            <div className="eyebrow">{slide.label}</div>
            <h1>{slide.title}</h1>
            <p className="hero-subtitle">{slide.text}</p>
            <Button variant="brand" className="hero-cta" asChild>
              <Link to={slide.path}>
                {slide.cta}
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div className="site-container hero-bottom">
            <div className="slide-controls" aria-label="Destaques">
              {slides.map((_, i) => (
                <Button
                  key={i}
                  variant="editorial"
                  className="slide-dot"
                  size="icon"
                  aria-label={`Ver destaque ${i + 1}`}
                  aria-pressed={active === i}
                  onClick={() => setActive(i)}
                />
              ))}
            </div>
            <a href="#conexoes" className="scroll-label">
              Explore novas possibilidades <ArrowDown size={14} />
            </a>
          </div>
        </section>
        <section className="intro" id="conexoes">
          <div className="site-container intro-layout">
            <div>
              <div className="section-kicker">O PRÓXIMO CAPÍTULO COMEÇA AGORA</div>
              <h2 className="section-heading">
                Transformar empresas
                <br />
                Ampliar possibilidades
              </h2>
            </div>
            <div>
              <p className="intro-description">
                Acreditamos que a transformação acontece quando visão e ação se encontram. Na GGT,
                unimos conhecimento, proximidade e uma perspectiva integrada para apoiar empresas em
                seus desafios mais importantes
              </p>
              <Button variant="editorial" className="text-action" asChild>
                <Link to="/quem-somos">
                  Conheça a GGT <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </section>
        <section className="solutions-band">
          <div className="site-container">
            <div className="section-top">
              <div>
                <div className="section-kicker">NOSSAS SOLUÇÕES</div>
                <h2 className="section-heading">Visão integrada. Impacto real.</h2>
              </div>
              <Button variant="editorial" className="text-action" asChild>
                <Link to="/solucoes">
                  Explore todas as soluções <ArrowRight />
                </Link>
              </Button>
            </div>
            <SolutionCards />
          </div>
        </section>
        <BusinessPartnerOverview />
        <section className="nr1-section" aria-labelledby="nr1-title">
          <div className="site-container">
            <h2 className="section-heading nr1-title" id="nr1-title">
              {nr1Content.title}
            </h2>
            <div className="nr1-layout">
              <div className="nr1-copy">
                <h3>{nr1Content.obligationTitle}</h3>
                <p>{nr1Content.riskDescription}</p>
                <p>{nr1Content.requirementsDescription}</p>
              </div>
              <div className="nr1-consulting nr1-copy">
                <h3>{nr1Content.consultingTitle}</h3>
                <p>{nr1Content.consultingDescription}</p>
                <p className="nr1-closing">{nr1Content.closing}</p>
              </div>
            </div>
          </div>
        </section>
        <section className="perspectives-section">
          <div className="site-container">
            <div className="section-top">
              <div>
                <div className="section-kicker">PERSPECTIVAS GGT</div>
                <h2 className="section-heading">Ideias para ir além</h2>
              </div>
              <Button variant="editorial" className="text-action" asChild>
                <Link to="/perspectivas">
                  Todas as perspectivas <ArrowRight />
                </Link>
              </Button>
            </div>
            <PerspectiveCards />
          </div>
        </section>
        <ContactBand />
      </main>
      <SiteFooter />
    </>
  );
}
