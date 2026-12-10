import {
  ArrowRight,
  BarChart3,
  ChartNoAxesCombined,
  Check,
  ClipboardCheck,
  Lightbulb,
  Search,
  Settings,
  Users,
} from "lucide-react";
import { BusinessPartnerDiagram } from "@/components/business-partner-diagram";
import { businessPartnerOverview as content } from "@/lib/ggt-content";

const methodologyIcons = [Search, Lightbulb, Settings, ChartNoAxesCombined];
const outcomeIcons = [ClipboardCheck, BarChart3, Users];

export function BusinessPartnerOverview() {
  return (
    <>
      <section className="partner-overview" aria-labelledby="partner-overview-title">
        <div className="site-container">
          <header className="partner-overview-heading">
            <h2 className="section-heading" id="partner-overview-title">
              {content.title}
            </h2>
            <p className="partner-tagline">{content.tagline}</p>
            <p className="partner-description">{content.description}</p>
          </header>
          <div className="partner-overview-layout">
            <BusinessPartnerDiagram />
            <div className="partner-stages">
              <h3>{content.stagesTitle}</h3>
              <p className="partner-description">{content.stagesDescription}</p>
              <ol>
                {content.stages.map((stage, index) => (
                  <li key={stage.title}>
                    <span className="partner-stage-number" aria-hidden="true">
                      {index + 1}
                    </span>
                    <div>
                      <h4>{stage.title}</h4>
                      <p>{stage.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
      <section className="partner-methodology" aria-labelledby="partner-methodology-title">
        <div className="site-container">
          <h2 className="section-heading" id="partner-methodology-title">
            {content.methodologyTitle}
          </h2>
          <p className="partner-description">{content.methodologyDescription}</p>
          <ol className="partner-methodology-steps">
            {content.methodology.map((step, index) => {
              const Icon = methodologyIcons[index] ?? Search;
              return (
                <li key={step}>
                  <span className="partner-methodology-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <h3>{step}</h3>
                  {index < content.methodology.length - 1 && (
                    <ArrowRight className="partner-methodology-arrow" aria-hidden="true" />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <section className="partner-outcomes" aria-label="Resultados e acompanhamento da parceria">
        <div className="site-container">
          <div className="partner-outcomes-grid">
            {content.outcomes.map((outcome, index) => {
              const Icon = outcomeIcons[index] ?? ClipboardCheck;
              return (
                <article key={outcome.title}>
                  <Icon className="partner-outcome-icon" aria-hidden="true" size={28} />
                  <h2>{outcome.title}</h2>
                  <p className="partner-description">{outcome.description}</p>
                  <ul>
                    {outcome.items.map((item) => (
                      <li key={item}>
                        <Check aria-hidden="true" size={17} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
