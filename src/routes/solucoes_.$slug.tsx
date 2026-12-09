import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteHeader, SiteFooter, ContactBand, pageHead } from "@/components/site";
import { solutions } from "@/lib/ggt-content";
import { BusinessPartnerContent } from "@/components/business-partner-content";

export const Route = createFileRoute("/solucoes_/$slug")({
  loader: ({ params }) => {
    const solution = solutions.find((item) => item.slug === params.slug);
    if (!solution) throw notFound();
    return solution;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(loaderData.pageTitle ?? loaderData.title, loaderData.overview, {
          path: `/solucoes/${loaderData.slug}`,
          type: "WebPage",
        })
      : {},
  component: Solution,
});

function Solution() {
  const solution = Route.useLoaderData();
  return (
    <>
      <SiteHeader />
      <main>
        <section className="page-body" aria-labelledby="solution-title">
          <div className="site-container">
            <Link to="/solucoes" className="solution-back">
              <ArrowLeft size={16} aria-hidden="true" /> Todas as soluções
            </Link>
            <h1 className="solution-title" id="solution-title">
              {solution.pageTitle ?? solution.title}
            </h1>
            {solution.slug === "business-partner" ? (
              <BusinessPartnerContent />
            ) : (
              <div className="solution-detail">
                <div>
                  <h2 className="section-heading">{solution.headline}</h2>
                  <p className="body-copy">{solution.overview}</p>
                </div>
                <div className="solution-areas">
                  <h2>Como apoiamos sua empresa</h2>
                  <ul>
                    {solution.areas.map((area) => (
                      <li key={area}>{area}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </section>
        <ContactBand />
      </main>
      <SiteFooter />
    </>
  );
}
