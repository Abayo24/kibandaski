import Image from "next/image";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { FlameIcon, HeartIcon, PinIcon } from "@/components/ui/Icons";
import { Leaf, Sparkle, Squiggle, Steam } from "@/components/art/Art";

const VALUES = [
  { icon: PinIcon, title: "Close to you", text: "We show you the kibandaskis nearest to you first, with real distances and delivery fees." },
  { icon: FlameIcon, title: "Real local cooks", text: "Every kibandaski runs its own kitchen, menu and prices. We just help you find them." },
  { icon: HeartIcon, title: "Fair for everyone", text: "Customers order straight on WhatsApp and pay the kibandaski directly." },
];

export function AboutSection() {
  return (
    <section aria-labelledby="about-heading" className="container-page py-16 sm:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative mx-auto w-full max-w-lg pb-16 pr-10 sm:pb-20 sm:pr-16">
          <Steam className="absolute -top-14 left-[30%] z-10 h-16 w-28" />
          <Leaf className="bob absolute -right-2 top-[18%] z-10 w-14 -rotate-12 sm:w-16" />
          <Squiggle className="absolute -bottom-2 left-2 w-28 text-maize" />
          <Sparkle className="twinkle delay-1 absolute bottom-[40%] -left-4 size-7 text-ember" />
          <div className="reveal-img relative aspect-[4/5] overflow-hidden rounded-5xl">
            <Image
              src="/images/kitchen-community.webp"
              alt="People gathered around a table while food cooks on a small stove"
              fill
              sizes="(min-width: 1024px) 34vw, 90vw"
              className="object-cover"
              quality={70}
              priority
            />
          </div>
          <div className="absolute bottom-0 right-0 w-[52%] overflow-hidden rounded-4xl ring-8 ring-cream">
            <div className="relative aspect-square">
              <Image src="/images/chapati-making.webp" alt="A cook rolling chapati dough by hand" fill sizes="(min-width: 1024px) 18vw, 48vw" className="object-cover" quality={70} />
            </div>
          </div>
          <div aria-hidden className="sway absolute -left-2 top-8 grid size-28 place-items-center rounded-full bg-maize text-center text-cocoa shadow-lg [animation-duration:7s] sm:size-32">
            <p className="display text-lg leading-none sm:text-xl">
              Made
              <br />
              <span className="text-ember-700">na</span>
              <br />
              upendo
            </p>
          </div>
        </div>

        <div>
          <Eyebrow className="text-sukuma">About Kibandaski</Eyebrow>
          <h1 id="about-heading" className="display mt-3 text-[clamp(2.6rem,7.5vw,5rem)] text-ember">
            Every kibanda.
            <br />
            <span className="text-cocoa">One place.</span>
          </h1>
          <div className="mt-6 max-w-xl space-y-4 text-lg leading-relaxed text-cocoa-700">
            <p>
              Kenya runs on kibandaskis: the stalls and small kitchens that serve hot chapati, pilau, ugali and nyama choma
              at fair prices. Most of them are found by word of mouth.
            </p>
            <p>
              Kibandaski puts them on the map. Customers anywhere in the country can find the ones close to them, see the
              menu and the price, and order on WhatsApp. Kibandaski owners get a simple page, their own link to share, and
              an easy way to manage orders from their phone.
            </p>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="group rounded-3xl bg-sand p-4 transition-transform duration-300 hover:-translate-y-1">
                <span className="grid size-11 place-items-center rounded-full bg-sukuma text-cream transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110">
                  <Icon className="size-5.5" />
                </span>
                <h2 className="mt-3 font-extrabold leading-tight">{title}</h2>
                <p className="mt-1 text-sm text-cocoa-700">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
