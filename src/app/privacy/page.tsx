import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/sections/LegalPage";
import { site, support } from "@/config/site";
import { whatsappLink } from "@/lib/ordering/whatsapp";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What Kibandaski collects, why, who sees it, how long we keep it, and how to delete it.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="9 December 2026">
      <p>
        {site.name} ({site.url.replace(/^https?:\/\//, "")}) helps people in Kenya find kibandaskis and order from them on
        WhatsApp. We collect as little as we can. This page explains what we collect and your rights under Kenya&apos;s
        Data Protection Act, 2019.
      </p>

      <h2>If you order food</h2>
      <ul>
        <li><strong>No account needed.</strong> We never ask you to sign up.</li>
        <li>
          <strong>Your location for searching</strong> is used only to sort kibandaskis by distance. It is not saved. If
          you prefer, choose a county instead.
        </li>
        <li>
          <strong>When you place an order</strong> we save your name, phone number, what you ordered, and for delivery
          your delivery location, map pin (if you share it) and notes. The kibandaski you ordered from can see these so
          they can cook and deliver. Your order also opens in WhatsApp, under WhatsApp&apos;s own privacy policy.
        </li>
        <li>
          <strong>In your browser only:</strong> your cart and a list of your recent orders are kept on your own phone or
          computer so you can find them again. We can&apos;t see them.
        </li>
      </ul>

      <h2>If you list a kibandaski</h2>
      <ul>
        <li>
          <strong>Account:</strong> your email address and password (stored securely by our login provider), or, if you
          sign in with Google or Facebook, your name and email address from them. We don&apos;t post anything to your
          Google or Facebook account.
        </li>
        <li>
          <strong>Your business details</strong> (name, WhatsApp number, location pin, hours, menu, prices and photos) are
          shown publicly on your page once approved. That&apos;s the point of listing.
        </li>
      </ul>

      <h2>Who else handles data</h2>
      <p>We don&apos;t sell your data or show ads. We use a few services to run the site:</p>
      <ul>
        <li><strong>Supabase</strong>: our database, logins and photo storage.</li>
        <li><strong>Vercel</strong>: hosts the website.</li>
        <li><strong>WhatsApp (Meta)</strong>: carries the order messages you choose to send.</li>
        <li><strong>Google / Facebook</strong>: only if a kibandaski owner chooses to sign in with them.</li>
      </ul>

      <h2>How long we keep it</h2>
      <p>
        Order details are kept for up to 90 days so kibandaskis can handle questions and problems, then deleted. Kibandaski
        accounts are kept until the owner deletes them.
      </p>

      <h2 id="delete">Your rights and deleting your data</h2>
      <p>You can ask to see, correct or delete the personal data we hold about you.</p>
      <ul>
        <li>
          <strong>Kibandaski owners:</strong> log in, go to <Link href="/vendor/settings" className="underline underline-offset-2">Settings</Link>,
          and use <strong>Delete my account</strong>. This removes your login, page, menu, photos and orders immediately.
          This also covers data from signing in with Google or Facebook.
        </li>
        <li>
          <strong>Customers:</strong> message us on{" "}
          <a href={whatsappLink(support.whatsapp, "Hello Kibandaski, please delete my order data.")} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
            WhatsApp ({support.phoneDisplay})
          </a>{" "}
          with your order code(s) and phone number, and we&apos;ll delete them within 7 days.
        </li>
      </ul>
      <p>
        If you&apos;re not happy with how we&apos;ve handled your data, you can complain to the Office of the Data Protection
        Commissioner (ODPC), Kenya.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy: WhatsApp or call {support.phoneDisplay}.
      </p>
    </LegalPage>
  );
}
