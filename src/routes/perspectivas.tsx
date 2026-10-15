import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader, SiteFooter, PageHeading, ContactBand, pageHead } from "@/components/site";
import { PerspectiveCards } from "@/components/content-cards";
export const Route = createFileRoute("/perspectivas")({
  head: () =>
    pageHead(
      "Perspectivas",
      "Reflexões GGT sobre estratégia, transformação digital, liderança e cultura organizacional.",
      { path: "/perspectivas", type: "CollectionPage" },
    ),
  component: Perspectives,
});
function Perspectives() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageHeading
          label="PERSPECTIVAS GGT"
          title="Ideias para ir além."
          text="Novos olhares sobre os desafios que movem os negócios. Explore reflexões sobre estratégia, inovação e pessoas."
        />
        <section className="page-body">
          <div className="site-container">
            <PerspectiveCards />
          </div>
        </section>
        <ContactBand />
      </main>
      <SiteFooter />
    </>
  );
}
