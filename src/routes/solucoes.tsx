import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter, PageHeading, ContactBand, pageHead } from "@/components/site";
import { SolutionCards } from "@/components/content-cards";
import { solutions } from "@/lib/ggt-content";
export const Route = createFileRoute("/solucoes")({
  head: () =>
    pageHead(
      "Nossas soluções",
      "Explore as soluções da GGT em estratégia e gestão, transformação digital e pessoas e organização, conectando prioridades, processos e execução.",
      {
        path: "/solucoes",
        type: "CollectionPage",
        entities: solutions.map((solution, index) => ({
          "@type": "Service",
          "@id": `https://transform-hub-glow.lovable.app/solucoes#service-${index + 1}`,
          name: solution.title,
          description: solution.detail,
          serviceType: solution.title,
          url: "https://transform-hub-glow.lovable.app/solucoes",
          provider: { "@id": "https://transform-hub-glow.lovable.app/#organization" },
        })),
      },
    ),
  component: Solutions,
});
function Solutions() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHeading
          label="NOSSAS SOLUÇÕES"
          title="Visão integrada com base em dados."
          text="Cada negócio tem seu contexto. Conectamos diferentes perspectivas para construir uma transformação que faz sentido para a sua empresa."
        />
        <section className="page-body">
          <div className="site-container">
            <SolutionCards />
          </div>
        </section>
        <ContactBand />
      </main>
      <SiteFooter />
    </>
  );
}
