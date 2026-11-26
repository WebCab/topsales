import React from "react";
import Link from "next/link";
import { getAllOrdersWithTracking } from "@/server/dal/tracking";
import { formatPrice, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OrderStatusSelect } from "@/components/admin/order-status-select";
import { Truck, Clock, CheckCircle2, Package, Search, SlidersHorizontal, ArrowRight } from "lucide-react";

interface AdminTrackingPageProps {
  searchParams: Promise<{
    query?: string;
    status?: string;
  }>;
}

const STATUS_FILTERS = [
  { key: "all", label: "All Shipments" },
  { key: "pending", label: "Pending" },
  { key: "processing", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
];

export default async function AdminTrackingPage({ searchParams }: AdminTrackingPageProps) {
  const params = await searchParams;
  const query = params.query || "";
  const status = params.status || "all";

  const { orders, counts } = await getAllOrdersWithTracking({ query, status });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Shipment &amp; Order Tracking</h1>
          <p className="text-xs text-slate-500 mt-1">
            Assign carriers, tracking numbers, delivery dates, and live tracking milestones
          </p>
        </div>
        <Link href="/track">
          <Button variant="outline" size="sm">
            Preview Public Tracker <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Total Shipments</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{counts.total}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Awaiting Dispatch</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{counts.awaitingDispatch}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">In Transit</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{counts.inTransit}</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">Delivered</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-slate-900 mt-2">{counts.delivered}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <form method="GET" action="/admin/tracking" className="flex items-center gap-2 flex-1 max-w-md">
            <input type="hidden" name="status" value={status} />
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="query"
                defaultValue={query}
                placeholder="Search order #, tracking #, carrier, customer..."
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-300 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <Button type="submit" size="sm">
              Search
            </Button>
          </form>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {STATUS_FILTERS.map((item) => (
              <Link
                key={item.key}
                href={`/admin/tracking?status=${item.key}${query ? `&query=${encodeURIComponent(query)}` : ""}`}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  status === item.key
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-semibold border-b border-slate-100">
              <tr>
                <th className="px-5 py-3.5">Order #</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Carrier &amp; Tracking #</th>
                <th className="px-5 py-3.5">Latest Milestone</th>
                <th className="px-5 py-3.5">Quick Status</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    No matching shipments found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-3.5">
                      <Link
                        href={`/admin/tracking/${order.id}`}
                        className="font-bold text-slate-900 hover:text-emerald-600"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="text-[11px] text-slate-400 mt-0.5">{formatDate(order.createdAt)}</p>
                    </td>

                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{order.customerName}</p>
                      <p className="text-slate-400">{order.customerEmail}</p>
                    </td>

                    <td className="px-5 py-3.5">
                      {order.trackingNumber ? (
                        <div>
                          <p className="font-semibold text-slate-900">
                            {order.carrier || "Carrier"}
                          </p>
                          <p className="font-mono text-[11px] text-emerald-700">
                            {order.trackingNumber}
                          </p>
                        </div>
                      ) : (
                        <Badge variant="warning">Unassigned</Badge>
                      )}
                    </td>

                    <td className="px-5 py-3.5 max-w-[220px]">
                      {order.latestEvent ? (
                        <div>
                          <p className="font-medium text-slate-800 truncate">
                            {order.latestEvent.title}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {order.eventCount} checkpoint{order.eventCount === 1 ? "" : "s"}
                          </p>
                        </div>
                      ) : (
                        <span className="text-slate-400">No milestones yet</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5">
                      <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
                    </td>

                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {formatPrice(order.totalInCents)}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <Link href={`/admin/tracking/${order.id}`}>
                        <Button variant="primary" size="sm" className="h-8 px-3 text-xs">
                          <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5" />
                          Manage
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
