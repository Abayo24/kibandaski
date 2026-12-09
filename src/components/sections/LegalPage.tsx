/** Shared layout for the Privacy and Terms pages. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <article className="container-page max-w-3xl py-10 sm:py-14">
      <h1 className="display text-[clamp(2.4rem,8vw,4.5rem)] text-ember">{title}</h1>
      <p className="mt-2 text-sm font-semibold text-cocoa-500">Last updated {updated}</p>
      <div className="mt-8 space-y-6 text-lg leading-relaxed text-cocoa-700 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-cocoa [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-cocoa [&_ul]:space-y-2">
        {children}
      </div>
    </article>
  );
}
