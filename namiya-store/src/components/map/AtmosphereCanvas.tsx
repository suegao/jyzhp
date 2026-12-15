"use client";

import { useEffect, useRef } from "react";
import type { Theme } from "@/store/useUiStore";

interface Particle {
  x: number;
  y: number;
  speed: number;
  length: number;
  drift: number;
  size: number;
  alpha: number;
}

export default function AtmosphereCanvas({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) {
      return;
    }
    const context = canvas.getContext("2d");
    if (!context) {
      return;
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let particles: Particle[] = [];
    const count = theme === "night" ? 92 : 48;

    const createParticles = () => {
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: theme === "night" ? 5 + Math.random() * 8 : 0.25 + Math.random() * 0.6,
        length: 8 + Math.random() * 20,
        drift: theme === "night" ? -1.4 + Math.random() * 1.2 : 0.25 + Math.random() * 0.5,
        size: 0.7 + Math.random() * 1.6,
        alpha: 0.12 + Math.random() * 0.25,
      }));
    };

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
      draw(0);
    };

    const draw = (delta: number) => {
      context.clearRect(0, 0, width, height);
      if (theme === "night") {
        context.strokeStyle = "rgba(226, 232, 240, 0.55)";
        context.lineWidth = 1;
        for (const particle of particles) {
          context.globalAlpha = particle.alpha;
          context.beginPath();
          context.moveTo(particle.x, particle.y);
          context.lineTo(particle.x + particle.drift * 2, particle.y + particle.length);
          context.stroke();
          if (!reduceMotion) {
            particle.y += particle.speed * delta;
            particle.x += particle.drift * delta;
            if (particle.y > height + 24) {
              particle.y = -24;
              particle.x = Math.random() * width;
            }
          }
        }
      } else {
        for (const particle of particles) {
          context.globalAlpha = particle.alpha;
          context.fillStyle = "rgba(255, 214, 170, 0.9)";
          context.beginPath();
          context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
          context.fill();
          if (!reduceMotion) {
            particle.y -= particle.speed * delta;
            particle.x += particle.drift * delta;
            if (particle.y < -8) {
              particle.y = height + 8;
              particle.x = Math.random() * width;
            }
          }
        }
      }
      context.globalAlpha = 1;
    };

    let last = performance.now();
    const loop = (now: number) => {
      const delta = Math.min(2, (now - last) / 16.67);
      last = now;
      draw(delta);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      if (reduceMotion) {
        draw(0);
        return;
      }
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
      } else {
        start();
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    resize();
    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [theme]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-[2] h-full w-full" />;
}
