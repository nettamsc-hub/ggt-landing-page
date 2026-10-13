import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter, PageHeading, ContactBand, pageHead } from "@/components/site";
import { SolutionCards } from "@/components/content-cards";
export const Route = createFileRoute("/solucoes")({
  head: () =>
    pageHead(
      "Nossas soluções",
      "Soluções GGT em estratégia, transformação digital e desenvolvimento de pessoas.",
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
          title="Visão integrada. Impacto real."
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
