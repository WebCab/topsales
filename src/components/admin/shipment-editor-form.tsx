"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { updateShipmentAction } from "@/actions/admin";
import { Save } from "lucide-react";

interface ShipmentEditorFormProps {
  orderId: string;
  initialStatus: string;
  initialCarrier: string | null;
  initialTrackingNumber: string | null;
  initialTrackingUrl: string | null;
  initialEstimatedDelivery: number | null;
}

function toDateInputValue(epochSeconds: number | null): string {
  if (!epochSeconds) return "";
  return new Date(epochSeconds * 1000).toISOString().slice(0, 10);
}

export function ShipmentEditorForm({
  orderId,
  initialStatus,
  initialCarrier,
  initialTrackingNumber,
  initialTrackingUrl,
  initialEstimatedDelivery,
}: ShipmentEditorFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const [status, setStatus] = useState(initialStatus);
  const [carrier, setCarrier] = useState(initialCarrier || "");
  const [trackingNumber, setTrackingNumber] = useState(initialTrackingNumber || "");
  const [trackingUrl, setTrackingUrl] = useState(initialTrackingUrl || "");
  const [estimatedDeliveryDate, setEstimatedDeliveryDate] = useState(
    toDateInputValue(initialEstimatedDelivery)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await updateShipmentAction({
        orderId,
        status,
        carrier,
        trackingNumber,
        trackingUrl,
        estimatedDeliveryDate,
      });

      if (res.success) {
        setFeedback({ type: "success", text: res.message || "Shipment saved" });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.message || "Failed to save shipment" });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {feedback && (
        <div
          className={`p-3 rounded-lg text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
              : "bg-rose-50 border-rose-200 text-rose-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">Fulfillment Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <Input
          label="Carrier / Courier"
          placeholder="FedEx, UPS, DHL, USPS, TCS..."
          value={carrier}
          onChange={(e) => setCarrier(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Tracking Number"
          placeholder="e.g. FDX-8849201475"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
        />

        <Input
          label="Estimated Delivery Date"
          type="date"
          value={estimatedDeliveryDate}
          onChange={(e) => setEstimatedDeliveryDate(e.target.value)}
        />
      </div>

      <Input
        label="Carrier Tracking URL (Optional)"
        type="url"
        placeholder="https://www.fedex.com/fedextrack/?trknbr=..."
        value={trackingUrl}
        onChange={(e) => setTrackingUrl(e.target.value)}
      />

      <Button type="submit" variant="primary" isLoading={isPending} className="w-full sm:w-auto">
        <Save className="w-4 h-4 mr-1.5" />
        Save Shipment Details
      </Button>
    </form>
  );
}
