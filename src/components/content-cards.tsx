import { useState } from "react";
import {
  ArrowRight,
  BrainCircuit,
  Building2,
  Headset,
  Megaphone,
  ServerCog,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { solutions, perspectives } from "@/lib/ggt-content";
import architecture from "@/assets/ggt-architecture.jpg";
import innovation from "@/assets/ggt-innovation.jpg";
import team from "@/assets/ggt-team.jpg";

const images = { architecture, innovation, team };

const solutionIcons: Record<string, LucideIcon> = {
  "users-round": UsersRound,
  "building-2": Building2,
  "server-cog": ServerCog,
  megaphone: Megaphone,
  "brain-circuit": BrainCircuit,
  headset: Headset,
};

export function SolutionCards() {
  const [selected, setSelected] = useState<(typeof solutions)[number] | null>(null);
  return (
    <>
      <div className="solutions-grid">
        {solutions.map((item, i) => {
          const Icon = [ChartNoAxesCombined, Workflow, UsersRound][i];
          return (
            <article className="solution-card" key={item.title}>
              {Icon && <Icon className="solution-icon" />}
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <Button variant="editorial" className="text-action" onClick={() => setSelected(item)}>
                Conheça a solução <ArrowRight />
              </Button>
            </article>
          );
        })}
      </div>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent>
          {selected && (
            <>
              <div className="section-kicker">{selected.label}</div>
              <DialogTitle>{selected.title}</DialogTitle>
              <DialogDescription className="dialog-text">{selected.detail}</DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function PerspectiveCards() {
  const [selected, setSelected] = useState<(typeof perspectives)[number] | null>(null);
  return (
    <>
      <div className="perspective-grid">
        {perspectives.map((item) => (
          <article className="perspective-card" key={item.title}>
            <div className="perspective-image-frame">
              <img
                className="perspective-image"
                src={images[item.image as keyof typeof images]}
                alt={
                  item.image === "team"
                    ? "Profissionais em uma reunião de negócios"
                    : "Arquitetura contemporânea e inovação"
                }
                width={1024}
                height={768}
                loading="lazy"
              />
            </div>
            <div className="section-kicker">{item.category}</div>
            <h3>{item.title}</h3>
            <Button variant="editorial" className="text-action" onClick={() => setSelected(item)}>
              Leia a perspectiva <ArrowRight />
            </Button>
          </article>
        ))}
      </div>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="editorial-dialog">
          {selected && (
            <>
              <img src={images[selected.image as keyof typeof images]} alt="" width={1024} height={768} />
              <div className="section-kicker">{selected.category}</div>
              <DialogTitle>{selected.title}</DialogTitle>
              <DialogDescription className="dialog-text">{selected.text}</DialogDescription>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
