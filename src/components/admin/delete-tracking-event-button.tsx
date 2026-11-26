"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteTrackingEventAction } from "@/actions/admin";
import { Trash2 } from "lucide-react";

export function DeleteTrackingEventButton({
  eventId,
  orderId,
}: {
  eventId: string;
  orderId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      await deleteTrackingEventAction(eventId, orderId);
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      title="Remove tracking checkpoint"
      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50"
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  );
}
