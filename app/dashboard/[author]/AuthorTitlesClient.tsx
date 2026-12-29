"use client";

import { useRef } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useAuthorTitles } from "@/hooks/useAuthorTitles";
import { GustHeading } from "@/components/gust-heading";
import { PoetryLoader } from "@/components/poetry-loader";
import { StateMessage } from "@/components/state-message";
import { gustOnScroll, useMotion } from "@/lib/gsap";

export default function AuthorTitlesClient({ author }: { author: string }) {
  const { data: titles = [], isLoading, error } = useAuthorTitles(author);

  if (isLoading) return <PoetryLoader />;
  if (error)
    return (
      <StateMessage title="These poems couldn’t be reached." hint={error.message} />
    );
  return <TitleList author={author} titles={titles} />;
}

function TitleList({ author, titles }: { author: string; titles: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const query = useSearchParams().get("q")?.toLowerCase() ?? "";
  const matches = titles.filter((title) => title.toLowerCase().includes(query));

  useMotion(
    () => {
      if (!query) gustOnScroll(".gust");
    },
    root,
    [query],
  );

  return (
    <div ref={root} className="px-6 py-10 md:px-12 md:py-14">
      <div className="mb-12">
        <GustHeading className="max-w-[12ch] text-[clamp(3rem,8vw,6.5rem)] leading-[0.98] font-medium tracking-[-0.03em] italic">
          {author}
        </GustHeading>
        <p className="mt-5 text-lg text-muted-foreground">
          {matches.length} {matches.length === 1 ? "poem" : "poems"}
        </p>
      </div>

      {matches.length === 0 ? (
        <StateMessage title="No poems found." hint="Try a different search." />
      ) : (
        <ul className="max-w-4xl border-t">
          {matches.map((title, index) => (
            <li key={`${title}-${index}`} className="gust border-b">
              <Link
                href={`/dashboard/${encodeURIComponent(author)}/${encodeURIComponent(title)}`}
                className="group relative flex items-center justify-between gap-6 py-3.5 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-bloom after:transition-transform after:duration-500 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100"
              >
                <span className="text-xl leading-snug transition-[translate,color] duration-300 group-hover:translate-x-2 group-hover:text-bloom">
                  {title}
                </span>
                <ArrowRight
                  className="size-4 shrink-0 -translate-x-3 text-bloom opacity-0 transition-[translate,opacity] duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                  strokeWidth={1.5}
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
