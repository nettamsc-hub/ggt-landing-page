import {
  ChartNoAxesCombined,
  CircleCheck,
  Coins,
  Database,
  Laptop,
  Megaphone,
  MessagesSquare,
  Network,
  Settings,
  Target,
  TriangleAlert,
  Users,
} from "lucide-react";
import { businessPartnerOverview as content } from "@/lib/ggt-content";

const dimensionIcons = [
  Target,
  ChartNoAxesCombined,
  Users,
  Network,
  Database,
  TriangleAlert,
  CircleCheck,
];
const areaIcons = [
  Users,
  Coins,
  ChartNoAxesCombined,
  Settings,
  Laptop,
  Megaphone,
  Target,
  MessagesSquare,
];
// Keep upright label blocks between the two arcs, including their last line.
const dimensionLabelRadii = [318, 322, 306, 306, 306, 306, 306];

function point(radius: number, angle: number) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return { x: 400 + radius * Math.cos(radians), y: 400 + radius * Math.sin(radians) };
}

function segment(inner: number, outer: number, start: number, end: number) {
  const a = point(outer, start);
  const b = point(outer, end);
  const c = point(inner, end);
  const d = point(inner, start);
  return `M ${a.x} ${a.y} A ${outer} ${outer} 0 0 1 ${b.x} ${b.y}
    L ${c.x} ${c.y} A ${inner} ${inner} 0 0 0 ${d.x} ${d.y} Z`;
}

export function BusinessPartnerDiagram() {
  return (
    <figure className="partner-diagram">
      <div className="partner-diagram-viewport">
        <svg
          viewBox="0 0 800 800"
          role="img"
          aria-labelledby="partner-diagram-title partner-diagram-description"
        >
          <title id="partner-diagram-title">{content.diagramTitle}</title>
          <desc id="partner-diagram-description">
            {content.diagramDescription}.{" "}
            {content.dimensions.map((item) => `${item.title}: ${item.lines.join(" ")}`).join(". ")}.
            {content.areas.map((area) => area.title).join(", ")}.
          </desc>
          <g aria-hidden="true">
            {content.dimensions.map((dimension, index) => {
              const angle = (index * 360) / content.dimensions.length;
              const half = 180 / content.dimensions.length;
              const position = point(dimensionLabelRadii[index] ?? 306, angle);
              const Icon = dimensionIcons[index] ?? Target;
              return (
                <g key={dimension.title}>
                  <path
                    className="partner-diagram-segment"
                    d={segment(238, 388, angle - half, angle + half)}
                  />
                  <g transform={`translate(${position.x} ${position.y})`}>
                    <Icon x={-16} y={-50} width={32} height={32} className="partner-diagram-icon" />
                    <text className="partner-diagram-dimension" y={8}>
                      {dimension.title}
                    </text>
                    <text className="partner-diagram-copy" y={30}>
                      {dimension.lines.map((line, lineIndex) => (
                        <tspan key={line} x={0} dy={lineIndex === 0 ? 0 : 18}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>
                </g>
              );
            })}
            {content.areas.map((area, index) => {
              const angle = index * 45;
              const position = point(183, angle);
              const Icon = areaIcons[index] ?? Target;
              return (
                <g key={area.title}>
                  <path
                    className="partner-diagram-segment"
                    d={segment(126, 238, angle - 22.5, angle + 22.5)}
                  />
                  <g transform={`translate(${position.x} ${position.y})`}>
                    <Icon x={-18} y={-38} width={36} height={36} className="partner-diagram-icon" />
                    <text className="partner-diagram-area" y={20}>
                      {area.lines.map((line, lineIndex) => (
                        <tspan key={line} x={0} dy={lineIndex === 0 ? 0 : 20}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>
                </g>
              );
            })}
            <circle className="partner-diagram-segment" cx={400} cy={400} r={126} />
            <text className="partner-diagram-center-title" x={400} y={330}>
              {content.diagramCenterTitle.map((line, index) => (
                <tspan key={line} x={400} dy={index === 0 ? 0 : 30}>
                  {line}
                </tspan>
              ))}
            </text>
            <text className="partner-diagram-copy" x={400} y={422}>
              {content.diagramCenterText.map((line, index) => (
                <tspan key={line} x={400} dy={index === 0 ? 0 : 23}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        </svg>
      </div>
    </figure>
  );
}
