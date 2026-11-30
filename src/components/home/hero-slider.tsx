"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Snowflake, Flame } from "lucide-react";

interface HeroSlide {
  id: string;
  badge: string;
  badgeIcon: "sparkles" | "snowflake" | "flame";
  accentClass: string;
  titleLine1: string;
  titleHighlight: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  imageUrl: string;
  imageAlt: string;
  offerTag: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: "website-mega-sale",
    badge: "Website Mega Sale • Up to 40% Off",
    badgeIcon: "flame",
    accentClass: "from-emerald-400 to-teal-200",
    titleLine1: "Elevate Your Everyday",
    titleHighlight: "Flagship Tech & Style",
    description:
      "Save big sitewide on noise-canceling studio audio, AMOLED wearables, and performance gear with fast tracked delivery.",
    primaryCta: { label: "Shop Mega Sale", href: "/products" },
    secondaryCta: { label: "Featured Electronics", href: "/products?category=electronics" },
    imageUrl: "/images/banners/hero-mega-sale.jpg",
    imageAlt: "TopSales Website Mega Sale featuring wireless headphones, smartwatch, and sneakers",
    offerTag: "Limited-Time Sitewide Event",
  },
  {
    id: "winter-sales",
    badge: "Winter Sales • Extra 30% Off Layers",
    badgeIcon: "snowflake",
    accentClass: "from-sky-300 to-emerald-300",
    titleLine1: "Built for Cold Weather,",
    titleHighlight: "Winter Sale Is Live",
    description:
      "Stay warm with 480 GSM heavyweight organic cotton hoodies, weatherproof Gore-Tex city shells, and cozy home essentials.",
    primaryCta: { label: "Shop Winter Collection", href: "/products?category=apparel" },
    secondaryCta: { label: "Cozy Home Goods", href: "/products?category=home" },
    imageUrl: "/images/banners/hero-winter-sale.jpg",
    imageAlt: "TopSales Winter Sale featuring technical winter jacket, organic hoodie, and ceramic mug",
    offerTag: "Free Express Shipping Over $50",
  },
  {
    id: "new-season-drops",
    badge: "New Season Arrivals • Fresh Curated Drops",
    badgeIcon: "sparkles",
    accentClass: "from-amber-300 to-emerald-300",
    titleLine1: "Precision Workspace &",
    titleHighlight: "Artisan Home Drops",
    description:
      "Discover tactile CNC aluminum mechanical keyboards, hand-poured soy botanical candles, and knit cushion runners.",
    primaryCta: { label: "Explore New Arrivals", href: "/products?sort=newest" },
    secondaryCta: { label: "Browse Footwear", href: "/products?category=footwear" },
    imageUrl: "/images/banners/hero-new-arrivals.jpg",
    imageAlt: "TopSales New Arrivals featuring mechanical keyboard, pour-over coffee set, and amber candle",
    offerTag: "30-Day Hassle-Free Returns",
  },
];

function renderBadgeIcon(icon: HeroSlide["badgeIcon"]) {
  switch (icon) {
    case "snowflake":
      return <Snowflake className="w-3.5 h-3.5" />;
    case "flame":
      return <Flame className="w-3.5 h-3.5" />;
    default:
      return <Sparkles className="w-3.5 h-3.5" />;
  }
}

export function HeroSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(goNext, 6000);
    return () => clearInterval(timer);
  }, [isPaused, goNext]);

  const activeSlide = SLIDES[activeIndex];

  return (
    <section
      className="relative overflow-hidden bg-slate-950 text-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-roledescription="carousel"
      aria-label="Promotional sales banners"
    >
      <div className="relative min-h-[460px] sm:min-h-[520px] lg:min-h-[560px] flex items-center">
        {SLIDES.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              index === activeIndex ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
            aria-hidden={index !== activeIndex}
          >
            <img
              src={slide.imageUrl}
              alt={slide.imageAlt}
              className="w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-slate-950/25" />
          </div>
        ))}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10 py-16 sm:py-20">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold tracking-wide">
              {renderBadgeIcon(activeSlide.badgeIcon)}
              {activeSlide.badge}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
              {activeSlide.titleLine1}{" "}
              <span
                className={`block sm:inline text-transparent bg-clip-text bg-gradient-to-r ${activeSlide.accentClass}`}
              >
                {activeSlide.titleHighlight}
              </span>
            </h1>

            <p className="text-sm sm:text-lg text-slate-200 leading-relaxed max-w-xl">
              {activeSlide.description}
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <Link href={activeSlide.primaryCta.href}>
                <Button
                  size="lg"
                  className="w-full sm:w-auto px-7 py-3 text-sm sm:text-base font-bold shadow-lg shadow-emerald-950/50"
                >
                  {activeSlide.primaryCta.label} <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href={activeSlide.secondaryCta.href}>
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto bg-slate-900/60 backdrop-blur border-slate-500/70 text-white hover:bg-slate-800 hover:text-white px-6 py-3 text-sm sm:text-base"
                >
                  {activeSlide.secondaryCta.label}
                </Button>
              </Link>
            </div>

            <p className="text-xs font-medium text-emerald-300/90 pt-1">
              {activeSlide.offerTag}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous banner"
          className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/70 hover:bg-emerald-600 border border-white/15 text-white items-center justify-center backdrop-blur transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next banner"
          className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/70 hover:bg-emerald-600 border border-white/15 text-white items-center justify-center backdrop-blur transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 bg-slate-950/60 backdrop-blur px-3.5 py-2 rounded-full border border-white/10">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Show slide ${index + 1}: ${slide.badge}`}
              aria-current={index === activeIndex}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                index === activeIndex
                  ? "w-8 bg-emerald-400"
                  : "w-2 bg-slate-500 hover:bg-slate-300"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
