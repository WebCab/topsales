"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { addTrackingEventAction } from "@/actions/admin";
import { PlusCircle } from "lucide-react";

interface AddTrackingEventFormProps {
  orderId: string;
}

export function AddTrackingEventForm({ orderId }: AddTrackingEventFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const [status, setStatus] = useState("in_transit");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await addTrackingEventAction({
        orderId,
        status,
        title,
        location,
        notes,
      });

      if (res.success) {
        setTitle("");
        setLocation("");
        setNotes("");
        setFeedback({ type: "success", text: "Checkpoint added to shipment timeline." });
        router.refresh();
      } else {
        setFeedback({ type: "error", text: res.message || "Failed to add checkpoint" });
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
          <label className="block text-xs font-semibold text-slate-700">Milestone Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="pending">Pending</option>
            <option value="processing">Processing / Packing</option>
            <option value="shipped">Shipped / Picked Up</option>
            <option value="in_transit">In Transit</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="exception">Delivery Exception / Delay</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <Input
          label="Hub / City Location"
          placeholder="e.g. Chicago Distribution Hub, IL"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>

      <Input
        label="Milestone Headline"
        placeholder="e.g. Departed regional sorting facility"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-slate-700">
          Courier Notes (Optional)
        </label>
        <textarea
          rows={2}
          placeholder="Additional details visible on the tracking timeline..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      <Button type="submit" variant="secondary" isLoading={isPending} className="w-full sm:w-auto">
        <PlusCircle className="w-4 h-4 mr-1.5" />
        Add Tracking Checkpoint
      </Button>
    </form>
  );
}
