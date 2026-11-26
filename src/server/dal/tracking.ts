import { db, withTransaction, orders, orderItems, trackingEvents, type Order, type TrackingEvent } from "@/db";
import { eq, desc, asc, or, ilike, and } from "drizzle-orm";
import crypto from "crypto";

export type TrackingEventStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "exception"
  | "cancelled";

export type OrderStatus = "pending" | "processing" | "shipped" | "delivered" | "cancelled";

function mapEventStatusToOrderStatus(eventStatus: TrackingEventStatus, fallback: OrderStatus): OrderStatus {
  switch (eventStatus) {
    case "pending":
      return "pending";
    case "processing":
      return "processing";
    case "shipped":
    case "in_transit":
    case "out_for_delivery":
      return "shipped";
    case "delivered":
      return "delivered";
    case "cancelled":
      return "cancelled";
    case "exception":
    default:
      return fallback;
  }
}

export interface OrderWithTrackingSummary extends Order {
  latestEvent: TrackingEvent | null;
  eventCount: number;
}

export async function getAllOrdersWithTracking(filters?: {
  query?: string;
  status?: string;
}): Promise<{
  orders: OrderWithTrackingSummary[];
  counts: {
    total: number;
    awaitingDispatch: number;
    inTransit: number;
    delivered: number;
  };
}> {
  const allOrders = await db.select().from(orders).orderBy(desc(orders.createdAt));
  const allEvents = await db
    .select()
    .from(trackingEvents)
    .orderBy(desc(trackingEvents.occurredAt), desc(trackingEvents.createdAt));

  const eventsByOrder = new Map<string, TrackingEvent[]>();
  for (const event of allEvents) {
    const existing = eventsByOrder.get(event.orderId);
    if (existing) {
      existing.push(event);
    } else {
      eventsByOrder.set(event.orderId, [event]);
    }
  }

  const counts = {
    total: allOrders.length,
    awaitingDispatch: allOrders.filter((o) => o.status === "pending" || o.status === "processing").length,
    inTransit: allOrders.filter((o) => o.status === "shipped").length,
    delivered: allOrders.filter((o) => o.status === "delivered").length,
  };

  const q = filters?.query?.trim().toLowerCase() || "";
  const statusFilter = filters?.status?.trim() || "all";

  const enriched = allOrders
    .filter((order) => {
      if (statusFilter !== "all" && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        (order.trackingNumber?.toLowerCase().includes(q) ?? false) ||
        (order.carrier?.toLowerCase().includes(q) ?? false) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerEmail.toLowerCase().includes(q)
      );
    })
    .map((order) => {
      const orderEvents = eventsByOrder.get(order.id) || [];
      return {
        ...order,
        latestEvent: orderEvents[0] || null,
        eventCount: orderEvents.length,
      };
    });

  return { orders: enriched, counts };
}

export async function getOrderTrackingDetail(orderId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
  if (!order) return null;

  const [items, events] = await Promise.all([
    db.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
    db
      .select()
      .from(trackingEvents)
      .where(eq(trackingEvents.orderId, order.id))
      .orderBy(desc(trackingEvents.occurredAt), desc(trackingEvents.createdAt)),
  ]);

  return {
    ...order,
    shippingAddressParsed: JSON.parse(order.shippingAddress) as {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
    },
    items,
    trackingEvents: events,
  };
}

export async function lookupPublicOrderTracking(searchCode: string) {
  const normalized = searchCode.trim();
  if (!normalized) return null;

  const [order] = await db
    .select()
    .from(orders)
    .where(or(ilike(orders.orderNumber, normalized), ilike(orders.trackingNumber, normalized)))
    .limit(1);

  if (!order) return null;

  const [items, events] = await Promise.all([
    db
      .select({
        id: orderItems.id,
        productTitle: orderItems.productTitle,
        quantity: orderItems.quantity,
      })
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id)),
    db
      .select({
        id: trackingEvents.id,
        status: trackingEvents.status,
        title: trackingEvents.title,
        location: trackingEvents.location,
        notes: trackingEvents.notes,
        occurredAt: trackingEvents.occurredAt,
      })
      .from(trackingEvents)
      .where(eq(trackingEvents.orderId, order.id))
      .orderBy(desc(trackingEvents.occurredAt), desc(trackingEvents.createdAt)),
  ]);

  const parsedAddress = JSON.parse(order.shippingAddress) as {
    city?: string;
    state?: string;
    country?: string;
  };

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    carrier: order.carrier,
    trackingNumber: order.trackingNumber,
    trackingUrl: order.trackingUrl,
    estimatedDelivery: order.estimatedDelivery,
    shippedAt: order.shippedAt,
    deliveredAt: order.deliveredAt,
    createdAt: order.createdAt,
    destination: [parsedAddress.city, parsedAddress.state, parsedAddress.country].filter(Boolean).join(", "),
    items,
    trackingEvents: events,
  };
}

