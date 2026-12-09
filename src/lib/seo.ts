import { solutions } from "./ggt-content";

const siteUrl = (import.meta.env["VITE_SITE_URL"] ?? "").replace(/\/+$/, "");
const organizationName = "GGT Transformação Empresarial";

type PageOptions = {
  path: "/" | "/quem-somos" | "/solucoes" | "/perspectivas" | "/contato" | `/solucoes/${string}`;
  type?: "WebPage" | "AboutPage" | "CollectionPage" | "ContactPage";
  entities?: Record<string, unknown>[];
};

export function pageHead(title: string, description: string, options: PageOptions) {
  const services =
    options.path === "/solucoes"
      ? solutions
      : solutions.filter((solution) => options.path === `/solucoes/${solution.slug}`);
  if (services.length) {
    options = {
      ...options,
      entities: services.map((solution) => ({
        "@type": "Service",
        "@id": `${siteUrl}/solucoes/${solution.slug}#service`,
        name: solution.title,
        description: solution.overview,
        serviceType: solution.title,
        url: `${siteUrl}/solucoes/${solution.slug}`,
        provider: { "@id": `${siteUrl}/#organization` },
      })),
    };
  }
  const url = `${siteUrl}${options.path}`;
  const fullTitle = `${title} | ${organizationName}`;
  const pageId = `${url}#webpage`;
  const breadcrumbs =
    options.path === "/"
      ? []
      : [
          {
            "@type": "BreadcrumbList",
            "@id": `${url}#breadcrumbs`,
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Início", item: `${siteUrl}/` },
              ...(options.path.startsWith("/solucoes/")
                ? [
                    {
                      "@type": "ListItem",
                      position: 2,
                      name: "Nossas soluções",
                      item: `${siteUrl}/solucoes`,
                    },
                  ]
                : []),
              {
                "@type": "ListItem",
                position: options.path.startsWith("/solucoes/") ? 3 : 2,
                name: title,
                item: url,
              },
            ],
          },
        ];

  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: organizationName },
      { property: "og:locale", content: "pt_BR" },
      ...(siteUrl ? [{ property: "og:url", content: url }] : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
    ],
    links: siteUrl ? [{ rel: "canonical", href: url }] : [],
    scripts: siteUrl
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": `${siteUrl}/#organization`,
                  name: organizationName,
                  url: `${siteUrl}/`,
                  description: "Estratégia, tecnologia e pessoas para transformar empresas.",
                },
                {
                  "@type": "WebSite",
                  "@id": `${siteUrl}/#website`,
                  url: `${siteUrl}/`,
                  name: organizationName,
                  inLanguage: "pt-BR",
                  publisher: { "@id": `${siteUrl}/#organization` },
                },
                {
                  "@type": options.type ?? "WebPage",
                  "@id": pageId,
                  url,
                  name: fullTitle,
                  description,
                  inLanguage: "pt-BR",
                  isPartOf: { "@id": `${siteUrl}/#website` },
                  about: { "@id": `${siteUrl}/#organization` },
                  ...(breadcrumbs.length ? { breadcrumb: { "@id": `${url}#breadcrumbs` } } : {}),
                  ...(options.entities?.length
                    ? {
                        mainEntity: options.entities.map((entity) => ({ "@id": entity["@id"] })),
                      }
                    : {}),
                },
                ...breadcrumbs,
                ...(options.entities ?? []),
              ],
            }).replace(/</g, "\\u003c"),
          },
        ]
      : [],
  };
}
