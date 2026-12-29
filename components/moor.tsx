"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { stirWithPointer, windAt } from "@/lib/wind";
import { cn } from "@/lib/utils";

type LayerName = "far" | "mid" | "near";

type Blade = {
  x: number;
  height: number;
  width: number;
  tilt: number;
  flex: number;
  flower: boolean;
};

// ground and blade sizes are fractions of the canvas height, capped by its
// width so tall narrow screens keep the same proportions
const LAYERS: Record<
  LayerName,
  {
    ground: number;
    blade: [number, number];
    gap: number;
    flowers: number;
    hill: [number, number];
  }
> = {
  far: { ground: 0.24, blade: [0.02, 0.05], gap: 5, flowers: 0, hill: [2.2, 0.4] },
  mid: { ground: 0.14, blade: [0.05, 0.12], gap: 5, flowers: 0.05, hill: [3.1, 2.6] },
  near: { ground: 0.07, blade: [0.05, 0.15], gap: 4, flowers: 0.1, hill: [2.4, 4.4] },
};

/** A canvas of windblown moorland. Decorative; it fills its positioned parent. */
export function Moor({
  layers,
  grow,
  scale = 1,
  className,
}: {
  layers: LayerName[];
  /** Tween `current.value` to raise the moor: 0 is bare, 1 is full height. */
  grow?: RefObject<{ value: number }>;
  scale?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layerKey = layers.join();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let left = 0;
    let field: {
      config: (typeof LAYERS)[LayerName];
      color: string;
      blades: Blade[];
    }[] = [];
    let bloom = "";

    const readColors = () => {
      const styles = getComputedStyle(canvas);
      const names = layerKey.split(",");
      field.forEach((layer, i) => {
        layer.color = styles.getPropertyValue(`--moor-${names[i]}`);
      });
      bloom = styles.getPropertyValue("--bloom");
    };

    const draw = (time: number) => {
      const growth = grow?.current.value ?? 1;
      ctx.clearRect(0, 0, width, height);

      for (const { config, color, blades } of field) {
        const [waves, phase] = config.hill;
        const groundAt = (x: number) =>
          height -
          Math.min(height, width * 1.5) *
            scale *
            config.ground *
            growth *
            (0.72 + 0.28 * Math.sin((x / width) * waves * Math.PI + phase));
        const flowers: [number, number, number][] = [];

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width + 12; x += 12) ctx.lineTo(x, groundAt(x));
        ctx.lineTo(width + 12, height);
        ctx.closePath();

        for (const blade of blades) {
          const root = groundAt(blade.x) + 3;
          const reach = blade.height * growth;
          const lean =
            reach * (blade.tilt + 0.5 * blade.flex * windAt(left + blade.x, time));
          const tipX = blade.x + lean;
          const tipY = root - reach + Math.abs(lean) * 0.25;
          const bendX = blade.x + lean * 0.2;
          const bendY = root - reach * 0.6;

          ctx.moveTo(blade.x - blade.width, root);
          ctx.quadraticCurveTo(bendX - blade.width / 2, bendY, tipX, tipY);
          ctx.quadraticCurveTo(
            bendX + blade.width / 2,
            bendY,
            blade.x + blade.width,
            root,
          );

          if (blade.flower) {
            for (let i = 0; i < 6; i++) {
              const p = 1 - i * 0.07;
              const q = 1 - p;
              flowers.push([
                q * q * blade.x + 2 * q * p * bendX + p * p * tipX + (i % 2 ? 1.8 : -1.8),
                q * q * root + 2 * q * p * bendY + p * p * tipY,
                1.3 + i * 0.25,
              ]);
            }
          }
        }
        ctx.fill();

        ctx.fillStyle = bloom;
        ctx.beginPath();
        for (const [x, y, radius] of flowers) {
          ctx.moveTo(x + radius, y);
          ctx.arc(x, y, radius, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const plant = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      ({ width, height, left } = rect);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const bladeUnit = Math.min(height, width * 0.75) * scale;
      field = (layerKey.split(",") as LayerName[]).map((name) => {
        const config = LAYERS[name];
        const [min, max] = config.blade;
        return {
          config,
          color: "",
          blades: Array.from({ length: Math.ceil(width / config.gap) }, (_, i) => {
            const flower = Math.random() < config.flowers;
            return {
              x: (i + Math.random()) * config.gap,
              height:
                bladeUnit * (flower ? max : gsap.utils.random(min, max)),
              width: gsap.utils.random(1, 2.2),
              tilt: gsap.utils.random(-0.15, 0.2),
              flex: gsap.utils.random(0.7, 1.2),
              flower,
            };
          }),
        };
      });
      readColors();
      draw(gsap.ticker.time);
    };

    const resize = new ResizeObserver(plant);
    resize.observe(canvas);

    const theme = new MutationObserver(() => {
      readColors();
      draw(gsap.ticker.time);
    });
    theme.observe(document.documentElement, { attributeFilter: ["class"] });

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const calm = stirWithPointer();
      gsap.ticker.add(draw);
      return () => {
        gsap.ticker.remove(draw);
        calm();
      };
    });

    return () => {
      resize.disconnect();
      theme.disconnect();
      mm.revert();
    };
  }, [layerKey, grow, scale]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full",
        className,
      )}
    />
  );
}
