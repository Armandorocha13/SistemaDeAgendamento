import { cn } from "@/lib/utils";

const SKIN_CLASSES = ["fill-skin-1", "fill-skin-2", "fill-skin-3", "fill-skin-4"];
const SHIRT_CLASSES = [
  { fill: "fill-scene-lime", stroke: "stroke-scene-lime" },
  { fill: "fill-scene-mint", stroke: "stroke-scene-mint" },
  { fill: "fill-scene-sky", stroke: "stroke-scene-sky" },
  { fill: "fill-scene-cream", stroke: "stroke-scene-cream" },
  { fill: "fill-card", stroke: "stroke-card" },
  { fill: "fill-sage", stroke: "stroke-sage" },
];
const PANTS_CLASSES = ["fill-foreground", "fill-sage-text", "fill-muted-foreground", "fill-amber-text"];
const HAIR_STYLES = 4;

export interface PersonLook {
  skin: number;
  shirt: number;
  pants: number;
  hair: number;
}

export function randomPersonLook(random: () => number): PersonLook {
  return {
    skin: Math.floor(random() * SKIN_CLASSES.length),
    shirt: Math.floor(random() * SHIRT_CLASSES.length),
    pants: Math.floor(random() * PANTS_CLASSES.length),
    hair: Math.floor(random() * HAIR_STYLES),
  };
}

function Hair({ style }: { style: number }) {
  if (style === 1) {
    return (
      <path
        d="M34 33 Q32 13 50 14 Q68 13 66 33 L69 55 Q60 50 63 35 Q50 26 37 35 Q40 50 31 55 Z"
        className="fill-foreground"
      />
    );
  }
  if (style === 2) {
    return (
      <>
        <circle cx="50" cy="11" r="6.5" className="fill-foreground" />
        <path d="M35 31 Q36 15 50 16 Q64 15 65 31 Q58 23 50 24 Q42 23 35 31 Z" className="fill-foreground" />
      </>
    );
  }
  if (style === 3) {
    return (
      <g className="fill-foreground">
        <circle cx="39" cy="22" r="6" />
        <circle cx="47" cy="17" r="6.5" />
        <circle cx="56" cy="17" r="6.5" />
        <circle cx="63" cy="23" r="6" />
        <circle cx="35" cy="29" r="4.5" />
        <circle cx="66" cy="30" r="4.5" />
      </g>
    );
  }
  return (
    <path d="M35 31 Q36 15 50 16 Q64 15 65 31 Q58 22 50 23 Q42 22 35 31 Z" className="fill-foreground" />
  );
}

export function CrowdPerson({ look, className }: { look: PersonLook; className?: string }) {
  const skin = SKIN_CLASSES[look.skin];
  const shirt = SHIRT_CLASSES[look.shirt];
  const pants = PANTS_CLASSES[look.pants];

  return (
    <svg
      viewBox="0 0 100 140"
      aria-hidden="true"
      className={cn("block size-full overflow-visible stroke-foreground", className)}
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <rect x="37" y="92" width="11" height="42" rx="5.5" className={pants} />
      <rect x="52" y="92" width="11" height="42" rx="5.5" className={pants} />
      <path d="M35 136 h13 M52 136 h14" fill="none" strokeWidth="3.4" />
      <path d="M32 62 Q24 80 27 96" fill="none" strokeWidth="9" />
      <path d="M32 62 Q24 80 27 96" fill="none" strokeWidth="5" className={shirt.stroke} />
      <path d="M68 62 Q76 80 73 96" fill="none" strokeWidth="9" />
      <path d="M68 62 Q76 80 73 96" fill="none" strokeWidth="5" className={shirt.stroke} />
      <rect x="31" y="50" width="38" height="48" rx="14" className={shirt.fill} />
      <rect x="45" y="42" width="10" height="10" rx="3" className={skin} />
      <circle cx="50" cy="32" r="15" className={skin} />
      <Hair style={look.hair} />
      <circle cx="44.5" cy="34" r="1.3" className="fill-foreground" stroke="none" />
      <circle cx="55.5" cy="34" r="1.3" className="fill-foreground" stroke="none" />
      <path d="M46 40 Q50 43 54 40" fill="none" strokeWidth="2" />
    </svg>
  );
}
