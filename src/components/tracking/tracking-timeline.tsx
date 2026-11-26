import React from "react";
import { formatDate } from "@/lib/utils";
import {
  CheckCircle2,
  Clock,
  Package,
  Truck,
  MapPin,
  AlertTriangle,
  XCircle,
} from "lucide-react";

export interface TimelineEventItem {
  id: string;
  status: string;
  title: string;
  location?: string | null;
  notes?: string | null;
  occurredAt: number;
}

interface TrackingTimelineProps {
  events: TimelineEventItem[];
  renderAction?: (event: TimelineEventItem) => React.ReactNode;
}

function getEventIcon(status: string) {
  switch (status) {
    case "delivered":
      return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
    case "shipped":
    case "in_transit":
    case "out_for_delivery":
      return <Truck className="w-4 h-4 text-blue-600" />;
    case "processing":
      return <Package className="w-4 h-4 text-indigo-600" />;
    case "exception":
      return <AlertTriangle className="w-4 h-4 text-amber-600" />;
    case "cancelled":
      return <XCircle className="w-4 h-4 text-rose-600" />;
    default:
      return <Clock className="w-4 h-4 text-slate-500" />;
  }
}

function getStatusPillStyle(status: string) {
  switch (status) {
    case "delivered":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "shipped":
    case "in_transit":
    case "out_for_delivery":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "processing":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "exception":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "cancelled":
      return "bg-rose-50 text-rose-700 border-rose-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function TrackingTimeline({ events, renderAction }: TrackingTimelineProps) {
  if (events.length === 0) {
    return (
      <div className="py-8 text-center text-xs text-slate-500 border border-dashed border-slate-200 rounded-xl">
        No tracking updates recorded yet.
      </div>
    );
  }

  return (
    <div className="relative space-y-5 before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
      {events.map((event, index) => (
        <div key={event.id} className="relative pl-10">
          <div
            className={`absolute left-0 top-0.5 w-8 h-8 rounded-full border flex items-center justify-center bg-white ${
              index === 0 ? "border-emerald-400 ring-4 ring-emerald-50" : "border-slate-200"
            }`}
          >
            {getEventIcon(event.status)}
          </div>

          <div className="bg-slate-50/70 border border-slate-200/80 rounded-xl p-3.5 flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{event.title}</span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${getStatusPillStyle(
                    event.status
                  )}`}
                >
                  {event.status.replace(/_/g, " ")}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span>{formatDate(event.occurredAt)}</span>
                {event.location && (
                  <span className="inline-flex items-center gap-1 text-slate-600 font-medium">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    {event.location}
                  </span>
                )}
              </div>

              {event.notes && <p className="text-xs text-slate-600 pt-0.5">{event.notes}</p>}
            </div>

            {renderAction && <div className="shrink-0">{renderAction(event)}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
