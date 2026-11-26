"use client";

import React, { useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/actions/auth";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Truck,
  Users,
  ArrowLeft,
  LogOut,
  ShieldCheck,
} from "lucide-react";

interface AdminNavProps {
  adminName?: string;
  adminEmail?: string;
}

export function AdminNav({ adminName, adminEmail }: AdminNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const links = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/admin/tracking", label: "Tracking", icon: Truck, exact: false },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart, exact: false },
    { href: "/admin/products", label: "Products", icon: Package, exact: false },
    { href: "/admin/team", label: "Admins", icon: Users, exact: false },
  ];

  const handleSignOut = () => {
    startTransition(async () => {
      await logoutAction();
      router.push("/admin/login");
      router.refresh();
    });
  };

  return (
    <div className="bg-white border-b border-slate-200 mb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 py-3.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Store
              </Link>
              <div className="h-4 w-px bg-slate-200" />
              <h1 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
                Admin Tracking Portal
              </h1>
            </div>

            {adminName && (
              <div className="flex lg:hidden items-center gap-2">
                <button
                  onClick={handleSignOut}
                  disabled={isPending}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 overflow-x-auto">
            <nav className="flex items-center gap-1">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = link.exact
                  ? pathname === link.href
                  : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap",
                      isActive
                        ? "bg-slate-900 text-white"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {adminName && (
              <div className="hidden lg:flex items-center gap-3 pl-3 border-l border-slate-200">
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900 leading-none">{adminName}</p>
                  {adminEmail && (
                    <p className="text-[11px] text-slate-400 mt-0.5">{adminEmail}</p>
                  )}
                </div>
                <button
                  onClick={handleSignOut}
                  disabled={isPending}
                  title="Sign out of Admin Portal"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 border border-rose-200 hover:bg-rose-50 transition-colors disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
