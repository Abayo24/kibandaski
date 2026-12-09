"use client";

/**
 * The customer's recent orders, kept only in their own browser so they can
 * find a tracking page again. Nothing is sent anywhere.
 */
export interface RecentOrder {
  token: string;
  code: string;
  vendorName: string;
  total: number;
  at: string;
}

const KEY = "kibandaski:recent-orders:v1";

export function readRecentOrders(): RecentOrder[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as unknown;
    return Array.isArray(raw) ? (raw as RecentOrder[]).filter((o) => typeof o.token === "string").slice(0, 10) : [];
  } catch {
    return [];
  }
}

export function saveRecentOrder(o: RecentOrder) {
  try {
    const list = [o, ...readRecentOrders().filter((x) => x.token !== o.token)].slice(0, 10);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable */
  }
}
