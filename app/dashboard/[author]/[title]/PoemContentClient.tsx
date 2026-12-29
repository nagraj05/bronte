"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import { usePoem } from "@/hooks/usePoem";
import type { Poem } from "@/services/poetryService";
import { GustHeading } from "@/components/gust-heading";
import { PoetryLoader } from "@/components/poetry-loader";
import { StateMessage } from "@/components/state-message";
import { gsap, GUST_FROM, GUST_TO, ScrollTrigger, useMotion } from "@/lib/gsap";

// Long unbroken verse is revealed in passages of this many lines
const PASSAGE = 14;

type Passage = { lines: string[]; endsStanza: boolean };

function toPassages(lines: string[]) {
  const passages: Passage[] = [];
  let current: string[] = [];
  const close = (endsStanza: boolean) => {
    if (current.length) passages.push({ lines: current, endsStanza });
    else if (endsStanza && passages.length) passages.at(-1)!.endsStanza = true;
    current = [];
  };
  for (const line of lines) {
    if (!line.trim()) {
      close(true);
      continue;
    }
    current.push(line);
    if (current.length === PASSAGE) close(false);
  }
  close(true);
  return passages;
}

export default function PoemContentClient({
  author,
  title,
}: {
  author: string;
  title: string;
}) {
  const { data: poem, isLoading, error } = usePoem(author, title);

  if (isLoading) return <PoetryLoader />;
  if (error)
    return (
      <StateMessage title="This poem couldn’t be reached." hint={error.message} />
    );
  if (!poem) return <StateMessage title="Poem not found." />;
  return <PoemView poem={poem} />;
}

function PoemView({ poem }: { poem: Poem }) {
  const root = useRef<HTMLElement>(null);
  const passages = useMemo(() => toPassages(poem.lines), [poem.lines]);
  const authorHref = `/dashboard/${encodeURIComponent(poem.author)}`;

  useMotion(
    () => {
      for (const passage of gsap.utils.toArray<HTMLElement>(".passage")) {
        gsap.fromTo(passage.children, GUST_FROM, {
          ...GUST_TO,
          duration: 0.9,
          stagger: 0.07,
          clearProps: "all",
          scrollTrigger: { trigger: passage, start: "top 90%", once: true },
        });
      }

      // Nothing to scroll: the stem simply grows alongside the entrance
      if (ScrollTrigger.maxScroll(window) < 80) {
        gsap.from(".stem", { height: "0%", duration: 1.6, ease: "power2.out" });
        return;
      }

      // A stem of heather grows down the margin as you read
      gsap.fromTo(
        ".stem",
        { height: "0%" },
        {
          height: "100%",
          ease: "none",
          scrollTrigger: {
            trigger: ".verse",
            start: "top 60%",
            end: () =>
              // Short poems may not scroll that far, so finish at the page end
              Math.min(
                ScrollTrigger.maxScroll(window),
                root.current!.querySelector(".verse")!.getBoundingClientRect()
                  .bottom +
                  window.scrollY -
                  window.innerHeight * 0.6,
              ),
            scrub: 0.6,
          },
        },
      );
    },
    root,
    [poem],
  );

  return (
    <article
      ref={root}
      className="mx-auto w-full max-w-3xl px-6 py-10 md:px-12 md:py-16"
    >
      <header className="mb-12 md:mb-16">
        <GustHeading className="text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.05] font-medium tracking-[-0.02em] text-balance italic">
          {poem.title}
        </GustHeading>
        <Link
          href={authorHref}
          className="mt-5 inline-block text-xl text-muted-foreground transition-colors hover:text-bloom"
        >
          {poem.author}
        </Link>
      </header>

      <div className="verse relative pl-7 md:pl-12">
        <div aria-hidden className="absolute inset-y-0 left-1 w-px bg-border">
          <div className="stem relative h-full w-px bg-bloom">
            <span className="absolute bottom-0 left-1/2 size-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-bloom" />
          </div>
        </div>
        {passages.map(({ lines, endsStanza }, i) => (
          <p
            key={i}
            className={`passage text-[1.25rem] leading-[1.75] md:text-[1.35rem] ${endsStanza ? "mb-9 last:mb-0" : ""}`}
          >
            {lines.map((line, j) => (
              <span key={j} className="block whitespace-pre-wrap">
                {line}
              </span>
            ))}
          </p>
        ))}
      </div>

      <footer className="mt-16 flex flex-wrap items-baseline justify-between gap-4 border-t pt-5 text-base text-muted-foreground">
        <span>{poem.linecount} lines</span>
        <Link
          href={authorHref}
          className="text-foreground transition-colors hover:text-bloom"
        >
          More by {poem.author}
        </Link>
      </footer>
    </article>
  );
}
