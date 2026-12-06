import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { cn } from "@/lib/utils";
import { CrowdPerson, randomPersonLook } from "./crowd-person";

const BOOKING_LINK_TEXT = "horacertaapp.vercel.app/seu-espaco";
const AVATAR_PATH_COLLAR = "M8 66C8 50 20 45 32 45S56 50 56 66Z";
const GLASSES_PATH =
  "M22.5 28.5a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0M33.1 28.5a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0M30.9 28.5h2.2";

type HairStyle = "short" | "long" | "bun" | "curly";

const HAIR_PATHS: Record<HairStyle, { back: string; front: string }> = {
  short: { back: "", front: "M19.5 27C18 12 46 12 44.5 27C41 20 23 20 19.5 27Z" },
  long: {
    back: "M18 32a14 17 0 1 0 28 0a14 17 0 1 0 -28 0",
    front: "M19.5 27C18 12 46 12 44.5 27C40 21 26 20 19.5 27Z",
  },
  bun: {
    back: "M27 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0",
    front: "M19.5 27C18 12 46 12 44.5 27C41 20 23 20 19.5 27Z",
  },
  curly: {
    back: "M16.5 24a15.5 15.5 0 1 0 31 0a15.5 15.5 0 1 0 -31 0",
    front: "M21 24C22 17 42 17 43 24C39 21 25 21 21 24Z",
  },
};

interface Person {
  skin: string;
  hair: string;
  shirt: string;
  background: string;
  hairStyle: HairStyle;
  hasGlasses?: boolean;
}

const color = (token: string) => `var(--${token})`;

const PEOPLE: Person[] = [
  { skin: color("skin-1"), hair: color("hair-1"), shirt: color("primary"), background: color("scene-lime"), hairStyle: "long" },
  { skin: color("skin-3"), hair: color("hair-2"), shirt: color("sun"), background: color("sky"), hairStyle: "curly" },
  { skin: color("skin-2"), hair: color("hair-1"), shirt: color("brand-tile"), background: color("amber-surface"), hairStyle: "short", hasGlasses: true },
  { skin: color("skin-4"), hair: color("hair-2"), shirt: color("sky-strong"), background: color("sage-surface"), hairStyle: "bun" },
  { skin: color("skin-1"), hair: color("hair-3"), shirt: color("coral"), background: color("secondary"), hairStyle: "long", hasGlasses: true },
  { skin: color("skin-2"), hair: color("hair-1"), shirt: color("primary"), background: color("sky"), hairStyle: "short" },
  { skin: color("skin-3"), hair: color("hair-2"), shirt: color("sun"), background: color("scene-lime"), hairStyle: "curly", hasGlasses: true },
  { skin: color("skin-1"), hair: color("hair-4"), shirt: color("brand-tile"), background: color("amber-surface"), hairStyle: "bun" },
];

interface Ring {
  inset: string;
  durationSeconds: number;
  isReverse: boolean;
  sizePercent: number;
  members: { personIndex: number; angle: number }[];
}

const RINGS: Ring[] = [
  {
    inset: "3%",
    durationSeconds: 90,
    isReverse: false,
    sizePercent: 15,
    members: [
      { personIndex: 0, angle: 10 },
      { personIndex: 1, angle: 82 },
      { personIndex: 2, angle: 154 },
      { personIndex: 3, angle: 226 },
      { personIndex: 4, angle: 298 },
    ],
  },
  {
    inset: "23%",
    durationSeconds: 60,
    isReverse: true,
    sizePercent: 16,
    members: [
      { personIndex: 5, angle: 45 },
      { personIndex: 6, angle: 165 },
      { personIndex: 7, angle: 285 },
    ],
  },
];

const NOTICES = [
  { title: "Novo agendamento", text: "Carla · Corte feminino · sex 14:00", position: "top-[3%] left-0", tint: "bg-scene-lime", delaySeconds: 0 },
  { title: "Lembrete enviado", text: "Marcos confirmou para amanhã", position: "top-[20%] right-0", tint: "bg-sky", delaySeconds: 3 },
  { title: "Sinal via Pix", text: "Pagamento confirmado", position: "bottom-[20%] left-0", tint: "bg-amber-surface", delaySeconds: 6 },
  { title: "Horário trocado", text: "Ana remarcou para sáb 10:30", position: "bottom-[3%] right-0", tint: "bg-scene-lime", delaySeconds: 9 },
];

