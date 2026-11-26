import { z } from "zod";

export const ORDER_STATUS_VALUES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export const TRACKING_EVENT_STATUS_VALUES = [
  "pending",
  "processing",
  "shipped",
  "in_transit",
  "out_for_delivery",
  "delivered",
  "exception",
  "cancelled",
] as const;

export const updateShipmentSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  status: z.enum(ORDER_STATUS_VALUES),
  carrier: z.string().trim().max(100).optional().nullable(),
  trackingNumber: z.string().trim().max(120).optional().nullable(),
  trackingUrl: z
    .string()
    .trim()
    .refine(
      (val) => !val || val.startsWith("https://") || val.startsWith("http://"),
      "Tracking URL must start with http:// or https://"
    )
    .optional()
    .nullable(),
  estimatedDeliveryDate: z.string().trim().optional().nullable(),
});

export const addTrackingEventSchema = z.object({
  orderId: z.string().min(1, "Order ID is required"),
  status: z.enum(TRACKING_EVENT_STATUS_VALUES),
  title: z.string().trim().min(2, "Event title must be at least 2 characters").max(120),
  location: z.string().trim().max(120).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});

export type UpdateShipmentInput = z.infer<typeof updateShipmentSchema>;
export type AddTrackingEventInput = z.infer<typeof addTrackingEventSchema>;
