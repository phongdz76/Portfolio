function handleSpotlight(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

export function AboutTextCard({ icon, text }) {
  return (
    <article
      onPointerMove={handleSpotlight}
      className="spotlight-card group relative flex items-start gap-4 overflow-hidden rounded-[20px] border border-black/10 bg-white/75 p-4 shadow-[0_10px_28px_rgba(0,0,0,0.06)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[var(--main-color)]/45 hover:shadow-[0_18px_34px_rgba(0,0,0,0.1)] sm:p-5 dark:border-white/10 dark:bg-[#14171f]/75 dark:shadow-[0_10px_28px_rgba(0,0,0,0.28)]"
    >
      <div className="accent-fill relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl shadow-sm transition-transform duration-300 group-hover:rotate-[-6deg] group-hover:scale-105">
        <i className={icon} aria-hidden="true" />
      </div>
      <p className="type-body relative min-w-0 text-[var(--font-color)]">
        {text}
      </p>
    </article>
  );
}

export function ServiceCard({ icon, gradientClass, title, description }) {
  return (
    <article
      onPointerMove={handleSpotlight}
      className="spotlight-card group relative flex h-full flex-col overflow-hidden rounded-[20px] border border-black/10 bg-white/75 p-6 shadow-[0_10px_28px_rgba(0,0,0,0.06)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--main-color)]/45 hover:shadow-[0_20px_36px_rgba(0,0,0,0.11)] dark:border-white/10 dark:bg-[#14171f]/75 dark:shadow-[0_10px_28px_rgba(0,0,0,0.28)]"
    >
      <div
        className={`relative mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br text-3xl text-white shadow-lg transition-all duration-300 group-hover:rotate-[-6deg] group-hover:scale-110 ${gradientClass}`}
      >
        <i className={icon} aria-hidden="true" />
      </div>
      <h3 className="type-card relative pb-3 text-[#2c3e50] dark:text-zinc-100">
        {title}
        <span className="accent-fill absolute bottom-0 left-0 h-[3px] w-10 rounded-full transition-all duration-300 group-hover:w-16" />
      </h3>
      <p className="type-body relative mt-4 flex-1 text-[#5f5f5f] dark:text-zinc-300">
        {description}
      </p>
    </article>
  );
}

export function ProjectCard({
  title,
  image,
  imageFit = "cover",
  actions = [],
  link,
  label,
}) {
  const normalizedActions =
    Array.isArray(actions) && actions.length > 0
      ? actions
      : link && label
        ? [{ label, link }]
        : [];

  const validActions = normalizedActions.filter(
    (action) => action?.label && action?.link,
  );

  return (
    <article
      onPointerMove={handleSpotlight}
      className="spotlight-card group relative overflow-hidden rounded-3xl border border-black/10 bg-white/80 p-4 shadow-[0_6px_20px_rgba(0,0,0,0.07)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-[var(--main-color)]/45 hover:shadow-[0_18px_32px_rgba(0,0,0,0.14)] dark:border-white/10 dark:bg-[#14171f]/80"
    >
      <div className="relative flex h-52 items-center overflow-hidden rounded-2xl bg-zinc-100/90 dark:bg-[#0d0f14]">
        <img
          src={image}
          alt={title}
          loading="lazy"
          decoding="async"
          className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04] ${
            imageFit === "contain" ? "object-contain" : "object-cover"
          }`}
        />
      </div>
      <h3 className="type-card relative mt-4 text-center text-[#333] transition-colors duration-200 group-hover:text-[var(--main-color)] dark:text-zinc-100">
        {title}
      </h3>
      {validActions.length > 0 && (
        <div className="relative mt-4 flex flex-wrap justify-center gap-3">
          {validActions.map((action) => (
            <a
              key={`${title}-${action.label}-${action.link}`}
              href={action.link}
              target="_blank"
              rel="noreferrer"
              className="type-label inline-flex items-center justify-center rounded-full border-2 border-[#333] px-5 py-2 font-semibold text-[#333] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#333] hover:text-white active:scale-[0.97] dark:border-[var(--main-color)] dark:text-zinc-100 dark:hover:bg-[var(--main-color)] dark:hover:text-[var(--on-accent)]"
            >
              {action.label}
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

export function SkillCategoryCard({ icon, title, items }) {
  return (
    <article
      onPointerMove={handleSpotlight}
      className="spotlight-card group relative overflow-hidden rounded-3xl border border-black/10 bg-white/80 p-5 shadow-[0_4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[var(--main-color)] hover:shadow-[0_14px_26px_rgba(0,0,0,0.12)] dark:border-white/10 dark:bg-[#14171f]/80 dark:hover:border-[var(--main-color)]"
    >
      <div className="relative mb-4 flex items-start gap-3">
        <i
          className={`${icon} shrink-0 text-3xl text-[var(--main-color)] transition-transform duration-300 group-hover:scale-110`}
          aria-hidden="true"
        />
        <h3 className="type-card min-w-0 text-[#333] transition-colors duration-300 group-hover:text-[var(--main-color)] dark:text-zinc-100 dark:group-hover:text-[var(--main-color)]">
          {title}
        </h3>
      </div>
      <div className="relative space-y-2">
        {items.map((item) => (
          <span
            key={item}
            className="type-label block rounded-xl bg-[var(--main-color)]/6 px-4 py-2 font-medium text-[var(--font-color)] transition-all duration-200 hover:translate-x-1 hover:bg-[var(--main-color)]/15 hover:text-[var(--main-color)]"
          >
            {item}
          </span>
        ))}
      </div>
    </article>
  );
}

export function ContactInfoCard({ icon, title, value }) {
  return (
    <article
      onPointerMove={handleSpotlight}
      className="spotlight-card group relative flex items-start gap-4 overflow-hidden rounded-3xl border border-[var(--main-color)]/15 bg-white/80 p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-[var(--main-color)] hover:shadow-[0_14px_26px_rgba(0,0,0,0.1)] sm:items-center dark:border-white/10 dark:bg-[#14171f]/80"
    >
      <div className="accent-fill relative inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl transition-all duration-300 group-hover:rotate-6 group-hover:scale-110">
        <i className={icon} aria-hidden="true" />
      </div>
      <div className="relative min-w-0 flex-1">
        <h3 className="type-card text-[var(--font-color)] transition-colors duration-300 group-hover:text-[var(--main-color)]">
          {title}
        </h3>
        <p className="type-body mt-1 break-words font-medium text-[var(--main-color)] [overflow-wrap:anywhere]">
          {value}
        </p>
      </div>
    </article>
  );
}
