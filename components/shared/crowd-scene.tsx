"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { animate } from "framer-motion";
import { Check } from "lucide-react";
import { BrandMark } from "@/components/layout/brand-mark";
import { cn } from "@/lib/utils";

const MAX_CROWD = 30;
const SLOT_COUNT = 3;
const REM = 16;
const BOOKING_LINK_TEXT = "horacertaapp.vercel.app/seu-espaco";
const PEEP_ASSET_BASE_URL =
  "https://wbarljqnwyapytycfglm.supabase.co/storage/v1/object/public/canvas_assets/c5b084d7-d978-4942-8775-19c92226e9c1";
const PEEP_IDS = [
  "381d6479-f5b5-49ca-82f3-474c87c62996",
  "9df39fca-20db-4273-bf7e-488d04a13321",
  "3c8ee64a-67b3-4a2c-84d5-c665c725e7c5",
  "3ccafa92-f479-4885-a6fb-0af92993b7f6",
  "735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0",
  "3f775475-8920-4f55-b7c1-16bf192a0b1f",
  "b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca",
  "4bd0452d-b321-4488-b57a-0c52dc73ceb1",
  "5d3553c5-a46f-4238-bcb5-02ff60b0f907",
  "6669baf9-e6d8-476b-abd4-e3d52517aee8",
  "2a2fffcb-9e4e-4610-a2ec-c2c334e29001",
  "742a5c0b-c77f-4ab3-96eb-dbca387f5ff8",
  "da0b3073-d6fd-46d2-a1f6-747fbfedf2b1",
  "d9738cd5-9685-47c4-9eab-e004c4d83776",
  "706557e0-8408-4b07-bcab-2968cf4c493e",
  "45a054f3-181d-4746-983d-12be5078e2f0",
  "38ab3806-883c-4868-9198-a1db96941d06",
  "6a165ed6-e6e5-4695-9aff-bd2cd51c4b1e",
  "c5d7e55b-3899-4297-8632-a5f6a186ac05",
  "25b3470e-e046-42f5-9b36-591d37e72d28",
];
const PEEP_URLS = PEEP_IDS.map((id) => `${PEEP_ASSET_BASE_URL}/${id}.svg`);

const REACHES = [
  { tag: "Barbearia", need: "Precisa cortar o cabelo?", reply: "Sexta, 14:00 · Corte" },
  { tag: "Unhas", need: "Unha feita para o casamento?", reply: "Sábado, 9:30 · Esmaltação" },
  { tag: "Cílios", need: "Hora de renovar os cílios?", reply: "Terça, 16:00 · Volume" },
  { tag: "Massagem", need: "Aquela massagem relaxante?", reply: "Quinta, 19:00 · 60 min" },
];

interface Walker {
  index: number;
  depth: number;
  width: number;
  height: number;
  baseline: number;
  dir: 1 | -1;
  speed: number;
  x: number;
  px: number;
  v: number;
  phase: number;
  freq: number;
  bob: number;
  state: "walk" | "locked" | "read";
  reached: boolean;
}

