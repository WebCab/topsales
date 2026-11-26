import React from "react";
import Link from "next/link";
import { lookupPublicOrderTracking } from "@/server/dal/tracking";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrackingTimeline } from "@/components/tracking/tracking-timeline";
import { Search, Truck, MapPin, Package, ExternalLink, Calendar } from "lucide-react";

interface TrackOrderPageProps {
  searchParams: Promise<{
    code?: string;
  }>;
}

const PROGRESS_STEPS = ["pending", "processing", "shipped", "delivered"] as const;

export default async function TrackOrderPage({ searchParams }: TrackOrderPageProps) {
  const params = await searchParams;
  const code = params.code?.trim() || "";
  const tracking = code ? await lookupPublicOrderTracking(code) : null;

  const currentStepIndex = tracking
    ? PROGRESS_STEPS.indexOf(tracking.status as (typeof PROGRESS_STEPS)[number])
    : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
          <Truck className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Track Your Shipment
        </h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto">
          Enter your TopSales Order Number (e.g. <code className="font-mono text-slate-700">ORD-...</code>) or Courier Tracking Number to view live status and delivery milestones.
        </p>

        <form
          method="GET"
          action="/track"
          className="max-w-xl mx-auto pt-2 flex flex-col sm:flex-row gap-2.5"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="code"
              defaultValue={code}
              placeholder="Order # or Tracking # (e.g. FDX-8849201475)"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>
          <Button type="submit" size="lg" className="h-11 px-6 font-bold">
            Track Order
          </Button>
        </form>
      </div>

      {code && !tracking && (
        <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-2">
          <p className="text-sm font-bold text-slate-900">
            No shipment found for &ldquo;{code}&rdquo;
          </p>
          <p className="text-xs text-slate-500">
            Double-check your Order Number or Tracking Number, or{" "}
            <Link href="/account" className="text-emerald-600 font-semibold hover:underline">
              sign in to your account
            </Link>{" "}
            to see all your orders.
          </p>
        </div>
      )}

      {tracking && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                  Order Number
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-0.5">
                  {tracking.orderNumber}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Placed on {formatDate(tracking.createdAt)}
                </p>
              </div>

              <Badge
                variant={tracking.status === "delivered" ? "success" : "info"}
                className="capitalize self-start sm:self-center text-xs px-3 py-1"
              >
                {tracking.status}
              </Badge>
            </div>

            {tracking.status !== "cancelled" && (
              <div className="grid grid-cols-4 gap-2 pt-2">
                {PROGRESS_STEPS.map((step, idx) => {
                  const completed = currentStepIndex >= idx;
                  return (
                    <div key={step} className="space-y-1.5">
                      <div
                        className={`h-2 rounded-full transition-colors ${
                          completed ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      />
                      <p
                        className={`text-[11px] font-bold capitalize ${
                          completed ? "text-emerald-700" : "text-slate-400"
                        }`}
                      >
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
              <div className="space-y-1">
                <span className="text-slate-400 font-semibold uppercase text-[10px]">
                  Carrier &amp; Tracking
                </span>
                {tracking.trackingNumber ? (
                  <div>
                    <p className="font-bold text-slate-900">{tracking.carrier || "Courier"}</p>
                    <p className="font-mono text-emerald-700">{tracking.trackingNumber}</p>
                    {tracking.trackingUrl && (
                      <a
                        href={tracking.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-emerald-600 font-semibold hover:underline mt-1"
                      >
                        Track on Carrier Site <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ) : (
                  <p className="text-slate-500">Awaiting courier handoff</p>
                )}
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 font-semibold uppercase text-[10px] flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> Destination
                </span>
                <p className="font-semibold text-slate-900">{tracking.destination || "On file"}</p>
              </div>

              <div className="space-y-1">
                <span className="text-slate-400 font-semibold uppercase text-[10px] flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Estimated Delivery
                </span>
                <p className="font-semibold text-slate-900">
                  {tracking.deliveredAt
                    ? `Delivered ${formatDate(tracking.deliveredAt)}`
                    : tracking.estimatedDelivery
                    ? formatDate(tracking.estimatedDelivery)
                    : "Pending dispatch"}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
                Shipment Timeline
              </h3>
              <TrackingTimeline events={tracking.trackingEvents} />
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 h-fit">
              <h3 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
                <Package className="w-4 h-4 text-emerald-600" /> Items ({tracking.items.length})
              </h3>
              <ul className="divide-y divide-slate-100 text-xs">
                {tracking.items.map((item) => (
                  <li key={item.id} className="py-2.5 flex justify-between gap-2">
                    <span className="font-medium text-slate-800">{item.productTitle}</span>
                    <span className="text-slate-500 font-semibold">×{item.quantity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
