import { businessPartnerContent as content } from "@/lib/ggt-content";

export function BusinessPartnerContent() {
  return (
    <div className="business-partner-content">
      <div className="business-partner-intro">
        <h2 className="section-heading">{content.subtitle}</h2>
        <p className="business-partner-emphasis">{content.tagline}</p>
        {content.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="business-partner-emphasis">{content.closing}</p>
      </div>
      <section aria-labelledby="contributions-title">
        <h2 className="section-heading" id="contributions-title">
          {content.contributionsTitle}
        </h2>
        <div className="business-partner-contributions">
          {content.contributions.map((contribution, index) => (
            <article className="business-partner-contribution" key={contribution.title}>
              <span className="business-partner-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h3>{contribution.title}</h3>
                <p className="business-partner-summary">{contribution.summary}</p>
                {contribution.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                <ul>
                  {contribution.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="business-partner-difference" aria-labelledby="difference-title">
        <div className="section-kicker">{content.differenceTitle}</div>
        <h2 className="section-heading" id="difference-title">
          {content.differenceSubtitle}
        </h2>
        {content.differenceParagraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <p className="business-partner-emphasis">{content.pillarsTitle}</p>
        <div className="business-partner-pillars">
          {content.pillars.map((pillar) => (
            <div key={pillar.title}>
              <h3>{pillar.title}</h3>
              <p>{pillar.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
