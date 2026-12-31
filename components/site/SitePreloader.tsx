"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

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

const DISPLAY_NAME = "AYODELE JOHN";
const BEAM_DURATION_MS = 1150;
const TOTAL_HOLD_MS = 1520;
const SHOCKWAVE_RADIUS = 58;

export function SitePreloader() {
  const [visible, setVisible] = useState(true);
  const [canvasReady, setCanvasReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const raf = requestAnimationFrame(() => setVisible(false));
      return () => cancelAnimationFrame(raf);
    }

    const stage = stageRef.current;
    const textEl = textRef.current;
    const canvas = canvasRef.current;
    if (!stage || !textEl || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let rafId = 0;
    let destroyed = false;
    let fallbackTimer = 0;

    const runAnimation = () => {
      if (destroyed) return;

      const stageRect = stage.getBoundingClientRect();
      const width = Math.max(320, Math.ceil(stageRect.width));
      const height = Math.max(240, Math.ceil(stageRect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const style = window.getComputedStyle(textEl);
      let fontSize = parseFloat(style.fontSize) || 96;
      const fontWeight = style.fontWeight || "700";
      const fontFamily = style.fontFamily || "sans-serif";
      const letterSpacing = style.letterSpacing || "0px";

      // 1x CSS pixel offscreen buffer for sampling wordmark particles
      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const offCtx = off.getContext("2d");
      if (!offCtx) return;

      const applyFont = (size: number) => {
        offCtx.font = `${fontWeight} ${size}px ${fontFamily}`;
        if ("letterSpacing" in offCtx) {
          (offCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing =
            letterSpacing;
        }
      };

      applyFont(fontSize);
      const maxWidth = Math.max(200, width - 36);
      const measuredWidth = offCtx.measureText(DISPLAY_NAME).width;
      if (measuredWidth > maxWidth) {
        fontSize = Math.max(18, Math.floor(fontSize * (maxWidth / measuredWidth)));
        applyFont(fontSize);
      }

      offCtx.clearRect(0, 0, width, height);
      offCtx.fillStyle = "#ffffff";
      offCtx.textAlign = "center";
      offCtx.textBaseline = "middle";

      const centerX = width / 2;
      const centerY = height / 2;
      offCtx.fillText(DISPLAY_NAME, centerX, centerY);

      const finalHalfW = Math.ceil(offCtx.measureText(DISPLAY_NAME).width / 2) + 24;
      const sampleLeft = Math.max(0, Math.floor(centerX - finalHalfW));
      const sampleRight = Math.min(width, Math.ceil(centerX + finalHalfW));
      const sampleTop = Math.max(0, Math.floor(centerY - fontSize * 0.8));
      const sampleBottom = Math.min(height, Math.ceil(centerY + fontSize * 0.8));

      const img = offCtx.getImageData(0, 0, width, height).data;
      const step = width > 1100 ? 2 : 2;
      const particles: Particle[] = [];

      for (let y = sampleTop; y < sampleBottom; y += step) {
        const row = y * width;
        for (let x = sampleLeft; x < sampleRight; x += step) {
          if (img[(row + x) * 4 + 3] > 120) {
            particles.push({
              x,
              y,
              ox: x,
              oy: y,
              vx: 0,
              vy: 0,
              jitter: Math.random(),
              size: step * 0.96,
            });
          }
        }
      }

      if (particles.length === 0) {
        fallbackTimer = window.setTimeout(() => setVisible(false), 650);
        return;
      }

      setCanvasReady(true);

      const startTime = performance.now();
      const radiusSq = SHOCKWAVE_RADIUS * SHOCKWAVE_RADIUS;
      const spring = 0.16;
      const friction = 0.72;

      const tick = (now: number) => {
        if (destroyed) return;
        const elapsed = now - startTime;
        const beamProgress = Math.min(1, elapsed / BEAM_DURATION_MS);

        // Smooth ease-in-out sweep from left edge straight across the full viewport
        const eased =
          beamProgress < 0.5
            ? 2 * beamProgress * beamProgress
            : 1 - Math.pow(-2 * beamProgress + 2, 2) / 2;

        const beamActive = beamProgress < 1;
        const beamX = -40 + (width + 120) * eased;
        const beamY = centerY;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);

        // 1. Update & render wordmark particles
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          if (beamActive) {
            const dx = p.ox - beamX;
            const dy = p.oy - beamY;
            const distSq = dx * dx + dy * dy;

            if (distSq < radiusSq) {
              const rimR = SHOCKWAVE_RADIUS * (0.9 + p.jitter * 0.28);
              const angle = Math.atan2(dy, dx) + (p.jitter - 0.5) * 0.32;
              const tx = beamX + Math.cos(angle) * rimR;
              const ty = beamY + Math.sin(angle) * rimR;

              p.vx += (tx - p.x) * 0.34;
              p.vy += (ty - p.y) * 0.34;
            } else {
              p.vx += (p.ox - p.x) * spring;
              p.vy += (p.oy - p.y) * spring;
            }
          } else {
            p.vx += (p.ox - p.x) * (spring * 1.25);
            p.vy += (p.oy - p.y) * (spring * 1.25);
          }

          p.vx *= friction;
          p.vy *= friction;
          p.x += p.vx;
          p.y += p.vy;

          ctx.fillRect(p.x, p.y, p.size, p.size);
        }

        // 2. Render horizontal glowing laser beam slicing across the center of the name
        if (beamActive) {
          const tailLength = Math.min(260, width * 0.28);
          const tailStart = Math.max(0, beamX - tailLength);

          // Soft atmospheric outer glow
          const glowGrad = ctx.createLinearGradient(tailStart, beamY, beamX + 8, beamY);
          glowGrad.addColorStop(0, "rgba(125, 211, 252, 0)");
          glowGrad.addColorStop(0.65, "rgba(125, 211, 252, 0.35)");
          glowGrad.addColorStop(1, "rgba(226, 232, 240, 0.85)");

          ctx.save();
          ctx.strokeStyle = glowGrad;
          ctx.lineWidth = 6;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(tailStart, beamY);
          ctx.lineTo(beamX, beamY);
          ctx.stroke();

          // Razor-sharp bright laser core
          const coreGrad = ctx.createLinearGradient(tailStart, beamY, beamX + 4, beamY);
          coreGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
          coreGrad.addColorStop(0.55, "rgba(214, 220, 230, 0.85)");
          coreGrad.addColorStop(1, "#ffffff");

          ctx.strokeStyle = coreGrad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(tailStart, beamY);
          ctx.lineTo(beamX, beamY);
          ctx.stroke();

          // Bright leading spark point at beam tip
          const spark = ctx.createRadialGradient(beamX, beamY, 0, beamX, beamY, 14);
          spark.addColorStop(0, "rgba(255, 255, 255, 0.95)");
          spark.addColorStop(0.4, "rgba(125, 211, 252, 0.45)");
          spark.addColorStop(1, "rgba(125, 211, 252, 0)");
          ctx.fillStyle = spark;
          ctx.beginPath();
          ctx.arc(beamX, beamY, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (elapsed < TOTAL_HOLD_MS) {
          rafId = requestAnimationFrame(tick);
        } else {
          setVisible(false);
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    // Wait briefly for Unbounded display font so sampled particles use the exact display typeface
    const fontReady =
      typeof document !== "undefined" && document.fonts
        ? Promise.race([
            document.fonts.ready,
            new Promise<void>((resolve) => setTimeout(resolve, 250)),
          ])
        : Promise.resolve();

    fontReady.then(() => {
      if (!destroyed) runAnimation();
    });

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(fallbackTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          ref={stageRef}
          key="site-preloader"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#0d0e11] px-5 text-white select-none tablet:px-10 desktop:px-12"
        >
          {/* Reference text element for exact font metrics — always single-line and hidden once particle canvas mounts */}
          <p
            ref={textRef}
            className={`w-full max-w-[1640px] text-center font-display text-[clamp(22px,7.2vw,150px)] leading-[0.9] font-bold tracking-[-0.03em] text-white uppercase whitespace-nowrap ${
              canvasReady ? "invisible" : "opacity-100"
            }`}
          >
            {DISPLAY_NAME}
          </p>

          {/* Full-screen laser-beam particle shockwave canvas */}
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
