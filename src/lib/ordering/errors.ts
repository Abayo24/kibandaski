import type { OrderErrorCode } from "@/lib/data/marketplace";

/** Customer-facing messages for order failures (shared by API + UI). */
export const ORDER_ERROR_MESSAGES: Record<OrderErrorCode, string> = {
  vendor_not_found: "This kibandaski is no longer taking orders.",
  vendor_closed: "This kibandaski is closed right now. Check their opening hours.",
  invalid_fulfilment: "Choose delivery or pick-up.",
  no_delivery: "This kibandaski doesn't deliver. Choose pick-up instead.",
  no_pickup: "This kibandaski only does delivery.",
  invalid_name: "Please enter your name.",
  invalid_phone: "Enter a valid Kenyan number, e.g. 0712 345 678.",
  invalid_notes: "Order notes are too long.",
  invalid_items: "Your order is empty.",
  invalid_quantity: "Quantities must be between 1 and 20.",
  item_unavailable: "Something in your order is no longer available. Please refresh the menu.",
  below_minimum: "Your order is below this kibandaski's minimum for delivery.",
  invalid_location: "Tell us where to deliver.",
  out_of_range: "You're outside this kibandaski's delivery area. Try pick-up or a closer kibandaski.",
  too_many_orders: "Too many orders from this number. Please wait a few minutes.",
  unknown: "We couldn't place your order. Please try again.",
};
