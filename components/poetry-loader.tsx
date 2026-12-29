"use client";

import { useRef } from "react";
import { gsap, useMotion } from "@/lib/gsap";
import { cn } from "@/lib/utils";

const SCRIBBLE =
  "M10 74 C22 44 34 44 32 66 C30 84 46 78 54 60 C62 44 72 50 66 66 C62 80 80 78 88 62 C96 46 106 52 100 68 C98 82 122 76 150 64";

export function PoetryLoader({
  label = "Dipping the quill…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);

  useMotion(() => {
    const timing = { duration: 1.8, ease: "sine.inOut" };
    gsap
      .timeline({ repeat: -1, repeatDelay: 0.15 })
      .from(".ink", { drawSVG: "0%", ...timing })
      .to(
        ".quill",
        {
          motionPath: {
            path: ".ink",
            align: ".ink",
            alignOrigin: [0, 1],
          },
          immediateRender: true,
          ...timing,
        },
        0,
      )
      .to(".ink", { drawSVG: "100% 100%", duration: 0.7, ease: "power2.in" });
  }, svg);

  return (
    <div
      role="status"
      className={cn(
        "flex min-h-[60vh] flex-col items-center justify-center gap-3",
        className,
      )}
    >
      <svg
        ref={svg}
        viewBox="0 0 190 96"
        className="w-48 overflow-visible"
        fill="none"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path className="ink stroke-bloom" d={SCRIBBLE} />
        <g className="quill stroke-foreground" transform="translate(148 42)">
          <path d="M12.67 19a2 2 0 0 0 1.416-.588l6.154-6.172a6 6 0 0 0-8.49-8.49L5.586 9.914A2 2 0 0 0 5 11.328V18a1 1 0 0 0 1 1z" />
          <path d="M16 8 2 22" />
          <path d="M17.5 15H9" />
        </g>
      </svg>
      <p className="text-lg italic text-muted-foreground">{label}</p>
    </div>
  );
}
