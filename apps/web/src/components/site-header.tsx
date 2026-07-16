"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPinned, PlusCircle, Shield } from "lucide-react";
import clsx from "clsx";

const nav = [
  { href: "/reports", label: "Reports", icon: MapPinned },
  { href: "/report", label: "Report", icon: PlusCircle },
  { href: "/admin", label: "Admin", icon: Shield },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-civic-border/80 bg-civic-card/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-civic-primary text-white shadow-sm">
            <MapPinned className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-civic-secondary">CivicWatch</div>
            <div className="text-xs text-slate-600">
              Anonymous civic reporting
            </div>
          </div>
        </Link>

        <nav className="flex items-center gap-1">
          {nav.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition",
                  active
                    ? "bg-civic-primary text-white shadow-sm"
                    : "text-slate-700 hover:bg-slate-100",
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

