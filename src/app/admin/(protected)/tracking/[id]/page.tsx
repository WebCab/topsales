import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOrderTrackingDetail } from "@/server/dal/tracking";
import { formatPrice, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ShipmentEditorForm } from "@/components/admin/shipment-editor-form";
import { AddTrackingEventForm } from "@/components/admin/add-tracking-event-form";
import { DeleteTrackingEventButton } from "@/components/admin/delete-tracking-event-button";
import { TrackingTimeline } from "@/components/tracking/tracking-timeline";
import { ArrowLeft, MapPin, Package, Truck, ExternalLink, Clock } from "lucide-react";

interface AdminTrackingDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function AdminTrackingDetailPage({ params }: AdminTrackingDetailPageProps) {
  const { id } = await params;
  const order = await getOrderTrackingDetail(id);

  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin/tracking"
          className="text-xs font-semibold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Tracking Portal
        </Link>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Shipment Control
          </span>
          <h1 className="text-2xl font-black text-slate-900 mt-1">{order.orderNumber}</h1>
          <p className="text-xs text-slate-500 mt-1">
            {order.customerName} ({order.customerEmail}) • Placed {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={order.status === "delivered" ? "success" : "info"} className="capitalize">
            Status: {order.status}
          </Badge>
          <Badge variant={order.paymentStatus === "paid" ? "success" : "warning"} className="capitalize">
            Payment: {order.paymentStatus}
          </Badge>
          {order.trackingUrl && (
            <a
              href={order.trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline px-2 py-1"
            >
              Carrier Link <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-600" /> Carrier &amp; Dispatch Details
            </h2>

            <ShipmentEditorForm
              orderId={order.id}
              initialStatus={order.status}
              initialCarrier={order.carrier}
              initialTrackingNumber={order.trackingNumber}
              initialTrackingUrl={order.trackingUrl}
              initialEstimatedDelivery={order.estimatedDelivery}
            />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-600" /> Post New Tracking Milestone
            </h2>

            <AddTrackingEventForm orderId={order.id} />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100">
              Live Shipment Timeline ({order.trackingEvents.length})
            </h2>

            <TrackingTimeline
              events={order.trackingEvents}
              renderAction={(event) => (
                <DeleteTrackingEventButton eventId={event.id} orderId={order.id} />
              )}
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" /> Destination Address
            </h2>

            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-900">{order.customerName}</p>
              <p>{order.shippingAddressParsed.line1}</p>
              {order.shippingAddressParsed.line2 && <p>{order.shippingAddressParsed.line2}</p>}
              <p>
                {order.shippingAddressParsed.city}, {order.shippingAddressParsed.state}{" "}
                {order.shippingAddressParsed.postalCode}
              </p>
              <p>{order.shippingAddressParsed.country}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-600" /> Package Contents
            </h2>

            <div className="divide-y divide-slate-100">
              {order.items.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-semibold text-slate-900">{item.productTitle}</p>
                    <p className="text-slate-500">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-bold text-slate-900">{formatPrice(item.totalInCents)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between text-sm font-bold text-slate-900">
              <span>Order Total</span>
              <span className="text-emerald-600">{formatPrice(order.totalInCents)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
