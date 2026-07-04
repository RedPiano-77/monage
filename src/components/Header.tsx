"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { APP_NAME } from "@/lib/branding";

const navItems = [
  { href: "/", label: "ダッシュボード" },
  { href: "/transactions", label: "入出金" },
  { href: "/monthly", label: "月別" },
  { href: "/compare", label: "比較" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header
      className="app-header sticky top-0 z-10 border-b border-border backdrop-blur-md"
      style={{ background: "var(--header-bg)" }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-secondary text-sm font-extrabold text-white shadow-md transition-transform group-hover:scale-105">
            M
          </span>
          <span className="bg-gradient-to-r from-accent to-accent-secondary bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
            {APP_NAME}
          </span>
        </Link>
        <nav className="flex gap-1 overflow-x-auto rounded-2xl bg-surface/70 p-1 shadow-sm">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-accent to-accent-secondary font-semibold text-white shadow-sm"
                    : "text-muted hover:bg-income-soft hover:text-foreground"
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
