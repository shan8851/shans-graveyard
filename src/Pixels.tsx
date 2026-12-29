import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { Paint } from "./paint";

type Props = { paint: Paint; w: number; h: number; className?: string; style?: CSSProperties };

export function Pixels({ paint, w, h, className, style }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    paint(ctx, w, h);
  }, [paint, w, h]);

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      aria-hidden="true"
      className={className}
      style={{ width: `calc(var(--px) * ${w})`, height: `calc(var(--px) * ${h})`, ...style }}
    />
  );
}

export function tile(paint: Paint, w: number, h: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx, w, h);
  return `url(${canvas.toDataURL()})`;
}
