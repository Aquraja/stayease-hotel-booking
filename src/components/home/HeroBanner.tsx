import Link from "next/link";
import { Button } from "@/components/ui/Button";

export interface HeroBannerProps {
  backgroundImage?: string;
  className?: string;
}

export function HeroBanner({
  backgroundImage = "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1800&q=85",
  className = "",
}: HeroBannerProps) {
  return (
    <section
      className={`relative flex min-h-[360px] items-center bg-cover bg-center px-6 py-[60px] text-white ${className}`}
      style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.40), rgba(0,0,0,0.40)), url("${backgroundImage}")` }}
    >
      <div className="mx-auto w-full max-w-7xl text-center md:text-left">
        <h1 className="mx-auto max-w-3xl text-display md:mx-0">
          Find Your Perfect Stay, Feel at Home
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-body md:mx-0">
          Discover thoughtful hospitality, beautiful spaces, and the comfort of feeling right at home.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
          <Link href="/browse">
            <Button className="w-full sm:w-auto">Explore Rooms</Button>
          </Link>
          <Link href="/hotel">
            <Button variant="secondary" className="w-full border-white bg-transparent text-white hover:bg-white/10 sm:w-auto">
              Discover More
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
