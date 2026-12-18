import type { ReactNode } from "react";

export interface HeroBannerProps {
  backgroundImage?: string;
  className?: string;
  children?: ReactNode;
}

export function HeroBanner({
  className = "",
  children,
}: HeroBannerProps) {
  return (
    <section
      className={`relative flex min-h-[560px] items-center overflow-hidden bg-[#30271F] px-6 py-16 text-white sm:min-h-[600px] ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(46,38,29,.92) 0%, rgba(46,38,29,.70) 48%, rgba(46,38,29,.22) 100%), url("https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=88")',
        }}
      />
      <div className="relative mx-auto w-full max-w-[1200px] text-left">
        <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E0C875]">STAYEASE HOTEL · THOUGHTFUL HOSPITALITY</p>
        <h1 className="max-w-[620px] font-serif text-[44px] font-bold leading-[1.02] text-white sm:text-[64px]">
          A better stay starts here.
        </h1>
        <p className="mt-5 max-w-[500px] text-[18px] leading-7 text-[#E8E6E2]">
          Find comfort, convenience, and thoughtful hospitality in one place.
        </p>
        {children && <div className="mt-10 max-w-[850px]">{children}</div>}
      </div>
    </section>
  );
}
