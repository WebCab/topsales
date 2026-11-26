"use server";

import { requireAdmin, hashPassword } from "@/lib/auth";
import { productSchema, updateProductSchema } from "@/lib/validations/product";
import { createAdminAccountSchema } from "@/lib/validations/auth";
import { updateShipmentSchema, addTrackingEventSchema } from "@/lib/validations/tracking";
import { createProduct, updateProduct, deleteProduct } from "@/server/dal/products";
import { updateOrderStatus } from "@/server/dal/orders";
import { findUserByEmail, createUser } from "@/server/dal/users";
import {
  updateOrderShipmentDetails,
  addOrderTrackingEvent,
  deleteOrderTrackingEvent,
} from "@/server/dal/tracking";
import { revalidatePath } from "next/cache";

export async function createProductAction(formData: unknown) {
  await requireAdmin();

  const parsed = productSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await createProduct(parsed.data);
    revalidatePath("/products");
    revalidatePath("/admin/products");
    return {
      success: true,
      message: "Product created successfully",
      product,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Failed to create product",
    };
  }
}

export async function updateProductAction(formData: unknown) {
  await requireAdmin();

  const parsed = updateProductSchema.safeParse(formData);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const { id, ...updateData } = parsed.data;

  try {
    const updated = await updateProduct(id, updateData);
    revalidatePath("/products");
    revalidatePath("/admin/products");
    return {
      success: true,
      message: "Product updated successfully",
      product: updated,
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Failed to update product",
    };
  }
}

export async function deleteProductAction(productId: string) {
  await requireAdmin();

  try {
    await deleteProduct(productId);
    revalidatePath("/products");
    revalidatePath("/admin/products");
    return {
      success: true,
      message: "Product deleted successfully",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Failed to delete product",
    };
  }
}

export async function updateOrderStatusAction(orderId: string, status: any) {
  await requireAdmin();

  try {
    await updateOrderStatus(orderId, status);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/tracking");
    revalidatePath(`/admin/tracking/${orderId}`);
    revalidatePath("/account");
    revalidatePath(`/account/orders/${orderId}`);
    return {
      success: true,
      message: "Order status updated",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Failed to update order status",
    };
  }
}

export async function updateShipmentAction(input: unknown) {
  const admin = await requireAdmin();

  const parsed = updateShipmentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const { orderId, status, carrier, trackingNumber, trackingUrl, estimatedDeliveryDate } =
    parsed.data;

  let estimatedDelivery: number | null = null;
  if (estimatedDeliveryDate) {
    const ms = Date.parse(estimatedDeliveryDate);
    if (!Number.isNaN(ms)) {
      estimatedDelivery = Math.floor(ms / 1000);
    }
  }

  try {
    await updateOrderShipmentDetails(
      orderId,
      {
        status,
        carrier: carrier || null,
        trackingNumber: trackingNumber || null,
        trackingUrl: trackingUrl || null,
        estimatedDelivery,
      },
      admin.userId
    );
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/tracking");
    revalidatePath(`/admin/tracking/${orderId}`);
    revalidatePath("/account");
    revalidatePath(`/account/orders/${orderId}`);
    revalidatePath("/track");
    return {
      success: true,
      message: "Shipment tracking details updated",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Failed to update shipment tracking",
    };
  }
}

export async function addTrackingEventAction(input: unknown) {
  const admin = await requireAdmin();

  const parsed = addTrackingEventSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await addOrderTrackingEvent(
      parsed.data.orderId,
      {
        status: parsed.data.status,
        title: parsed.data.title,
        location: parsed.data.location || null,
        notes: parsed.data.notes || null,
      },
      admin.userId
    );
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/tracking");
    revalidatePath(`/admin/tracking/${parsed.data.orderId}`);
    revalidatePath("/account");
    revalidatePath(`/account/orders/${parsed.data.orderId}`);
    revalidatePath("/track");
    return {
      success: true,
      message: "Tracking checkpoint added",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Failed to add tracking event",
    };
  }
}

export async function deleteTrackingEventAction(eventId: string, orderId: string) {
  await requireAdmin();

  try {
    await deleteOrderTrackingEvent(eventId, orderId);
    revalidatePath("/admin/tracking");
    revalidatePath(`/admin/tracking/${orderId}`);
    revalidatePath(`/account/orders/${orderId}`);
    revalidatePath("/track");
    return {
      success: true,
      message: "Tracking checkpoint removed",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Failed to delete tracking checkpoint",
    };
  }
}

export async function createAdminAccountAction(input: unknown) {
  await requireAdmin();

  const parsed = createAdminAccountSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const existing = await findUserByEmail(parsed.data.email);
  if (existing) {
    return {
      success: false,
      message: "An account with this email address already exists",
    };
  }

  try {
    const passwordHash = await hashPassword(parsed.data.password);
    await createUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: "admin",
    });
    revalidatePath("/admin/team");
    return {
      success: true,
      message: "Admin account created",
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || "Failed to create admin account",
    };
  }
}
