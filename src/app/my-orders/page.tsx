import type { Metadata } from "next";
import { RecentOrdersList } from "./RecentOrdersList";

export const metadata: Metadata = { title: "My recent orders", robots: { index: false, follow: true } };

export default function MyOrdersPage() {
  return (
    <section className="container-page max-w-2xl py-10 sm:py-14">
      <h1 className="display text-[clamp(2.4rem,8vw,4rem)] text-ember">My recent orders</h1>
      <p className="mt-2 text-lg text-cocoa-700">Orders you placed on this phone or computer in the last two weeks. No account needed.</p>
      <RecentOrdersList />
    </section>
  );
}
