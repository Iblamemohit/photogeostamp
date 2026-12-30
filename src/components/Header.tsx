"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin } from "lucide-react";
import { SITE_NAME } from "@/lib/siteConfig";

const NAV_ITEMS = [
  { href: "/", label: "Geo Stamper" },
  { href: "/check-photo-gps", label: "Check Photo GPS" },
  { href: "/property-registration-india", label: "Property Guide" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="w-full border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 hover:text-blue-700"
        >
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>{SITE_NAME}</span>
        </Link>

        <nav aria-label="Primary" className="flex flex-wrap items-center gap-1 sm:gap-2">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium transition-colors sm:text-base ${
                  active
                    ? "bg-blue-50 text-blue-800"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
