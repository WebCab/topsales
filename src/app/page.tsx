import React from "react";
import Link from "next/link";
import { getProducts, getAllCategories } from "@/server/dal/products";
import { ProductCard } from "@/components/product/product-card";
import { HeroSlider } from "@/components/home/hero-slider";
import { TopProductsBanner } from "@/components/home/top-products-banner";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, Zap } from "lucide-react";

const CATEGORY_FALLBACK_IMAGES: Record<string, string> = {
  electronics: "/images/categories/electronics.jpg",
  apparel: "/images/categories/apparel.jpg",
  home: "/images/categories/home.jpg",
  footwear: "/images/categories/footwear.jpg",
};

export default async function HomePage() {
  const [productsData, categories] = await Promise.all([
    getProducts({ limit: 8, sortBy: "newest" }),
    getAllCategories(),
  ]);

  return (
    <div className="space-y-16 pb-16">
      <HeroSlider />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Shop by Category</h2>
            <p className="text-sm text-slate-500 mt-1">
              Discover popular collections handpicked for you
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((category) => {
            const categoryImage =
              category.imageUrl || CATEGORY_FALLBACK_IMAGES[category.slug];

            return (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-emerald-500 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
              >
                <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                  {categoryImage ? (
                    <img
                      src={categoryImage}
                      alt={category.name}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-emerald-50 text-emerald-600">
                      <Zap className="w-8 h-8" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 text-xs font-bold uppercase tracking-wider text-white bg-slate-900/70 backdrop-blur px-2.5 py-1 rounded-md">
                    {category.name}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">
                      {category.description || "Explore our top-selling items"}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600 mt-4 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Browse Collection <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <TopProductsBanner />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1">
              <TrendingUp className="w-4 h-4" /> Fresh Drops
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
          </div>
          <Link href="/products" className="text-sm font-semibold text-slate-600 hover:text-emerald-600">
            View Catalog ({productsData.total})
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {productsData.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to elevate your shopping experience?
            </h3>
            <p className="text-sm text-slate-300">
              Join thousands of customers enjoying guaranteed fast shipping, reliable inventory, and continuous customer care.
            </p>
          </div>
          <Link href="/products">
            <Button size="lg" className="whitespace-nowrap px-8 py-3">
              Shop Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