interface ReachSlot {
  walker: Walker | null;
  startedAt: number;
  stage: number;
  reach: (typeof REACHES)[number];
  headX: number;
  tipY: number;
}

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const easeInOut = (k: number) =>
  k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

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
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const crowdRef = useRef<HTMLDivElement>(null);
  const beaconRef = useRef<HTMLDivElement>(null);
  const composeRef = useRef<HTMLDivElement>(null);
  const composeTextRef = useRef<HTMLSpanElement>(null);
  const personRefs = useRef<(HTMLDivElement | null)[]>([]);
  const figureRefs = useRef<(HTMLDivElement | null)[]>([]);
  const peepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const badgeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tipRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tipBoxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tipTagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tipTextRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const peeps = useMemo(() => {
    const random = createRandom(7);
    return Array.from(
      { length: MAX_CROWD },
      (_, index) =>
        PEEP_URLS[(index + Math.floor(random() * PEEP_URLS.length)) % PEEP_URLS.length],
    );
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const crowd = crowdRef.current;
    const beacon = beaconRef.current;
    const compose = composeRef.current;
    const composeText = composeTextRef.current;
    const context = canvas?.getContext("2d");
    if (!root || !canvas || !crowd || !beacon || !compose || !composeText || !context) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const random = createRandom(prefersReducedMotion ? 11 : Date.now() % 1e9);
    const accentColor =
      getComputedStyle(document.documentElement).getPropertyValue("--primary").trim() ||
      "#2e7d5b";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const fadedFilter = (walker: Walker) =>
      `blur(${((1 - walker.depth) * 1.6).toFixed(2)}px) contrast(${(0.36 + 0.3 * walker.depth).toFixed(2)}) brightness(${(1 / (0.68 + 0.15 * walker.depth)).toFixed(2)})`;
    const glowFilter = (strength: number, blurPx: number) =>
      `drop-shadow(0 0 ${blurPx}px color-mix(in srgb, ${accentColor} ${strength}%, transparent))`;

    let width = 0;
    let height = 0;
    let crowdTop = 0;
    let crowdHeight = 0;
    let beaconX = 0;
    let beaconY = 0;
    const walkers: Walker[] = [];

    function placeWalker(walker: Walker, anywhere: boolean) {
      walker.depth = random();
      walker.width = REM * (4.6 + walker.depth * 4.2);
      walker.height = walker.width * 1.35;
      walker.baseline = crowdTop + crowdHeight * (0.42 + walker.depth * 0.55);
      walker.dir = random() < 0.5 ? 1 : -1;
      walker.speed = 2.2 + random() * 2.8;
      walker.x = anywhere ? random() * 100 : walker.dir > 0 ? -8 : 108;
      walker.v = 1;
      walker.phase = random() * Math.PI * 2;
      walker.freq = 1.5 + walker.speed * 0.25;
      walker.state = "walk";
      walker.reached = false;

      const element = personRefs.current[walker.index];
      const peep = peepRefs.current[walker.index];
      const badge = badgeRefs.current[walker.index];
      if (!element || !peep || !badge) return;
      element.style.width = `${walker.width}px`;
      element.style.height = `${walker.height}px`;
      element.style.zIndex = String(10 + Math.floor(walker.depth * 50));
      peep.style.transform = `scaleX(${walker.dir})`;
      peep.style.filter = fadedFilter(walker);
      badge.style.transform = "scale(0)";
    }

    function measure() {
      width = root!.clientWidth;
      height = root!.clientHeight;
      canvas!.width = width * dpr;
      canvas!.height = height * dpr;
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);
      crowdTop = crowd!.offsetTop;
      crowdHeight = crowd!.offsetHeight;
      const rootRect = root!.getBoundingClientRect();
      const beaconRect = beacon!.getBoundingClientRect();
      beaconX = beaconRect.left - rootRect.left + beaconRect.width / 2;
      beaconY = beaconRect.top - rootRect.top + beaconRect.height / 2;
    }

    measure();
    const crowdSize = Math.max(10, Math.min(MAX_CROWD, Math.round(width / 46)));
    personRefs.current.forEach((element, index) => {
      if (!element) return;
      element.style.display = index < crowdSize ? "block" : "none";
    });
    for (let index = 0; index < crowdSize; index++) {
      const walker = { index } as Walker;
      placeWalker(walker, true);
      walkers.push(walker);
    }

    const resizeObserver = new ResizeObserver(() => {
      measure();
      walkers.forEach((walker) => {
        walker.baseline = crowdTop + crowdHeight * (0.42 + walker.depth * 0.55);
      });
    });
    resizeObserver.observe(root);

    const slots: ReachSlot[] = Array.from({ length: SLOT_COUNT }, () => ({
      walker: null,
      startedAt: 0,
      stage: 0,
      reach: REACHES[0],
      headX: 0,
      tipY: 0,
    }));
    let reachIndex = 0;
    let side = 1;
    let nextStartAt = 0.8;
    let composer: { startedAt: number; slot: ReachSlot } | null = null;

    const pop = (element: HTMLElement | null, isVisible: boolean) => {
      if (!element) return;
      animate(
        element,
        { scale: isVisible ? [0, 1] : [1, 0], opacity: isVisible ? [0, 1] : [1, 0] },
        isVisible
          ? { type: "spring", stiffness: 420, damping: 22 }
          : { duration: 0.2 },
      );
    };

    const headOf = (walker: Walker): [number, number] => [
      walker.px,
      walker.baseline - walker.height + walker.bob + walker.height * 0.3,
    ];

    function pickWalker() {
      const activeX = slots.filter((slot) => slot.walker).map((slot) => slot.headX);
      const center = width / 2;
      let candidates = walkers.filter((walker) => {
        if (walker.state !== "walk" || walker.reached || walker.depth < 0.4) return false;
        const future = walker.px + ((walker.dir * walker.speed) / 100) * width * 2.6;
        return (
          walker.px > width * 0.12 &&
          walker.px < width * 0.88 &&
          future > width * 0.08 &&
          future < width * 0.92 &&
          Math.abs(walker.px - center) > 90 &&
          activeX.every((x) => Math.abs(x - walker.px) > Math.min(360, width * 0.45))
        );
      });
      const preferred = candidates.filter((walker) => (walker.px - center) * side > 0);
      if (preferred.length) candidates = preferred;
      if (!candidates.length) return null;
      side = -side;
      return candidates[Math.floor(random() * candidates.length)];
    }

    function startReach(now: number) {
      const slot = slots.find((candidate) => !candidate.walker);
      if (!slot) {
        nextStartAt = now + 0.3;
        return;
      }
      const walker = pickWalker();
      if (!walker) {
        nextStartAt = now + 0.3;
        return;
      }
      slot.walker = walker;
      slot.reach = REACHES[reachIndex++ % REACHES.length];
      slot.startedAt = now;
      slot.stage = 0;
      nextStartAt = now + 2.6;
      walker.state = "locked";
      const element = personRefs.current[walker.index];
      const peep = peepRefs.current[walker.index];
      if (element) element.style.zIndex = "70";
      if (peep) {
        peep.style.filter = "none";
        peep.style.transform = `scaleX(${walker.dir}) scale(1.07)`;
      }
    }

    function drawCalendarIcon(x: number, y: number, scale: number) {
      context!.save();
      context!.translate(x, y);
      context!.scale(scale, scale);
      context!.shadowColor = accentColor;
      context!.shadowBlur = 12;
      context!.fillStyle = "#ffffff";
      context!.strokeStyle = accentColor;
      context!.lineWidth = 2;
      context!.beginPath();
      context!.roundRect(-13, -11, 26, 22, 5);
      context!.fill();
      context!.shadowBlur = 0;
      context!.stroke();
      context!.beginPath();
      context!.moveTo(-13, -4);
      context!.lineTo(13, -4);
      context!.stroke();
      context!.beginPath();
      context!.moveTo(-5, 3);
      context!.lineTo(-1, 6.5);
      context!.lineTo(6, -0.5);
      context!.stroke();
      context!.restore();
    }

    function drawReach(slot: ReachSlot, age: number, now: number, headX: number, headY: number) {
      const walker = slot.walker!;
      const control: [number, number] = [
        (beaconX + headX) / 2,
        Math.min(beaconY, headY) - (24 + Math.abs(headX - beaconX) * 0.08),
      ];
      const pointAt = (u: number): [number, number] => {
        const v = 1 - u;
        return [
          v * v * beaconX + 2 * v * u * control[0] + u * u * headX,
          v * v * beaconY + 2 * v * u * control[1] + u * u * headY,
        ];
      };
      const strokeSegment = (from: number, to: number, steps: number) => {
        context!.beginPath();
        for (let i = 0; i <= steps; i++) {
          const [x, y] = pointAt(from + ((to - from) * i) / steps);
          if (i === 0) context!.moveTo(x, y);
          else context!.lineTo(x, y);
        }
        context!.stroke();
      };

      context!.strokeStyle = accentColor;
      context!.lineCap = "round";

      if (age < 3.75) {
        const radius = walker.width * 0.27;
        const progress = Math.min(1, age / 0.5);
        const eased = 1 - Math.pow(1 - progress, 3);
        context!.save();
        context!.translate(headX, headY);
        context!.rotate(now * 1.2);
        context!.globalAlpha = 0.85 * progress;
        context!.lineWidth = 2;
        context!.setLineDash([radius * 0.5, radius * 0.3]);
        context!.beginPath();
        context!.arc(0, 0, radius * (2.2 - 1.2 * eased), 0, Math.PI * 2);
        context!.stroke();
        context!.restore();
      }

      if (age < 6.2) {
        context!.save();
        context!.lineWidth = 1.3;
        if (age < 3.75) {
          context!.globalAlpha = 0.55;
          context!.setLineDash([3, 6]);
          context!.lineDashOffset = -now * 24;
          strokeSegment(0, Math.min(1, age / 0.6), 28);
        } else {
          context!.globalAlpha = 0.35 * Math.min(1, (6.2 - age) / 0.4);
          strokeSegment(0, 1, 28);
        }
        context!.restore();
      }

      if (age >= 2.9 && age < 3.75) {
        const u = easeInOut((age - 2.9) / 0.85);
        context!.save();
        for (let i = 0; i < 12; i++) {
          const to = u - (0.4 * i) / 12;
          const from = u - (0.4 * (i + 1)) / 12;
          if (to <= 0) break;
          const fade = 1 - i / 12;
          context!.globalAlpha = fade * 0.8;
          context!.lineWidth = 5 * fade + 1;
          strokeSegment(Math.max(0, from), to, 3);
        }
        context!.restore();
        const [x, y] = pointAt(u);
        drawCalendarIcon(x, y, Math.min(1, (age - 2.9) / 0.15));
      }

      if (age >= 3.75 && age < 4.4) {
        const progress = (age - 3.75) / 0.65;
        const eased = 1 - Math.pow(1 - progress, 3);
        context!.save();
        context!.globalAlpha = 1 - progress;
        context!.lineWidth = 2.5;
        context!.beginPath();
        context!.arc(headX, headY, walker.width * (0.2 + eased * 0.32), 0, Math.PI * 2);
        context!.stroke();
        context!.restore();
      }

      if (age >= 5.3 && age < 6) {
        const u = 1 - easeInOut((age - 5.3) / 0.7);
        const [x, y] = pointAt(u);
        context!.save();
        context!.shadowColor = accentColor;
        context!.shadowBlur = 12;
        context!.fillStyle = accentColor;
        context!.beginPath();
        context!.arc(x, y, 6, 0, Math.PI * 2);
        context!.fill();
        context!.shadowBlur = 0;
        context!.fillStyle = "#ffffff";
        context!.beginPath();
        context!.arc(x, y, 2.4, 0, Math.PI * 2);
        context!.fill();
        context!.restore();
      }
    }

    function setTip(slotIndex: number, tag: string, text: string, isReply: boolean) {
      const tagElement = tipTagRefs.current[slotIndex];
      const textElement = tipTextRefs.current[slotIndex];
      const box = tipBoxRefs.current[slotIndex];
      if (!tagElement || !textElement || !box) return;
      tagElement.textContent = tag;
      textElement.textContent = text;
      box.dataset.reply = isReply ? "true" : "false";
    }

    function tick(now: number, delta: number) {
      for (const walker of walkers) {
        const targetVelocity = walker.state === "walk" ? 1 : walker.state === "locked" ? 0.35 : 0;
        walker.v += (targetVelocity - walker.v) * Math.min(1, delta * 5);
        walker.x += walker.dir * walker.speed * walker.v * delta;
        if ((walker.x > 110 || walker.x < -10) && walker.state === "walk") {
          placeWalker(walker, false);
        }
        const swing = Math.sin(now * Math.PI * walker.freq + walker.phase);
        walker.bob = -Math.abs(swing) * (1.5 + 2.5 * walker.depth) * walker.v;
        walker.px = (walker.x / 100) * width;
        const element = personRefs.current[walker.index];
        if (element) {
          element.style.transform = `translate3d(${(walker.px - walker.width / 2).toFixed(1)}px,${(walker.baseline - walker.height + walker.bob).toFixed(1)}px,0) rotate(${(swing * 0.8 * walker.v).toFixed(2)}deg)`;
        }
      }

      if (prefersReducedMotion) return;

      if (now >= nextStartAt) startReach(now);
      context!.clearRect(0, 0, width, height);

      slots.forEach((slot, slotIndex) => {
        const walker = slot.walker;
        if (!walker) return;
        const age = now - slot.startedAt;
        const tip = tipRefs.current[slotIndex];
        const tipBox = tipBoxRefs.current[slotIndex];
        const element = personRefs.current[walker.index];
        const figure = figureRefs.current[walker.index];
        const peep = peepRefs.current[walker.index];
        const badge = badgeRefs.current[walker.index];

        if (slot.stage < 1 && age >= 0.9) {
          slot.stage = 1;
          setTip(slotIndex, slot.reach.tag, slot.reach.need, false);
          pop(tipBox, true);
        }
        if (slot.stage < 2 && age >= 1.8) {
          slot.stage = 2;
          composer = { startedAt: now, slot };
          composeText!.textContent = "";
          pop(compose, true);
        }
        if (slot.stage < 3 && age >= 2.9) {
          slot.stage = 3;
          if (composer?.slot === slot) {
            pop(compose, false);
            composer = null;
          }
          animate(beacon!, { scale: [1, 1.14, 1] }, { duration: 0.45 });
        }
        if (slot.stage < 4 && age >= 3.75) {
          slot.stage = 4;
          walker.state = "read";
          walker.reached = true;
          if (peep) peep.style.filter = glowFilter(60, 14);
          if (figure) {
            animate(figure, { y: [0, -26, 0] }, { duration: 0.6, ease: [0.3, 0, 0.3, 1] });
          }
        }
        if (slot.stage < 5 && age >= 4.45) {
          slot.stage = 5;
          setTip(slotIndex, "Agendou", slot.reach.reply, true);
          if (tipBox) animate(tipBox, { rotateX: [90, 0] }, { type: "spring", stiffness: 480, damping: 20 });
        }
        if (slot.stage < 6 && age >= 6) {
          slot.stage = 6;
          animate(beacon!, { scale: [1, 1.08, 1] }, { duration: 0.45 });
          if (badge) animate(badge, { scale: [0, 1] }, { type: "spring", stiffness: 500, damping: 18 });
        }
        if (slot.stage < 7 && age >= 6.7) {
          slot.stage = 7;
          pop(tipBox, false);
          walker.state = "walk";
          if (element) element.style.zIndex = String(10 + Math.floor(walker.depth * 50));
          if (peep) {
            peep.style.transform = `scaleX(${walker.dir})`;
            peep.style.filter = glowFilter(45, 8);
          }
        }
        if (age >= 7.1) {
          slot.walker = null;
          return;
        }

        const [headX, headY] = headOf(walker);
        slot.headX = headX;
        slot.tipY = headY - walker.height * 0.2 - 10;
        if (tip) {
          tip.style.transform = `translate(${headX.toFixed(1)}px,${slot.tipY.toFixed(1)}px)`;
        }
        drawReach(slot, age, now, headX, headY);
      });

      if (composer) {
        const typed = Math.ceil(
          Math.min(1, (now - composer.startedAt) / 0.8) * BOOKING_LINK_TEXT.length,
        );
        composeText!.textContent = BOOKING_LINK_TEXT.slice(0, typed);
      }
    }

    let frameId = 0;
    if (prefersReducedMotion) {
      tick(0, 0);
    } else {
      let lastTime = performance.now();
      let elapsed = 0;
      const loop = (time: number) => {
        const delta = Math.min(0.25, Math.max(0, (time - lastTime) / 1000));
        lastTime = time;
        elapsed += delta;
        tick(elapsed, delta);
        frameId = requestAnimationFrame(loop);
      };
      frameId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "relative isolate overflow-hidden rounded-3xl border bg-background",
        isCompact ? "pb-[12rem] sm:pb-[15rem]" : "pb-[17rem] sm:pb-[20rem]",
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -bottom-24 -left-16 size-[28rem] rounded-full bg-scene-lime/35 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 size-[26rem] rounded-full bg-scene-mint/30 blur-3xl" />
        <div className="absolute -right-20 -bottom-20 size-[28rem] rounded-full bg-scene-sky/40 blur-3xl" />
        <div className="absolute inset-x-[-20%] -top-1/2 h-full rounded-[50%] bg-card/90 blur-2xl" />
      </div>

      <div
        className={cn(
          "relative z-30 mx-auto max-w-3xl px-5 text-center",
          isCompact ? "pt-8 sm:pt-10" : "pt-10 sm:pt-14",
        )}
      >
        {children}

        <div
          ref={beaconRef}
          aria-hidden="true"
          className={cn("relative mx-auto", isCompact ? "mt-7 size-12" : "mt-10 size-16")}
        >
          <BrandMark
            className={cn(
              "rounded-2xl shadow-lg ring-4 ring-card/70",
              isCompact ? "size-12" : "size-16",
            )}
          />
        </div>
        <div className="relative mt-3 flex h-8 justify-center" aria-hidden="true">
          <div
            ref={composeRef}
            className="flex h-8 scale-0 items-center gap-2 rounded-full border bg-card/95 py-0 pr-3.5 pl-1.5 text-sm whitespace-nowrap opacity-0 shadow-md"
          >
            <span className="rounded-full bg-accent px-2 py-0.5 font-mono text-xs text-accent-foreground">
              Seu link
            </span>
            <span ref={composeTextRef} className="font-medium text-foreground" />
            <span className="h-3.5 w-px animate-pulse bg-primary" />
          </div>
        </div>
      </div>

      <div
        ref={crowdRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 z-10",
          isCompact ? "h-[11rem] sm:h-[14rem]" : "h-[16rem] sm:h-[19rem]",
        )}
      />

      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        {peeps.map((peepUrl, index) => (
          <div
            key={index}
            ref={(element) => {
              personRefs.current[index] = element;
            }}
            className="absolute top-0 left-0 hidden will-change-transform"
          >
            <div
              ref={(element) => {
                figureRefs.current[index] = element;
              }}
              className="size-full origin-bottom"
            >
              <div
                ref={(element) => {
                  peepRefs.current[index] = element;
                }}
                className="relative size-full transition-[filter,transform] duration-500"
              >
                <Image
                  src={peepUrl}
                  alt=""
                  fill
                  unoptimized
                  draggable={false}
                  sizes="10rem"
                  className="object-contain"
                />
              </div>
            </div>
            <span
              ref={(element) => {
                badgeRefs.current[index] = element;
              }}
              className="absolute top-[8%] left-[64%] flex size-6 scale-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md ring-2 ring-card"
            >
              <Check className="size-3.5" strokeWidth={3.2} />
            </span>
          </div>
        ))}
      </div>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 size-full"
      />

      {Array.from({ length: SLOT_COUNT }, (_, slotIndex) => (
        <div
          key={slotIndex}
          ref={(element) => {
            tipRefs.current[slotIndex] = element;
          }}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-40 will-change-transform"
        >
          <div className="-translate-x-1/2 -translate-y-full">
            <div
              ref={(element) => {
                tipBoxRefs.current[slotIndex] = element;
              }}
              data-reply="false"
              className="group relative flex h-9 origin-bottom scale-0 items-center gap-2 rounded-xl border bg-card pr-3 pl-1.5 text-sm font-semibold whitespace-nowrap text-foreground opacity-0 shadow-lg data-[reply=true]:font-medium"
            >
              <span
                ref={(element) => {
                  tipTagRefs.current[slotIndex] = element;
                }}
                className="rounded-md bg-amber-surface px-2 py-0.5 text-xs font-semibold text-amber-text group-data-[reply=true]:bg-sage-surface group-data-[reply=true]:text-sage-text"
              />
              <span
                ref={(element) => {
                  tipTextRefs.current[slotIndex] = element;
                }}
              />
              <span className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rotate-45 border-r border-b bg-card" />
            </div>
          </div>
        </div>
      ))}
    </section>
  );
}
