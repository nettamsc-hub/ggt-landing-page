import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowUpRight, ChevronDown, Globe2, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { solutions } from "@/lib/ggt-content";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
export { pageHead } from "@/lib/seo";

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="GGT Transformação Empresarial — início">
      <span className="brand-word">GGT</span>
      <span className="brand-caption">
        Transformação
        <br />
        Empresarial
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const nav = (
    <>
      <Link to="/quem-somos" onClick={() => setOpen(false)}>
        Quem somos
      </Link>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger className="solutions-menu-trigger">
          Nossas soluções <ChevronDown size={14} aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="solutions-menu" align="start" sideOffset={16}>
          {solutions.map((solution) => (
            <DropdownMenuItem key={solution.slug} asChild>
              <Link
                to="/solucoes/$slug"
                params={{ slug: solution.slug }}
                onClick={() => setOpen(false)}
              >
                {solution.title}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Link to="/perspectivas" onClick={() => setOpen(false)}>
        Perspectivas
      </Link>
    </>
  );
  return (
    <header className="site-header">
      <div className="site-container header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Principal">
          {nav}
        </nav>
        <div className="header-tools">
          <span className="header-location">
            <Globe2 size={15} /> Brasil · PT
          </span>
          <Button variant="brand" className="header-contact" asChild>
            <Link to="/contato">
              Fale com a GGT <ArrowUpRight size={14} />
            </Link>
          </Button>
          <Button
            variant="editorial"
            size="icon"
            className="mobile-toggle"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Menu móvel">
          {nav}
          <Link to="/contato" onClick={() => setOpen(false)}>
            Fale com a GGT <ArrowUpRight size={14} />
          </Link>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-top">
          <Brand />
          <nav className="footer-links" aria-label="Rodapé">
            <Link to="/quem-somos">Quem somos</Link>
            <Link to="/solucoes">Nossas soluções</Link>
            <Link to="/perspectivas">Perspectivas</Link>
            <Link to="/contato">Contato</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© 2026 GGT Transformação Empresarial. Todos os direitos reservados</span>
          <span>Estratégia. Pessoas. Transformação.</span>
        </div>
      </div>
    </footer>
  );
}

export function ContactBand() {
  return (
    <section className="cta-band">
      <div className="site-container cta-layout">
        <div>
          <h2>Vamos construir o próximo passo?</h2>
          <p>Uma boa conversa pode ser o início de uma grande transformação.</p>
        </div>
        <Button variant="editorial" className="cta-button" asChild>
          <Link to="/contato">
            Converse com a GGT <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}

export function PageHeading({
  label,
  title,
  text,
}: {
  label: string;
  title: string;
  text: string;
}) {
  return (
    <section className="page-heading">
      <div className="site-container">
        <div className="eyebrow">{label}</div>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </section>
  );
}