function PersonAvatar({ person }: { person: Person }) {
  const hair = HAIR_PATHS[person.hairStyle];
  return (
    <div
      className="size-full overflow-hidden rounded-full border-[0.2rem] border-card shadow-lg"
      style={{ background: person.background }}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true" className="block size-full">
        <path d={hair.back} style={{ fill: person.hair }} />
        <path d={AVATAR_PATH_COLLAR} style={{ fill: person.shirt }} />
        <rect x="28" y="36" width="8" height="10" rx="3" style={{ fill: person.skin }} />
        <circle cx="32" cy="28" r="12" style={{ fill: person.skin }} />
        <path d={hair.front} style={{ fill: person.hair }} />
        <circle cx="27.5" cy="28.5" r="1.2" className="fill-foreground" />
        <circle cx="36.5" cy="28.5" r="1.2" className="fill-foreground" />
        <path
          d="M28.5 33.5Q32 36.5 35.5 33.5"
          fill="none"
          strokeWidth="1.4"
          strokeLinecap="round"
          className="stroke-foreground"
        />
        {person.hasGlasses && (
          <path d={GLASSES_PATH} fill="none" strokeWidth="1.3" className="stroke-foreground" />
        )}
      </svg>
    </div>
  );
}

function OrbitRing({ ring }: { ring: Ring }) {
  const spin = (isReverse: boolean, seconds: number): CSSProperties => ({
    animation: `orbit-spin ${seconds}s linear infinite ${isReverse ? "reverse" : "normal"}`,
  });

  return (
    <div
      className="absolute rounded-full border border-dashed border-primary/30"
      style={{ inset: ring.inset, ...spin(ring.isReverse, ring.durationSeconds) }}
    >
      {ring.members.map((member) => (
        <div
          key={member.personIndex}
          className="absolute inset-0"
          style={{ transform: `rotate(${member.angle}deg)` }}
        >
          <div
            className="absolute top-0 left-1/2 aspect-square"
            style={{
              width: `${ring.sizePercent}%`,
              margin: `-${ring.sizePercent / 2}% 0 0 -${ring.sizePercent / 2}%`,
              transform: `rotate(${-member.angle}deg)`,
            }}
          >
            <div className="size-full" style={spin(!ring.isReverse, ring.durationSeconds)}>
              <PersonAvatar person={PEOPLE[member.personIndex]} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface CrowdSceneProps {
  children: React.ReactNode;
  ariaLabelledBy: string;
  isCompact?: boolean;
  className?: string;
}

export function CrowdScene({
  children,
  ariaLabelledBy,
  isCompact = false,
  className,
}: CrowdSceneProps) {
  return (
    <section
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "orbit-motion relative isolate overflow-hidden rounded-3xl border bg-background pb-8",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-accent/70 to-transparent"
      />

      <div
        data-hero
        className={cn(
          "relative z-30 mx-auto max-w-3xl px-5 text-center",
          isCompact ? "pt-8 sm:pt-10" : "pt-10 sm:pt-14",
        )}
      >
        {children}
      </div>

      <div
        role="img"
        data-hero-stage
        aria-label="Clientes ao redor de um relógio marcando horários sozinhos"
        className={cn(
          "relative mx-auto mt-8 aspect-square w-full",
          isCompact ? "max-w-[18rem] sm:max-w-[22rem]" : "max-w-[22rem] sm:max-w-[30rem]",
        )}
      >
        <div
          aria-hidden="true"
          className="absolute inset-[6%] rounded-full bg-gradient-to-br from-accent to-secondary"
        />
        {RINGS.map((ring) => (
          <OrbitRing key={ring.inset} ring={ring} />
        ))}

        <div aria-hidden="true" className="absolute top-1/2 left-1/2 -mt-[10.5%] -ml-[10.5%] w-[21%]">
          <span
            className="absolute inset-0 rounded-full bg-primary"
            style={{ animation: "orbit-ripple 3.2s ease-out infinite" }}
          />
          <span
            className="absolute inset-0 rounded-full bg-primary"
            style={{ animation: "orbit-ripple 3.2s ease-out 1.6s infinite" }}
          />
          <BrandMark
            className="relative size-full rounded-[28%] shadow-lg"
          />
        </div>

        {NOTICES.map((notice) => (
          <div
            key={notice.title}
            aria-hidden="true"
            className={cn(
              "absolute flex w-[58%] items-center gap-2 rounded-2xl border bg-card p-2 pr-3 shadow-lg",
              notice.position,
            )}
            style={{
              animation: `orbit-pop 12s ease-in-out ${notice.delaySeconds}s infinite both`,
            }}
          >
            <span
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full text-accent-foreground",
                notice.tint,
              )}
            >
              <Check className="size-4" strokeWidth={3} />
            </span>
            <span className="flex min-w-0 flex-col">
              <strong className="text-xs font-extrabold text-foreground">{notice.title}</strong>
              <span className="text-[0.7rem] leading-tight font-medium text-muted-foreground">
                {notice.text}
              </span>
            </span>
          </div>
        ))}
      </div>

      <div className="relative z-30 mt-6 flex justify-center px-5" aria-hidden="true">
        <div className="flex items-center gap-2 rounded-full border bg-card py-1.5 pr-4 pl-1.5 text-sm shadow-md">
          <span className="rounded-full bg-accent px-2.5 py-0.5 font-mono text-xs text-accent-foreground">
            Seu link
          </span>
          <span className="font-medium text-foreground">{BOOKING_LINK_TEXT}</span>
        </div>
      </div>
    </section>
  );
}