export async function updateOrderShipmentDetails(
  orderId: string,
  data: {
    status: OrderStatus;
    carrier?: string | null;
    trackingNumber?: string | null;
    trackingUrl?: string | null;
    estimatedDelivery?: number | null;
  },
  adminUserId: string
) {
  const now = Math.floor(Date.now() / 1000);

  return withTransaction(async (tx) => {
    const [existing] = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!existing) {
      throw new Error("Order not found");
    }

    const shippedAt =
      data.status === "shipped" && !existing.shippedAt ? now : existing.shippedAt;
    const deliveredAt =
      data.status === "delivered" && !existing.deliveredAt ? now : existing.deliveredAt;

    const [updated] = await tx
      .update(orders)
      .set({
        status: data.status,
        carrier: data.carrier || null,
        trackingNumber: data.trackingNumber || null,
        trackingUrl: data.trackingUrl || null,
        estimatedDelivery: data.estimatedDelivery ?? null,
        shippedAt,
        deliveredAt,
        updatedAt: now,
      })
      .where(eq(orders.id, orderId))
      .returning();

    const statusChanged = existing.status !== data.status;
    const trackingAdded = Boolean(data.trackingNumber && data.trackingNumber !== existing.trackingNumber);

    if (statusChanged || trackingAdded) {
      const eventTitle = trackingAdded
        ? `Tracking Assigned (${data.carrier || "Courier"}: ${data.trackingNumber})`
        : `Order status updated to ${data.status}`;

      await tx.insert(trackingEvents).values({
        id: crypto.randomUUID(),
        orderId,
        status: data.status,
        title: eventTitle,
        location: null,
        notes: data.carrier ? `Carrier: ${data.carrier}` : null,
        updatedBy: adminUserId,
        occurredAt: now,
        createdAt: now,
      });
    }

    return updated;
  });
}

export async function addOrderTrackingEvent(
  orderId: string,
  event: {
    status: TrackingEventStatus;
    title: string;
    location?: string | null;
    notes?: string | null;
  },
  adminUserId: string
) {
  const now = Math.floor(Date.now() / 1000);

  return withTransaction(async (tx) => {
    const [existing] = await tx.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!existing) {
      throw new Error("Order not found");
    }

    const nextOrderStatus = mapEventStatusToOrderStatus(event.status, existing.status);
    const shippedAt =
      nextOrderStatus === "shipped" && !existing.shippedAt ? now : existing.shippedAt;
    const deliveredAt =
      nextOrderStatus === "delivered" && !existing.deliveredAt ? now : existing.deliveredAt;

    const [createdEvent] = await tx
      .insert(trackingEvents)
      .values({
        id: crypto.randomUUID(),
        orderId,
        status: event.status,
        title: event.title.trim(),
        location: event.location?.trim() || null,
        notes: event.notes?.trim() || null,
        updatedBy: adminUserId,
        occurredAt: now,
        createdAt: now,
      })
      .returning();

    await tx
      .update(orders)
      .set({
        status: nextOrderStatus,
        shippedAt,
        deliveredAt,
        updatedAt: now,
      })
      .where(eq(orders.id, orderId));

    return createdEvent;
  });
}

export async function deleteOrderTrackingEvent(eventId: string, orderId: string) {
  return db
    .delete(trackingEvents)
    .where(and(eq(trackingEvents.id, eventId), eq(trackingEvents.orderId, orderId)));
}
