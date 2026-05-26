"use client";

import { Compass, LogOut, Menu, UserCircle, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/constants/app";
import { useAuth } from "@/hooks/use-auth";
import { useCompare } from "@/hooks/use-compare";

const links = [
  { href: "/", label: "Colleges" },
  { href: "/compare", label: "Compare" },
  { href: "/saved", label: "Saved" }
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { selectedIds } = useCompare();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Main">
        <Link href="/" className="focus-ring flex items-center gap-2 rounded-md">
          <span className="grid h-9 w-9 place-items-center rounded-md bg-brand-700 text-white">
            <Compass className="h-5 w-5" aria-hidden />
          </span>
          <span className="text-lg font-semibold text-ink">{APP_NAME}</span>
        </Link>

        <div className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="focus-ring rounded-md px-3 py-2 text-sm font-medium text-muted hover:text-ink">
              {link.label}
              {link.href === "/compare" && selectedIds.length > 0 ? (
                <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-700">{selectedIds.length}</span>
              ) : null}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="flex items-center gap-2 text-sm text-muted">
                <UserCircle className="h-4 w-4" aria-hidden />
                {user.name}
              </span>
              <Button variant="secondary" size="sm" onClick={() => logout()}>
                <LogOut className="h-4 w-4" aria-hidden />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button asChild href="/login" variant="ghost" size="sm">
                Login
              </Button>
              <Button asChild href="/signup" size="sm">
                Sign up
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="focus-ring grid h-10 w-10 place-items-center rounded-md md:hidden"
          aria-label="Toggle navigation"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open ? (
        <div className="border-t border-line bg-white px-4 py-4 md:hidden">
          <div className="grid gap-2">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-md px-3 py-2 text-sm font-medium text-muted hover:bg-brand-50 hover:text-ink">
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            {user ? (
              <Button className="w-full" variant="secondary" onClick={() => logout()}>
                Logout
              </Button>
            ) : (
              <>
                <Button asChild className="w-full" href="/login" variant="secondary">
                  Login
                </Button>
                <Button asChild className="w-full" href="/signup">
                  Sign up
                </Button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
