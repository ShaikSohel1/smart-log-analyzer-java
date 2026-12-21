export function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <section className="relative overflow-hidden border-b border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#f1f5f9_1px,transparent_1px),linear-gradient(to_bottom,#f1f5f9_1px,transparent_1px)] bg-[size:80px_80px] opacity-75 [mask-image:radial-gradient(ellipse_90%_90%_at_50%_10%,#000_55%,transparent_100%)] dark:bg-[linear-gradient(to_right,#171717_1px,transparent_1px),linear-gradient(to_bottom,#171717_1px,transparent_1px)] dark:opacity-90"
      />
      <div className="relative mx-auto flex max-w-[1320px] flex-col justify-between gap-6 px-4 py-14 sm:px-6 sm:py-16 md:flex-row md:items-end lg:px-8">
        <div className="max-w-2xl">
          {eyebrow && (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
              <span>{eyebrow}</span>
            </div>
          )}
          <h1 className="mt-2 font-['Space_Grotesk','Inter',sans-serif] text-3xl font-medium leading-[1.06] tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl dark:text-white">
            {title}
          </h1>
          {description && (
            <p className="mt-3.5 max-w-xl text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </section>
  );
}
