"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Particle = {
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  jitter: number;
  size: number;
};

type ParticleWordmarkProps = {
  text: string;
  as?: "h1" | "p";
  className?: string;
  /** Radius of the circular aperture carved under the cursor (CSS px) */
  radius?: number;
  /** Automatically glide the circular aperture across the full wordmark whenever it enters view */
  sweepOnEnter?: boolean;
};

// Exact circular-aperture particle displacement wordmark:
// - At rest, renders razor-sharp solid white display lettering.
// - Hovering carves a clean circular void (~54px radius) straight through the
//   letter strokes, stacking displaced particles tightly along the circular
//   perimeter for a delicate granular rim while leaving the rest of the word
//   completely sharp and undisturbed.
// - Sweeping (either by user cursor or automated scroll-in sweep) leaves a
//   refined trailing closing wake that springs smoothly back into crisp solid lettering.
export function ParticleWordmark({
  text,
  as: Tag = "p",
  className,
  radius = 54,
  sweepOnEnter = false,
}: ParticleWordmarkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement | HTMLParagraphElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const textEl = textRef.current;
    const canvas = canvasRef.current;
    if (!container || !textEl || !canvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      return;
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let particles: Particle[] = [];
    let rafId = 0;
    let isRunning = false;
    let isVisible = true;
    let settled = true;
    let width = 0;
    let height = 0;
    let padX = 0;
    let padY = 0;
    let dpr = 1;
    let destroyed = false;

    // Cache crisp vector offscreen canvas so settled/static states are 100% razor-sharp
    let crispBitmap: HTMLCanvasElement | null = null;

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    const autoSweep = {
      active: false,
      startTime: 0,
      duration: 1350,
    };
    let wasIntersecting = false;
    let pendingSweep = false;

    const sampleParticles = () => {
      if (destroyed) return;
      const rect = textEl.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;

      const style = window.getComputedStyle(textEl);
      const fontSize = parseFloat(style.fontSize) || 80;
      const fontWeight = style.fontWeight || "700";
      const fontFamily = style.fontFamily || "sans-serif";
      const letterSpacing = style.letterSpacing || "0px";
      const textAlign = style.textAlign || "left";

      padX = Math.ceil(radius * 0.45);
      padY = Math.ceil(radius * 0.45);
      width = Math.ceil(rect.width + padX * 2);
      height = Math.ceil(rect.height + padY * 2);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.style.left = `${-padX}px`;
      canvas.style.top = `${-padY}px`;

      // High-DPI crisp bitmap for razor-sharp rest rendering
      const crisp = document.createElement("canvas");
      crisp.width = Math.round(width * dpr);
      crisp.height = Math.round(height * dpr);
      const crispCtx = crisp.getContext("2d");

      // 1x CSS pixel offscreen canvas for fast particle sampling
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const offCtx = off.getContext("2d");
      if (!offCtx || !crispCtx) return;

      const setupCtx = (c: CanvasRenderingContext2D, scale: number) => {
        c.setTransform(scale, 0, 0, scale, 0, 0);
        c.clearRect(0, 0, width, height);
        c.fillStyle = "#ffffff";
        c.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        c.textBaseline = "alphabetic";
        if ("letterSpacing" in c) {
          (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
            letterSpacing;
        }
      };

      setupCtx(offCtx, 1);
      setupCtx(crispCtx, dpr);

      const words = text.split(/\s+/).filter(Boolean);
      const maxTextWidth = rect.width + 2;
      const lines: string[] = [];
      let currentLine = "";

      for (const word of words) {
        const candidate = currentLine ? `${currentLine} ${word}` : word;
        if (
          currentLine &&
          offCtx.measureText(candidate).width > maxTextWidth &&
          style.whiteSpace !== "nowrap"
        ) {
          lines.push(currentLine);
          currentLine = word;
        } else {
          currentLine = candidate;
        }
      }
      if (currentLine) lines.push(currentLine);

      const lineHeight =
        parseFloat(style.lineHeight) || Math.round(fontSize * 0.9);
      const metrics = offCtx.measureText(lines[0] || text);
      const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.74;
      const descent = metrics.actualBoundingBoxDescent || fontSize * 0.14;
      const glyphHeight = ascent + descent;
      const topLeading = Math.max(0, (lineHeight - glyphHeight) * 0.5);

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lineWidth = offCtx.measureText(line).width;
        let drawX = padX;
        if (textAlign === "center") {
          drawX = padX + (rect.width - lineWidth) / 2;
        } else if (textAlign === "right") {
          drawX = padX + (rect.width - lineWidth);
        }
        const drawY = padY + topLeading + ascent + i * lineHeight;
        offCtx.fillText(line, drawX, drawY);
        crispCtx.fillText(line, drawX, drawY);
      }

      const imageData = offCtx.getImageData(0, 0, width, height).data;
      const step = 2;
      const nextParticles: Particle[] = [];

      for (let y = 0; y < height; y += step) {
        const rowOffset = y * width;
        for (let x = 0; x < width; x += step) {
          const alpha = imageData[(rowOffset + x) * 4 + 3];
          if (alpha > 110) {
            // Deterministic micro-jitter along the rim (0..2.8px) for delicate granular edge
            const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
            const jitter = (hash - Math.floor(hash)) * 2.8;
            nextParticles.push({
              x,
              y,
              ox: x,
              oy: y,
              vx: 0,
              vy: 0,
              jitter,
              size: step + 0.1,
            });
          }
        }
      }

      if (nextParticles.length === 0) {
        setCanvasReady(false);
        return;
      }

      crispBitmap = crisp;
      particles = nextParticles;
      settled = true;
      setCanvasReady(true);
      drawSettled();

      if (pendingSweep && isVisible) {
        pendingSweep = false;
        triggerAutoSweep();
      }
    };

    const triggerAutoSweep = () => {
      if (destroyed || particles.length === 0 || pointer.active) return;
      autoSweep.active = true;
      autoSweep.startTime = performance.now();
      startLoop();
    };

    const drawSettled = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (crispBitmap) {
        ctx.drawImage(crispBitmap, 0, 0);
      }
    };

    const drawDynamicFrame = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "#ffffff";

      const r = radius;
      const rSq = r * r;

      let px = pointer.x;
      let py = pointer.y;
      let hasPointer = pointer.active;

      // Automated left-to-right ghost sweep when entering view (cancelled immediately if user hovers)
      if (!hasPointer && autoSweep.active) {
        const elapsed = performance.now() - autoSweep.startTime;
        const rawT = Math.min(1, Math.max(0, elapsed / autoSweep.duration));
        if (rawT >= 1) {
          autoSweep.active = false;
        } else {
          // Smooth cubic ease-in-out glide across full wordmark width
          const t =
            rawT < 0.5
              ? 4 * rawT * rawT * rawT
              : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
          const startX = padX - r * 0.6;
          const endX = width - padX + r * 0.6;
          px = startX + (endX - startX) * t;
          py = height * 0.5 + Math.sin(t * Math.PI * 2) * (height * 0.08);
          hasPointer = true;
        }
      }

      // Snappy circular rim displacement with delicate stardust closing wake
      const stiffness = 0.16;
      const damping = 0.72;

      let anyMoving = autoSweep.active;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let tx = p.ox;
        let ty = p.oy;

        if (hasPointer) {
          // Compute displacement strictly from HOME coordinate (ox, oy) so
          // particles inside the circle align cleanly onto the circular perimeter
          // without ever scattering wildly across the screen.
          const dx = p.ox - px;
          const dy = p.oy - py;
          const distSq = dx * dx + dy * dy;

          if (distSq < rSq) {
            const dist = Math.sqrt(distSq) || 0.001;
            const rimDist = r + p.jitter + (dist / r) * 2.2;
            tx = px + (dx / dist) * rimDist;
            ty = py + (dy / dist) * rimDist;
          }
        }

        const fx = tx - p.x;
        const fy = ty - p.y;
        p.vx = (p.vx + fx * stiffness) * damping;
        p.vy = (p.vy + fy * stiffness) * damping;
        p.x += p.vx;
        p.y += p.vy;

        if (
          Math.abs(p.ox - p.x) > 0.12 ||
          Math.abs(p.oy - p.y) > 0.12 ||
          Math.abs(p.vx) > 0.06 ||
          Math.abs(p.vy) > 0.06
        ) {
          anyMoving = true;
        } else {
          p.x = p.ox;
          p.y = p.oy;
          p.vx = 0;
          p.vy = 0;
        }

        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      return anyMoving;
    };

    const tick = () => {
      if (!isVisible || destroyed) {
        isRunning = false;
        return;
      }
      const moving = drawDynamicFrame();
      if (moving || pointer.active) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        settled = true;
        isRunning = false;
        // Snap to razor-sharp HiDPI bitmap once all particles return home
        drawSettled();
      }
    };

    const startLoop = () => {
      if (isRunning || !isVisible || destroyed) return;
      settled = false;
      isRunning = true;
      rafId = window.requestAnimationFrame(tick);
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = textEl.getBoundingClientRect();
      const margin = radius + 8;
      const inside =
        clientX >= rect.left - margin &&
        clientX <= rect.right + margin &&
        clientY >= rect.top - margin &&
        clientY <= rect.bottom + margin;

      if (inside) {
        autoSweep.active = false;
        pointer.x = clientX - rect.left + padX;
        pointer.y = clientY - rect.top + padY;
        pointer.active = true;
        startLoop();
      } else if (pointer.active) {
        pointer.active = false;
        if (!settled) startLoop();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      updatePointer(e.clientX, e.clientY);
    };

    const onMouseMove = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onPointerLeaveWindow = () => {
      if (pointer.active) {
        pointer.active = false;
        if (!settled) startLoop();
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries[0]?.isIntersecting ?? false;
        const justEntered = nowVisible && !wasIntersecting;
        wasIntersecting = nowVisible;
        isVisible = nowVisible;

        if (justEntered && sweepOnEnter) {
          if (particles.length > 0) {
            triggerAutoSweep();
          } else {
            pendingSweep = true;
          }
        } else if (isVisible && (!settled || pointer.active || autoSweep.active)) {
          startLoop();
        }
      },
      { threshold: 0.2 },
    );
    intersectionObserver.observe(container);

    let resizeTimer = 0;
    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        sampleParticles();
      }, 120);
    });
    resizeObserver.observe(textEl);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeaveWindow);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!destroyed) sampleParticles();
      });
    } else {
      sampleParticles();
    }

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onPointerLeaveWindow);
    };
  }, [text, radius, sweepOnEnter]);

  return (
    <div ref={containerRef} className="relative w-full">
      <Tag
        ref={textRef as React.RefObject<HTMLHeadingElement & HTMLParagraphElement>}
        className={cn(className, canvasReady && "text-transparent select-none")}
      >
        {text}
      </Tag>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute z-10 transition-opacity duration-150",
          canvasReady ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
