"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { adminLoginAction } from "@/actions/auth";
import { ShieldCheck, ArrowLeft, Truck } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setGeneralError(null);

    startTransition(async () => {
      const res = await adminLoginAction({ email, password });
      if (res.success) {
        router.push("/admin/tracking");
        router.refresh();
      } else {
        if (res.errors) {
          setErrors(res.errors);
        }
        setGeneralError(res.message || "Failed to sign in");
      }
    });
  };

  return (
    <div className="min-h-[82vh] bg-slate-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <Link href="/" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
          </Link>
          <Link href="/login" className="hover:text-emerald-400 transition-colors">
            Customer Login →
          </Link>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold uppercase tracking-wider">
              <Truck className="w-3 h-3" /> Operations & Tracking
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Admin Portal Sign In
            </h1>
            <p className="text-xs text-slate-500">
              Sign in with an administrator account to manage shipments, tracking milestones, and inventory.
            </p>
          </div>

          {generalError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg font-medium">
              {generalError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Admin Email"
              type="email"
              placeholder="admin@topsales.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email?.[0]}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password?.[0]}
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isPending}
              className="w-full mt-2 py-2.5 font-bold bg-slate-900 hover:bg-slate-800"
            >
              Access Admin Console
            </Button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-3 border-t border-slate-100 space-y-1.5">
            <p>
              Need an admin account?{" "}
              <Link href="/admin/register" className="font-semibold text-emerald-600 hover:text-emerald-700">
                Admin Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
