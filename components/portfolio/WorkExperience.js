import { WORK_EXPERIENCE } from "../../lib/portfolio-content";
import SectionHeading from "./SectionHeading";

function formatMonth(date) {
  const [year, month] = date.split("-");
  return `${month}/${year}`;
}

function showPress(event) {
  if (event.pointerType !== "mouse") {
    event.currentTarget.dataset.pressed = "true";
  }
}

function clearPress(event) {
  delete event.currentTarget.dataset.pressed;
}

export default function WorkExperience({ language, subtitle }) {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="scroll-mt-[var(--header-height)] px-4 py-12 sm:px-6 sm:py-14"
    >
      <div className="mx-auto max-w-[890px]">
        <SectionHeading
          id="experience-title"
          subtitle={subtitle}
          title="Work Experience"
          className="mb-8"
        />

        <ol role="list" data-sr="group" className="work-timeline">
          {WORK_EXPERIENCE.map(({ company, role, start, end, details }) => (
            <li key={company}>
              <article
                onPointerDown={showPress}
                onPointerUp={clearPress}
                onPointerCancel={clearPress}
                className="work-card rounded-[20px] border border-black/10 bg-white/90 px-4 py-5 shadow-[0_8px_22px_rgba(0,0,0,0.15)] transition-[border-color,box-shadow,transform] duration-200 sm:px-6 dark:bg-[#202020]"
              >
                <div className="flex flex-col items-start gap-3 border-b border-black/10 pb-3 sm:flex-row sm:justify-between dark:border-[#343434]">
                  <div>
                    <h3 className="type-card text-zinc-900 dark:text-zinc-100">
                      {company}
                    </h3>
                    <p className="type-label mt-1 font-medium text-zinc-600 dark:text-zinc-400">
                      {role}
                    </p>
                  </div>

                  <p className="type-label shrink-0 whitespace-nowrap rounded-md border border-black/10 bg-[#faf7f2] px-2.5 py-1.5 font-medium tabular-nums text-zinc-700 dark:border-white/10 dark:bg-[#282828] dark:text-zinc-300">
                    <time dateTime={start}>{formatMonth(start)}</time>
                    {" – "}
                    <time dateTime={end}>{formatMonth(end)}</time>
                  </p>
                </div>

                <ul role="list" className="type-body mt-3 space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  {details[language].map((detail) => (
                    <li key={detail} className="relative pl-4 before:absolute before:left-0 before:top-[0.8em] before:h-px before:w-1.5 before:bg-[var(--main-color)]">
                      {detail}
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
