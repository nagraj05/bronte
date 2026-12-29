"use client";

import { useRef } from "react";
import { gsap, SplitText, useMotion } from "@/lib/gsap";

/** An h1 whose letters (or words, for long titles) are blown into place. */
export function GustHeading({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const byWord = children.length > 32;

  useMotion(
    () => {
      SplitText.create(ref.current, {
        type: byWord ? "words" : "words,chars",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(byWord ? self.words : self.chars, {
            opacity: 0,
            x: -50,
            y: () => gsap.utils.random(-18, 18),
            skewX: 28,
            duration: 0.9,
            ease: "power3.out",
            stagger: { amount: 0.4 },
          }),
      });
    },
    ref,
    [children],
  );

  return (
    <h1 ref={ref} key={children} className={className}>
      {children}
    </h1>
  );
}
