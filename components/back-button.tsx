"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export function BackButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.back()}
      className="group inline-flex h-8 items-center gap-1.5 rounded px-1.5 text-base text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft
        className="size-4 transition-transform duration-300 group-hover:-translate-x-1"
        strokeWidth={1.5}
      />
      <span className="max-sm:sr-only">Back</span>
    </button>
  );
}
