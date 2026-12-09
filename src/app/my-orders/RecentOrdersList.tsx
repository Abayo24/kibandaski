"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatKES } from "@/lib/format";
import { readRecentOrders, type RecentOrder } from "@/lib/recentOrders";
import { buttonClass } from "@/components/ui/button";

export function RecentOrdersList() {
  const [orders, setOrders] = useState<RecentOrder[] | null>(null);
  useEffect(() => {
    const cutoff = Date.now() - 14 * 86400_000;
    setOrders(readRecentOrders().filter((o) => new Date(o.at).getTime() > cutoff));
  }, []);

  if (orders === null) return null;
  if (orders.length === 0) {
    return (
      <div className="mt-8 rounded-4xl bg-sand p-8 text-center">
        <p className="text-lg font-bold">No recent orders here.</p>
        <Link href="/#near-me" className={buttonClass("primary", "md", "mt-4")}>
          Find food near me
        </Link>
      </div>
    );
  }
  return (
    <ul className="mt-8 space-y-3">
      {orders.map((o) => (
        <li key={o.token}>
          <Link href={`/o/${o.token}`} className="flex items-center justify-between gap-3 rounded-3xl bg-sand p-4 transition-colors hover:bg-sand-deep">
            <span>
              <span className="block font-extrabold">{o.vendorName}</span>
              <span className="block text-sm text-cocoa-500">
                #{o.code} · {new Date(o.at).toLocaleString("en-KE", { weekday: "short", hour: "numeric", minute: "2-digit" })}
              </span>
            </span>
            <span className="font-extrabold text-ember">{formatKES(o.total)} →</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
