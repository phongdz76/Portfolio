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

function handleSpotlight(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
}

export default function WorkExperience({ language, subtitle }) {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="scroll-mt-[var(--header-height)] py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          id="experience-title"
          subtitle={subtitle}
          title={language === "vi" ? "Kinh nghiệm làm việc" : "Work Experience"}
          align="left"
          className="mb-10"
        />

        <ol role="list" data-sr="group" className="work-timeline max-w-[960px]">
          {WORK_EXPERIENCE.map(({ company, role, start, end, details }) => (
            <li key={company} className="group">
              <article
                onPointerDown={showPress}
                onPointerUp={clearPress}
                onPointerCancel={clearPress}
                onPointerMove={handleSpotlight}
                className="work-card spotlight-card relative overflow-hidden rounded-2xl border border-black/10 bg-white/75 px-5 py-5 shadow-[0_8px_24px_rgba(0,0,0,0.06)] backdrop-blur-md transition-[border-color,box-shadow,transform] duration-200 sm:px-7 sm:py-6 dark:border-white/[0.08] dark:bg-[#14171f]/75 dark:shadow-[0_10px_28px_rgba(0,0,0,0.3)]"
              >
                <div className="relative">
                  <h3 className="text-lg font-bold tracking-tight text-[var(--main-color)] sm:text-xl">
                    {role}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-zinc-600 sm:text-sm dark:text-zinc-400">
                    <span>{company}</span>
                    <span className="mx-2 opacity-60">·</span>
                    <span className="tabular-nums">
                      <time dateTime={start}>{formatMonth(start)}</time>
                      {" – "}
                      {end ? (
                        <time dateTime={end}>{formatMonth(end)}</time>
                      ) : (
                        <span>{language === "vi" ? "Hiện tại" : "Present"}</span>
                      )}
                    </span>
                  </p>
                </div>

                <ul
                  role="list"
                  className="relative mt-4 space-y-2 text-sm leading-7 text-zinc-700 sm:text-[15px] dark:text-zinc-300"
                >
                  {details[language].map((detail) => (
                    <li
                      key={detail}
                      className="relative pl-4 before:absolute before:left-0 before:top-[0.72em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[var(--main-color)]/75"
                    >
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
