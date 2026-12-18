import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

export type BreadcrumbItem = { label: string; href?: string };

export function Breadcrumbs({ items, className = "" }: { items: BreadcrumbItem[]; className?: string }) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-2 text-sm text-stayease-ink/65">
        <li>
          <Link href="/" aria-label="Home" className="inline-flex min-h-8 items-center rounded-md hover:text-stayease-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stayease-primary">
            <Home aria-hidden="true" size={15} />
          </Link>
        </li>
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1 || !item.href;
          return (
            <li key={`${item.label}-${index}`} className="inline-flex min-w-0 items-center gap-2">
              <ChevronRight aria-hidden="true" size={14} className="shrink-0 text-stayease-ink/35" />
              {isCurrent ? <span aria-current="page" className="truncate font-medium text-stayease-ink">{item.label}</span> : <Link href={item.href!} className="truncate hover:text-stayease-primary">{item.label}</Link>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
