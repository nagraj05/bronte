"use client";

import { useRef } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { ArrowRight } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { Moor } from "@/components/moor";
import { useVeil } from "@/components/veil";
import { gsap, MOTION_OK, useMotion } from "@/lib/gsap";
import { windAt } from "@/lib/wind";

export default function LandingPage() {
  const page = useRef<HTMLDivElement>(null);
  const grow = useRef({ value: 1 });
  const leave = useVeil();
  const { resolvedTheme } = useTheme();

  useMotion(() => {
    gsap
      .timeline({ defaults: { ease: "power3.out" } })
      .set(".intro", { visibility: "visible" })
      .fromTo(
        grow.current,
        { value: 0 },
        { value: 1, duration: 1.8, ease: "back.out(1.4)" },
        0,
      )
      .from(
        ".letter",
        { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.07 },
        0.15,
      )
      .from(
        ".aside",
        { opacity: 0, x: -32, skewX: 12, duration: 0.8, stagger: 0.1 },
        0.75,
      );

    // The lettering leans in the same wind as the grass
    const letters = gsap.utils.toArray<HTMLElement>(".letter").map((el) => ({
      el,
      lean: gsap.quickSetter(el, "skewX", "deg"),
      x: 0,
    }));
    const measure = () => {
      for (const letter of letters) {
        const rect = letter.el.getBoundingClientRect();
        letter.x = rect.left + rect.width / 2;
      }
    };
    const sway = (time: number) => {
      for (const { lean, x } of letters) lean(-6 * windAt(x, time));
    };
    measure();
    window.addEventListener("resize", measure);
    gsap.ticker.add(sway);
    return () => {
      window.removeEventListener("resize", measure);
      gsap.ticker.remove(sway);
    };
  }, page);

  // A new sun or moon rises whenever the theme changes
  useMotion(
    () => {
      gsap.from(".disc", {
        y: () => window.innerHeight * 0.9,
        duration: 2,
        ease: "power3.out",
      });
    },
    page,
    [resolvedTheme],
  );

  const enter = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const newTab =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (newTab || !window.matchMedia(MOTION_OK).matches) return;
    event.preventDefault();
    gsap.to(grow.current, {
      value: 7,
      duration: 0.95,
      ease: "power3.inOut",
      overwrite: true,
    });
    leave("/dashboard");
  };

  return (
    <div
      ref={page}
      className="relative isolate flex min-h-svh flex-col justify-between overflow-hidden"
    >
      <div className="disc absolute top-[34svh] right-[9vw] -z-10 size-[min(70vw,58svh)] md:top-[12svh] md:size-[min(58vw,58svh)] rounded-full bg-disc" />
      <Moor layers={["far"]} grow={grow} className="-z-10" />

      <header className="intro relative z-20 flex items-start justify-between gap-6 p-6 md:p-10">
        <div className="flex flex-col items-start gap-6">
          <p className="aside max-w-[17ch] text-[clamp(1.5rem,2.4vw,2.1rem)] leading-[1.2] italic">
            &ldquo;A library of verses, where ink meets eternity.&rdquo;
          </p>
          <div className="aside">
            <Link
              href="/dashboard"
              onClick={enter}
              className="group inline-flex items-center gap-3 rounded-full bg-primary py-3 pr-5 pl-6 text-lg leading-none text-primary-foreground transition-colors duration-200 hover:bg-bloom hover:text-bloom-foreground"
            >
              Enter the Library
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </div>
        </div>
        <ModeToggle />
      </header>

      <h1
        aria-label="Bronte"
        className="intro relative mb-[9svh] md:mb-[7svh] text-center text-[min(31vw,60svh)] leading-[0.95] font-medium tracking-[-0.03em] whitespace-nowrap italic select-none"
      >
        {Array.from("Bronte", (letter, i) => (
          <span
            key={i}
            aria-hidden
            className="letter inline-block origin-[50%_80%]"
          >
            {letter}
          </span>
        ))}
      </h1>

      <Moor layers={["mid", "near"]} grow={grow} className="z-10" />

      <footer className="absolute inset-x-0 bottom-2 z-20 text-center text-sm text-moor-text">
        © {new Date().getFullYear()} Bronte
      </footer>
    </div>
  );
}
