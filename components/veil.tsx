"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, MOTION_OK } from "@/lib/gsap";

const VeilContext = createContext<(href: string) => void>(() => {});

/** Navigate behind a full-screen wipe: it covers, the route changes, it lifts. */
export const useVeil = () => useContext(VeilContext);

export function VeilProvider({ children }: { children: React.ReactNode }) {
  const veil = useRef<HTMLDivElement>(null);
  const covering = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  const lift = useCallback(() => {
    if (!covering.current) return;
    covering.current = false;
    gsap.to(veil.current, {
      yPercent: -100,
      duration: 0.9,
      ease: "power3.inOut",
      overwrite: true,
      onComplete: () => {
        gsap.set(veil.current, { autoAlpha: 0 });
      },
    });
  }, []);

  const leave = useCallback(
    (href: string) => {
      if (covering.current) return;
      if (!window.matchMedia(MOTION_OK).matches) {
        router.push(href);
        return;
      }
      covering.current = true;
      gsap.fromTo(
        veil.current,
        { yPercent: 100, autoAlpha: 1 },
        {
          yPercent: 0,
          duration: 0.95,
          ease: "power3.inOut",
          overwrite: true,
          onComplete: () => {
            router.push(href);
            // Never strand the reader behind the veil if navigation stalls
            gsap.delayedCall(5, lift);
          },
        },
      );
    },
    [router, lift],
  );

  useEffect(() => {
    lift();
  }, [pathname, lift]);

  return (
    <VeilContext value={leave}>
      {children}
      <div
        ref={veil}
        aria-hidden
        className="pointer-events-none invisible fixed inset-0 z-50 bg-moor-near"
      />
    </VeilContext>
  );
}
