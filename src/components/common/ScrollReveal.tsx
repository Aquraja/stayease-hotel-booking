"use client";

import { type ReactNode, useEffect, useRef } from "react";

export function ScrollReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = elementRef.current;
    if (!root) return;
    const sections = root.querySelectorAll<HTMLElement>(".hero-section, .stayease-section");

    if (!("IntersectionObserver" in window)) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.25 },
    );

    sections.forEach((section) => {
      section.classList.add("scroll-reveal-target");
      observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={elementRef} className={className}>
      {children}
    </div>
  );
}
