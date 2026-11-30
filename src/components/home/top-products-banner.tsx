import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Award, ShieldCheck, Truck } from "lucide-react";

export function TopProductsBanner() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-slate-950 text-white border border-slate-800 shadow-xl min-h-[340px] flex items-center">
        <img
          src="/images/banners/ad-top-products.jpg"
          alt="TopSales Top Products Flagship Collection Advertisement"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/85 to-slate-950/20" />

        <div className="relative z-10 p-8 sm:p-12 lg:p-14 max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" /> Top Products Spotlight
          </div>

          <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Best-Selling Flagships.{" "}
            <span className="text-emerald-400">Up to 25% Off Bundles.</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Pair our Pro Noise-Canceling Headphones, AMOLED Smartwatch, and Cushion Running Sneakers — backed by verified express tracking and a 30-day guarantee.
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-400" /> Free Express Shipping
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> 2-Year Warranty
            </span>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link href="/products?sort=price_desc">
              <Button size="lg" className="font-bold px-7 shadow-lg shadow-emerald-950/50">
                Shop Top Products <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/track">
              <Button
                variant="outline"
                size="lg"
                className="bg-slate-900/60 border-slate-600 text-white hover:bg-slate-800 hover:text-white"
              >
                Track Your Order
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
