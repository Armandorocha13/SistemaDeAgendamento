"use client";

import { useEffect, useRef, useState } from "react";
import { BRAND_INTRO_COOKIE, BRAND_INTRO_DONE_EVENT } from "@/lib/constants";

const CENTER = "24 24";

function markIntroAsSeen() {
  document.cookie = `${BRAND_INTRO_COOKIE}=1; path=/; samesite=lax`;
  window.dispatchEvent(new Event(BRAND_INTRO_DONE_EVENT));
}

export function BrandIntro() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      markIntroAsSeen();
      const frame = window.requestAnimationFrame(() => setIsVisible(false));
      return () => window.cancelAnimationFrame(frame);
    }

    const html = document.documentElement;
    const previousOverflow = html.style.overflow;
    html.style.overflow = "hidden";

    let isCancelled = false;
    let removeSkipListeners = () => {};
    let killTimeline = () => {};

    function finish() {
      html.style.overflow = previousOverflow;
      markIntroAsSeen();
      setIsVisible(false);
    }

    async function play() {
      const { gsap } = await import("gsap");
      if (isCancelled || !root) return;

      const select = (name: string) => root.querySelector(`[data-intro="${name}"]`);
      const words = { hora: select("hora"), certa: select("certa") };
      const travel = Math.max(window.innerWidth * 0.55, 260);

      root.style.animation = "none";
      gsap.set(root.querySelectorAll("[data-intro-hidden]"), { autoAlpha: 1 });

      const timeline = gsap.timeline({ onComplete: finish });
      timeline
        .from(select("tile"), {
          scale: 0,
          rotation: -120,
          svgOrigin: CENTER,
          duration: 0.8,
          ease: "back.out(1.8)",
        })
        .to(select("ring"), { strokeDashoffset: 0, duration: 0.9, ease: "power2.inOut" }, "-=0.35")
        .set(select("ring"), { strokeDasharray: "none" })
        .from(select("hands"), { autoAlpha: 0, duration: 0.2 }, "-=0.5")
        .to(select("minute"), { rotation: 1080, svgOrigin: CENTER, duration: 1.6, ease: "power3.inOut" }, "<")
        .to(select("hour"), { rotation: 150, svgOrigin: CENTER, duration: 1.6, ease: "power3.inOut" }, "<")
        .addLabel("impact", "-=0.55")
        .from(words.hora, { x: -travel, autoAlpha: 0, duration: 0.75, ease: "power4.in" }, "impact-=0.75")
        .from(words.certa, { x: travel, autoAlpha: 0, duration: 0.75, ease: "power4.in" }, "<")
        .to(words.hora, { x: 10, scaleX: 0.86, transformOrigin: "100% 50%", duration: 0.08, ease: "none" }, "impact")
        .to(words.certa, { x: -10, scaleX: 0.86, transformOrigin: "0% 50%", duration: 0.08, ease: "none" }, "impact")
        .to([words.hora, words.certa], { x: 0, scaleX: 1, duration: 0.9, ease: "elastic.out(1, 0.35)" }, "impact+=0.08")
        .fromTo(
          select("wave"),
          { scale: 0.2, autoAlpha: 0.55 },
          { scale: 2.6, autoAlpha: 0, duration: 0.9, ease: "power2.out", immediateRender: false },
          "impact",
        )
        .to(select("mark"), { y: -8, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out" }, "impact")
        .to(select("hands"), { autoAlpha: 0, duration: 0.15 }, "impact+=0.1")
        .to(select("check"), { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, "<")
        .set(select("check"), { strokeDasharray: "none" })
        .from(select("sun"), { scale: 0, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(4)" }, "<+=0.15")
        .to({}, { duration: 0.6 })
        .addLabel("exit")
        .to(select("content"), { y: -40, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, "exit")
        .to(root, { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "exit+=0.15");

      const skip = () => {
        if (timeline.time() < timeline.labels.exit) timeline.seek("exit");
      };
      const skipOnKey = (event: KeyboardEvent) => {
        if (event.key === "Escape" || event.key === "Enter" || event.key === " ") skip();
      };
      root.addEventListener("pointerdown", skip);
      window.addEventListener("keydown", skipOnKey);
      removeSkipListeners = () => {
        root.removeEventListener("pointerdown", skip);
        window.removeEventListener("keydown", skipOnKey);
      };
      killTimeline = () => timeline.kill();
    }

    void play();

    return () => {
      isCancelled = true;
      removeSkipListeners();
      killTimeline();
      html.style.overflow = previousOverflow;
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-brand-intro
      className="brand-intro fixed inset-0 z-[100] grid cursor-pointer place-items-center overflow-hidden bg-background"
    >
      <div data-intro="content" data-intro-hidden className="invisible flex flex-col items-center gap-6">
        <div data-intro="mark" className="relative size-28 sm:size-36">
          <span
            data-intro="wave"
            className="invisible absolute inset-0 rounded-[30%] border-[6px] border-primary"
          />
          <svg viewBox="0 0 48 48" className="relative size-full overflow-visible">
            <rect data-intro="tile" width="48" height="48" rx="12" className="fill-brand-tile" />
            <circle
              data-intro="ring"
              cx="24"
              cy="24"
              r="15"
              fill="none"
              strokeWidth="3"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              className="stroke-primary-foreground"
            />
            <g data-intro="hands" data-intro-hidden className="invisible">
              <line
                data-intro="minute"
                x1="24"
                y1="24"
                x2="24"
                y2="13"
                strokeWidth="2.6"
                strokeLinecap="round"
                className="stroke-brand-highlight"
              />
              <line
                data-intro="hour"
                x1="24"
                y1="24"
                x2="30"
                y2="24"
                strokeWidth="3.2"
                strokeLinecap="round"
                className="stroke-primary-foreground"
              />
            </g>
            <polyline
              data-intro="check"
              points="19.5,19.5 24,24 32,16"
              fill="none"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset="1"
              className="stroke-brand-highlight"
            />
            <circle data-intro="sun" cx="24" cy="9" r="2.4" className="fill-sun" />
          </svg>
        </div>
        <p className="flex text-5xl leading-none font-extrabold tracking-tighter text-foreground sm:text-7xl">
          <span data-intro="hora" className="inline-block">
            hora
          </span>
          <span data-intro="certa" className="inline-block text-primary">
            certa
          </span>
        </p>
      </div>
    </div>
  );
}
