"use client";

import { type RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  SplitText,
  DrawSVGPlugin,
  MotionPathPlugin,
);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** The house entrance: things arrive as if blown in from the left. */
export const GUST_FROM: gsap.TweenVars = { opacity: 0, x: -28, skewX: 14 };
export const GUST_TO: gsap.TweenVars = {
  opacity: 1,
  x: 0,
  skewX: 0,
  duration: 0.7,
  ease: "power3.out",
};

/**
 * useGSAP that only runs when the reader hasn't asked for reduced motion.
 * Content must therefore be fully visible in its un-animated state.
 */
export function useMotion(
  animate: () => void | (() => void),
  scope: RefObject<HTMLElement | SVGSVGElement | null>,
  dependencies: unknown[] = [],
) {
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, animate, scope.current ?? undefined);
    },
    { scope, dependencies, revertOnUpdate: true },
  );
}

/** Blow in each target as it scrolls into view. */
export function gustOnScroll(targets: string, stagger = 0.03) {
  const elements = gsap.utils.toArray<HTMLElement>(targets);
  if (elements.length === 0) return;
  gsap.set(elements, GUST_FROM);
  ScrollTrigger.batch(elements, {
    start: "top 94%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { ...GUST_TO, stagger, clearProps: "all" }),
  });
}

export { gsap, ScrollTrigger, SplitText };
