"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";

type ExperienceShellProps = {
  children: ReactNode;
  mood: string;
  style: CSSProperties;
};

export function ExperienceShell({ children, mood, style }: ExperienceShellProps) {
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const shell = shellRef.current;

    if (!shell) {
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revealItems = Array.from(shell.querySelectorAll<HTMLElement>("[data-reveal]"));

    if (reducedMotion.matches) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    shell.classList.add("effects-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8%", threshold: 0.12 },
    );

    revealItems.forEach((item) => observer.observe(item));

    let pointerFrame = 0;
    let scrollFrame = 0;

    const updatePointer = (event: PointerEvent) => {
      window.cancelAnimationFrame(pointerFrame);
      pointerFrame = window.requestAnimationFrame(() => {
        const x = event.clientX / window.innerWidth;
        const y = event.clientY / window.innerHeight;
        shell.style.setProperty("--pointer-x", `${(x * 100).toFixed(2)}%`);
        shell.style.setProperty("--pointer-y", `${(y * 100).toFixed(2)}%`);
        shell.style.setProperty("--pointer-shift-x", `${((x - 0.5) * 18).toFixed(2)}px`);
        shell.style.setProperty("--pointer-shift-y", `${((y - 0.5) * 18).toFixed(2)}px`);
      });
    };

    const updateScroll = () => {
      window.cancelAnimationFrame(scrollFrame);
      scrollFrame = window.requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
        shell.style.setProperty("--scroll-progress", progress.toFixed(4));
        shell.style.setProperty(
          "--scene-scroll",
          `${Math.min(170, window.scrollY * 0.075).toFixed(1)}px`,
        );
      });
    };

    window.addEventListener("pointermove", updatePointer, { passive: true });
    window.addEventListener("scroll", updateScroll, { passive: true });
    updateScroll();

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(pointerFrame);
      window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener("pointermove", updatePointer);
      window.removeEventListener("scroll", updateScroll);
    };
  }, []);

  return (
    <div ref={shellRef} className="site-shell" data-mood={mood} style={style}>
      <div className="scroll-progress" aria-hidden="true" />
      <div className="ambient-world" aria-hidden="true">
        <div className="scene-backdrop" />
        <div className="scene-shade" />
        <div className="film-grain" />
      </div>
      {children}
    </div>
  );
}
