export default function SectionHeading({
  subtitle,
  title,
  id,
  align = "center",
  className = "",
}) {
  const isCenter = align === "center";

  return (
    <div data-sr="up" className={`${isCenter ? "text-center" : "text-left"} ${className}`}>
      <span className="type-meta block font-semibold uppercase tracking-[0.14em] text-[var(--main-color)]">
        {subtitle}
      </span>
      <h2 id={id} className="type-section mt-2 text-[var(--heading-color)]">
        {title}
      </h2>
      <div
        className={`accent-fill mt-4 h-[3px] w-16 rounded-full ${isCenter ? "mx-auto" : ""}`}
      />
    </div>
  );
}
