"use client";

import { useMemo, useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuthors } from "@/hooks/useAuthors";
import { GustHeading } from "@/components/gust-heading";
import { PoetryLoader } from "@/components/poetry-loader";
import { StateMessage } from "@/components/state-message";
import { gustOnScroll, useMotion } from "@/lib/gsap";

type Poet = { name: string; given: string; surname: string };

/** Group poets under the first letter of their surname, as a library would. */
function shelve(names: string[]) {
  const poets = names
    .map((name): Poet => {
      // The last word is the surname, keeping any "Jr." attached to it
      const split = Math.max(0, name.search(/\S+(\s+[JS]r\.?)?$/));
      return { name, given: name.slice(0, split), surname: name.slice(split) };
    })
    .sort(
      (a, b) =>
        a.surname.localeCompare(b.surname) || a.given.localeCompare(b.given),
    );

  const shelves = new Map<string, Poet[]>();
  for (const poet of poets) {
    const letter = poet.surname.normalize("NFD").charAt(0).toUpperCase();
    shelves.set(letter, [...(shelves.get(letter) ?? []), poet]);
  }
  return [...shelves];
}

export function AuthorsClient() {
  const { data, isLoading, error } = useAuthors();

  if (isLoading) return <PoetryLoader />;
  if (error)
    return (
      <StateMessage title="The poets couldn’t be reached." hint={error.message} />
    );
  return <PoetIndex names={data?.authors ?? []} />;
}

function PoetIndex({ names }: { names: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const query = useSearchParams().get("q")?.toLowerCase() ?? "";
  const matches = useMemo(
    () => names.filter((name) => name.toLowerCase().includes(query)),
    [names, query],
  );
  const shelves = useMemo(() => shelve(matches), [matches]);

  // Search results appear at once; only the full index makes an entrance
  useMotion(
    () => {
      if (!query) gustOnScroll(".gust", 0.02);
    },
    root,
    [query],
  );

  return (
    <div ref={root} className="px-6 py-10 md:px-12 md:py-14">
      <div className="mb-8 flex items-baseline gap-4">
        <GustHeading className="text-[clamp(3.5rem,9vw,7.5rem)] leading-none font-medium tracking-[-0.03em] italic">
          Poets
        </GustHeading>
        <span className="font-mono text-sm text-muted-foreground tabular-nums">
          {matches.length}
        </span>
      </div>

      {matches.length === 0 ? (
        <StateMessage title="No poets found." hint="Try a different search." />
      ) : (
        <>
          <nav
            aria-label="Jump to letter"
            className="mb-10 -ml-2 flex flex-wrap"
          >
            {shelves.map(([letter]) => (
              <a
                key={letter}
                href={`#shelf-${letter}`}
                className="grid h-9 min-w-8 place-items-center rounded font-serif text-lg text-muted-foreground transition-colors hover:bg-accent hover:text-bloom"
              >
                {letter}
              </a>
            ))}
          </nav>

          {shelves.map(([letter, poets]) => (
            <section
              key={letter}
              id={`shelf-${letter}`}
              aria-label={letter}
              className="grid scroll-mt-14 gap-x-8 gap-y-3 border-t py-6 md:grid-cols-[5rem_1fr]"
            >
              <span
                aria-hidden
                className="gust font-serif text-5xl leading-none text-bloom italic"
              >
                {letter}
              </span>
              <ul className="group/shelf grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
                {poets.map(({ name, given, surname }) => (
                  <li key={name} className="gust">
                    <Link
                      href={`/dashboard/${encodeURIComponent(name)}`}
                      className="block py-1.5 font-serif text-[1.35rem] leading-snug italic transition-[translate,opacity,color] duration-300 group-has-[a:hover]/shelf:opacity-45 hover:translate-x-2 hover:text-bloom hover:opacity-100!"
                    >
                      <span className="opacity-65">{given}</span>
                      {surname}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
