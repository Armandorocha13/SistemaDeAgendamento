"use client";

import { useEffect } from "react";
import { BRAND_INTRO_DONE_EVENT } from "@/lib/constants";

const EASE_SOFT = "expo.out";
const priceFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function waitForBrandIntro() {
  return new Promise<void>((resolve) => {
    if (!document.querySelector("[data-brand-intro]")) {
      resolve();
      return;
    }
    window.addEventListener(BRAND_INTRO_DONE_EVENT, () => resolve(), { once: true });
  });
}

export function ScrollEffects() {
  useEffect(() => {
    let isCancelled = false;
    let cleanup: (() => void) | undefined;

    async function setup() {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("gsap/SplitText"),
      ]);
      if (isCancelled) return;

      gsap.registerPlugin(ScrollTrigger, SplitText);
      const media = gsap.matchMedia();
      const introFinished = waitForBrandIntro();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        // Topo: o texto entra em sequência depois da abertura.
        const heroItems = gsap.utils.toArray<HTMLElement>("[data-hero] > *");
        const heroStage = document.querySelector<HTMLElement>("[data-hero-stage]");
        gsap.set(heroItems, { autoAlpha: 0, y: 48 });
        if (heroStage) gsap.set(heroStage, { autoAlpha: 0, scale: 0.85 });
        void introFinished.then(() => {
          gsap.to(heroItems, {
            autoAlpha: 1,
            y: 0,
            duration: 1.2,
            stagger: 0.14,
            ease: EASE_SOFT,
          });
          if (heroStage) {
            gsap.to(heroStage, { autoAlpha: 1, scale: 1, duration: 1.6, delay: 0.3, ease: EASE_SOFT });
          }
        });

        // Órbita do topo afunda mais devagar que a página (parallax).
        if (heroStage) {
          gsap.to(heroStage, {
            yPercent: 18,
            ease: "none",
            scrollTrigger: { trigger: heroStage, start: "top 60%", end: "bottom top", scrub: true },
          });
        }

        // Títulos: palavra por palavra, saindo de uma máscara.
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((heading) => {
          const split = SplitText.create(heading, { type: "words", mask: "words" });
          gsap.from(split.words, {
            yPercent: 110,
            duration: 1.1,
            stagger: 0.07,
            ease: "power4.out",
            scrollTrigger: { trigger: heading, start: "top 88%", once: true },
          });
        });

        // Bloco único: sobe, desfoca e entra em foco.
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((element) => {
          gsap.from(element, {
            autoAlpha: 0,
            y: 70,
            scale: 0.96,
            filter: "blur(10px)",
            duration: 1.3,
            ease: EASE_SOFT,
            clearProps: "filter",
            scrollTrigger: { trigger: element, start: "top 85%", once: true },
          });
        });

        // Grupos: filhos chegam um a um.
        gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((group) => {
          gsap.from(Array.from(group.children), {
            autoAlpha: 0,
            y: 60,
            rotationX: -12,
            scale: 0.95,
            filter: "blur(8px)",
            transformPerspective: 800,
            transformOrigin: "50% 0%",
            duration: 1.2,
            stagger: 0.16,
            ease: EASE_SOFT,
            clearProps: "filter",
            scrollTrigger: { trigger: group, start: "top 85%", once: true },
          });
        });

        // Preço conta de zero até o valor.
        gsap.utils.toArray<HTMLElement>("[data-count-to]").forEach((element) => {
          const target = Number(element.dataset.countTo);
          if (!Number.isFinite(target)) return;
          const counter = { value: 0 };
          element.textContent = priceFormatter.format(0);
          gsap.to(counter, {
            value: target,
            duration: 1.8,
            ease: "power2.out",
            onUpdate: () => {
              element.textContent = priceFormatter.format(counter.value);
            },
            scrollTrigger: { trigger: element, start: "top 85%", once: true },
          });
        });

        // Chamada final: cresce com a rolagem e depois revela o conteúdo.
        gsap.utils.toArray<HTMLElement>("[data-scrub-scale]").forEach((section) => {
          gsap.fromTo(
            section,
            { scale: 0.86, borderRadius: "4rem" },
            {
              scale: 1,
              borderRadius: "1.5rem",
              ease: "none",
              scrollTrigger: { trigger: section, start: "top bottom", end: "top 35%", scrub: 0.8 },
            },
          );
          gsap.from(section.querySelectorAll("[data-cta-item]"), {
            autoAlpha: 0,
            y: 40,
            duration: 1.1,
            stagger: 0.15,
            ease: EASE_SOFT,
            scrollTrigger: { trigger: section, start: "top 65%", once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((element) => {
          const distance = Number(element.dataset.parallax) || 40;
          gsap.to(element, {
            y: -distance,
            ease: "none",
            scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: true },
          });
        });
      });

      cleanup = () => media.revert();
    }

    void setup();

    return () => {
      isCancelled = true;
      cleanup?.();
    };
  }, []);

  return null;
}
