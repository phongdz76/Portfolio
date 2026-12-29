"use client";

import { useEffect, useMemo, useState } from "react";
import NavHeader from "../components/portfolio/NavHeader";
import SectionHeading from "../components/portfolio/SectionHeading";
import RotatingTextRing from "../components/portfolio/RotatingTextRing";
import WorkExperience from "../components/portfolio/WorkExperience";
import InteractiveFluidBackground from "../components/portfolio/InteractiveFluidBackground";
import {
  AboutTextCard,
  ContactInfoCard,
  ProjectCard,
  ServiceCard,
  SkillCategoryCard,
} from "../components/portfolio/Cards";
import {
  ABOUT_CARDS,
  CONTACT_CARDS,
  CV_PATH,
  portfolioContent,
  PROJECTS,
  RING_TEXT,
  ROLES,
  SECTION_IDS,
  SERVICES,
  SKILL_GROUPS,
  SOCIALS,
} from "../lib/portfolio-content";

export default function Page() {
  const [theme, setTheme] = useState("light");
  const [language, setLanguage] = useState("en");
  const [activeSection, setActiveSection] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [formData, setFormData] = useState({
    user_name: "",
    user_email: "",
    subject: "",
    message: "",
  });
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState({ type: "idle", message: "" });
  const [aboutImageIndex, setAboutImageIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });

  const t = useMemo(() => portfolioContent[language], [language]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      setScrollProgress(ratio);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setAboutImageIndex((prev) => (prev === 0 ? 1 : 0));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const savedLanguage = localStorage.getItem("language");

    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      setTheme("dark");
    }

    if (savedLanguage === "en" || savedLanguage === "vi") {
      setLanguage(savedLanguage);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language === "vi" ? "vi" : "en";
    localStorage.setItem("language", language);
  }, [language]);

  useEffect(() => {
    const targets = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      Boolean,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-45% 0px -45% 0px",
        threshold: 0,
      },
    );

    targets.forEach((section) => observer.observe(section));

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let mounted = true;
    let scrollReveal;
    let headerAnimation;

    (async () => {
      try {
        const [AOSModule, ScrollRevealModule, gsapModule] = await Promise.all([
          import("aos"),
          import("scrollreveal"),
          import("gsap"),
        ]);

        if (!mounted) {
          return;
        }

        const AOS = AOSModule.default;
        AOS.init({
          duration: 700,
          easing: "ease-out-cubic",
          once: true,
          offset: 45,
        });

        const ScrollReveal = ScrollRevealModule.default;
        scrollReveal = ScrollReveal({
          origin: "bottom",
          distance: "16px",
          duration: 500,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          viewFactor: 0.12,
          reset: false,
          cleanup: true,
          afterReveal: (element) => {
            // Let the card's CSS take over once the entrance animation ends.
            element.style.removeProperty("opacity");
            element.style.removeProperty("transform");
            element.style.removeProperty("transition");
          },
        });

        scrollReveal.reveal("[data-sr='up']");
        document.querySelectorAll("[data-sr='group']").forEach((group) => {
          scrollReveal.reveal(Array.from(group.children), { interval: 75 });
        });

        const gsap = gsapModule.gsap || gsapModule.default || gsapModule;
        headerAnimation = gsap.fromTo(
          "header",
          { y: -36, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: "power2.out" },
        );
      } catch (error) {
        console.error("Animation init failed", error);
      }
    })();

    return () => {
      mounted = false;
      scrollReveal?.destroy();
      headerAnimation?.revert();
    };
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.user_name || !formData.user_email || !formData.message) {
      setStatus({ type: "error", message: t.formValidation });
      return;
    }

    setStatus({ type: "loading", message: t.sending });
    setIsSending(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_name: formData.user_name,
          user_email: formData.user_email,
          subject: formData.subject || "Portfolio Contact",
          message: formData.message,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.message || "Contact request failed");
      }

      setStatus({ type: "success", message: t.sent });
      setFormData({ user_name: "", user_email: "", subject: "", message: "" });
    } catch (error) {
      console.error("Email send failed", error);
      const message =
        error instanceof Error && error.message ? error.message : t.sendError;
      setStatus({ type: "error", message });
    } finally {
      setIsSending(false);
    }
  };

  const fieldClass =
    "type-body peer w-full rounded-2xl border-2 border-[var(--main-color)]/25 bg-white/95 px-4 py-4 pr-11 text-[var(--font-color)] outline-none transition-all duration-300 placeholder-transparent focus:-translate-y-0.5 focus:border-[var(--main-color)] focus:shadow-[0_0_0_3px_var(--accent-focus)] dark:bg-[#2d2d2df0]";
  const labelClass =
    "type-body pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 bg-transparent px-1 text-[var(--font-color)]/70 transition-all duration-300 peer-focus:-top-2 peer-focus:left-3 peer-focus:translate-y-0 peer-focus:bg-[var(--bg-color)] peer-focus:text-xs peer-focus:font-semibold peer-focus:text-[var(--main-color)] peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-3 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:bg-[var(--bg-color)] peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:text-[var(--main-color)]";

  return (
    <div className="relative isolate min-h-screen overflow-x-hidden bg-transparent text-[var(--font-color)] transition-colors duration-500">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] h-[2.5px] w-full origin-left bg-[var(--main-color)] transition-transform duration-75"
        style={{ transform: `scaleX(${scrollProgress})` }}
      />
      <InteractiveFluidBackground theme={theme} />
      <NavHeader
        navItems={t.nav}
        activeSection={activeSection}
        ctaText={t.cta}
        language={language}
        onToggleLanguage={() =>
          setLanguage((prev) => (prev === "en" ? "vi" : "en"))
        }
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === "dark" ? "light" : "dark"))
        }
        mobileMenuOpen={mobileMenuOpen}
        onToggleMenu={() => setMobileMenuOpen((prev) => !prev)}
        onCloseMenu={() => setMobileMenuOpen(false)}
        labels={t}
      />

      <main className="pt-[var(--header-height)]">
        <section
          id="home"
          data-sr="group"
          className="mx-auto grid min-h-[min(calc(100dvh_-_var(--header-height)),760px)] w-full max-w-[1200px] scroll-mt-[var(--header-height)] content-center items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-16"
        >
          <div className="text-center lg:text-left">
            <p className="type-meta font-semibold uppercase tracking-[0.14em] text-[var(--font-color)]">
              {t.welcome}
            </p>
            <h1 className="type-display mt-3 text-[var(--heading-color)]">
              {t.intro}
            </h1>

            <div className="mt-5 space-y-1.5">
              {ROLES[language].map((role, index) => (
                <p
                  key={role}
                  className="type-card role-line accent-text"
                  style={{ animationDelay: `${index * 120}ms` }}
                >
                  {role}
                </p>
              ))}
            </div>

            <p className="type-body mx-auto mt-6 max-w-xl text-[var(--font-color)]/90 lg:mx-0">
              {t.heroParagraph}
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 xs:flex-row xs:justify-center lg:justify-start">
              <a
                href="#contact"
                className="type-label accent-fill inline-flex min-w-[150px] items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-semibold shadow-lg transition hover:-translate-y-0.5"
              >
                {t.hireNow}
                <i
                  className="bx bx-right-arrow-alt text-lg"
                  aria-hidden="true"
                />
              </a>
              <a
                href={CV_PATH}
                target="_blank"
                rel="noreferrer"
                className="type-label inline-flex min-w-[150px] items-center justify-center gap-2 rounded-lg border border-black/15 bg-white/80 px-4 py-2.5 font-semibold text-zinc-900 shadow-[0_3px_12px_rgba(0,0,0,0.1)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.16)] dark:border-white/20 dark:bg-[#2d2d2de6] dark:text-zinc-100"
              >
                {t.downloadCv}
                <i className="bx bx-download text-base" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              {SOCIALS.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.name}
                  title={social.name}
                  className="group relative isolate inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl text-[var(--main-color)] transition hover:-translate-y-1 hover:text-[var(--on-accent)] dark:bg-[#2d2d2d]"
                >
                  <span
                    className="accent-fill absolute inset-0 -z-10 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <i className={social.icon} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="flex justify-center lg:justify-end">
            <div
              onPointerMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width - 0.5;
                const ny = (e.clientY - rect.top) / rect.height - 0.5;
                setHeroTilt({ x: nx * 12, y: -ny * 12 });
              }}
              onPointerLeave={() => setHeroTilt({ x: 0, y: 0 })}
              className="relative flex h-[290px] w-[290px] items-center justify-center transition-transform duration-300 ease-out sm:h-[360px] sm:w-[360px] lg:h-[500px] lg:w-[500px]"
              style={{
                transform: `perspective(900px) rotateY(${heroTilt.x}deg) rotateX(${heroTilt.y}deg)`,
              }}
            >
              <img
                src="/images/anh1.jpg"
                alt="Phong portrait"
                className="relative z-10 h-[240px] w-[240px] rounded-full object-cover sm:h-[290px] sm:w-[290px] lg:h-[390px] lg:w-[390px]"
              />

              <div className="absolute inset-0 hidden items-center justify-center sm:flex lg:flex">
                <div className="scale-[0.7] sm:scale-[0.8] md:scale-[0.92] lg:scale-100">
                  <RotatingTextRing text={RING_TEXT} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="about"
          className="scroll-mt-[var(--header-height)] py-16 sm:py-20"
        >
          <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
            <div>
              <SectionHeading
                subtitle={t.aboutEyebrow}
                title={t.aboutTitle}
                align="left"
              />

              <div data-sr="group" className="mt-8 space-y-3">
                {ABOUT_CARDS.map((card) => (
                  <AboutTextCard
                    key={card.icon}
                    icon={card.icon}
                    text={card.text[language]}
                  />
                ))}
              </div>

              <a
                href={CV_PATH}
                target="_blank"
                rel="noreferrer"
                className="type-label mt-7 inline-flex min-w-[150px] items-center justify-center gap-2 rounded-lg border border-black/15 bg-white/80 px-4 py-2.5 font-semibold text-zinc-900 shadow-[0_3px_12px_rgba(0,0,0,0.1)] transition hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.16)] dark:border-white/20 dark:bg-[#2d2d2de6] dark:text-zinc-100"
              >
                {t.downloadCv}
                <i className="bx bx-download text-base" aria-hidden="true" />
              </a>
            </div>

            <div
              data-sr="up"
              className="flex items-center justify-center lg:justify-end"
            >
              <div className="relative h-[340px] w-[260px] sm:h-[420px] sm:w-[320px]">
                <img
                  src="/images/IMG_2614.JPG"
                  alt="Phong - Software Engineering Student"
                  className={`absolute inset-0 h-full w-full rounded-3xl object-cover shadow-[0_20px_35px_rgba(0,0,0,0.2)] transition-opacity duration-1000 ${
                    aboutImageIndex === 0 ? "opacity-100" : "opacity-0"
                  }`}
                />
                <img
                  src="/images/z5944286235729_301d791e77cc768cc3db60e586b99da8.jpg"
                  alt="Phong - Software Engineering Student"
                  className={`absolute inset-0 h-full w-full rounded-3xl object-cover shadow-[0_20px_35px_rgba(0,0,0,0.2)] transition-opacity duration-1000 ${
                    aboutImageIndex === 1 ? "opacity-100" : "opacity-0"
                  }`}
                />
                <span className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full border-[3px] border-[var(--main-color)]/40" />
                <span className="pointer-events-none absolute -bottom-6 -left-6 h-16 w-16 rounded-full bg-[radial-gradient(circle,var(--main-color)_2px,transparent_2px)] [background-size:12px_12px] opacity-40" />
              </div>
            </div>
          </div>
        </section>

        <WorkExperience language={language} subtitle={t.experienceEyebrow} />

        <section id="services" className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <SectionHeading
              subtitle={t.serviceEyebrow}
              title={t.serviceTitle}
              className="mb-10"
            />
            <div
              data-sr="group"
              className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
            >
              {SERVICES.map((service) => (
                <ServiceCard
                  key={service.title.en}
                  icon={service.icon}
                  gradientClass={service.gradient}
                  title={service.title[language]}
                  description={service.description[language]}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="project" className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <SectionHeading
              subtitle={t.projectEyebrow}
              title={t.projectTitle}
              className="mb-10"
            />
            <div
              data-sr="group"
              className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
            >
              {PROJECTS.map((project) => (
                <ProjectCard
                  key={project.title}
                  title={project.title}
                  image={project.image}
                  imageFit={project.imageFit}
                  actions={project.actions}
                />
              ))}
            </div>
          </div>
        </section>

        <section id="skill" className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <SectionHeading
              subtitle={t.skillEyebrow}
              title={t.skillTitle}
              className="mb-10"
            />
            <div
              className="rounded-3xl border border-black/10 p-5 shadow-[0_14px_30px_rgba(0,0,0,0.14)] backdrop-blur-sm sm:p-7 dark:border-white/[0.08]"
              style={{ background: "var(--surface-gradient)" }}
            >
              <div data-sr="group" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {SKILL_GROUPS.map((group) => (
                  <SkillCategoryCard
                    key={group.title.en}
                    icon={group.icon}
                    title={group.title[language]}
                    items={group.items}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          id="contact"
          className="relative isolate overflow-hidden scroll-mt-24 border-t border-black/10 py-16 backdrop-blur-[2px] sm:scroll-mt-28 sm:py-20 dark:border-white/[0.08]"
          style={{ background: "var(--surface-gradient)" }}
        >
          <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
            <SectionHeading
              subtitle={t.contactEyebrow}
              title={t.contactTitle}
              className="mx-auto mb-10 max-w-3xl"
            />
            <p data-sr="up" className="type-body mx-auto -mt-4 max-w-3xl text-center text-[var(--font-color)]/90">
              {t.contactSubtitle}
            </p>

            <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.45fr] lg:gap-12">
              <div data-sr="group" className="space-y-5">
                {CONTACT_CARDS.map((card) => (
                  <ContactInfoCard
                    key={card.icon}
                    icon={card.icon}
                    title={card.title[language]}
                    value={
                      typeof card.value === "string"
                        ? card.value
                        : card.value[language]
                    }
                  />
                ))}
              </div>

              <div
                data-sr="up"
                className="relative overflow-hidden rounded-[26px] border border-black/10 bg-white/80 p-5 backdrop-blur-md sm:p-8 dark:border-white/10 dark:bg-[#14171f]/80"
              >
                <form onSubmit={handleSubmit} className="relative space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="relative">
                      <input
                        type="text"
                        name="user_name"
                        autoComplete="name"
                        required
                        placeholder=" "
                        value={formData.user_name}
                        onChange={(event) =>
                          setFormData((prev) => ({
                            ...prev,
                            user_name: event.target.value,
                          }))
                        }
                        className={fieldClass}
                      />
                      <label htmlFor="user_name" className={labelClass}>
                        {t.namePlaceholder}
                      </label>
                      <i className="bx bx-user pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg text-[var(--main-color)]/70" />
                    </div>

                    <div className="relative">
                      <input
                        type="email"
                        name="user_email"
                        autoComplete="email"
                        required
                        placeholder=" "
                        value={formData.user_email}
                        onChange={(event) =>
                          setFormData((prev) => ({
                            ...prev,
                            user_email: event.target.value,
                          }))
                        }
                        className={fieldClass}
                      />
                      <label htmlFor="user_email" className={labelClass}>
                        {t.emailPlaceholder}
                      </label>
                      <i className="bx bx-envelope pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg text-[var(--main-color)]/70" />
                    </div>
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      name="subject"
                      placeholder=" "
                      value={formData.subject}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          subject: event.target.value,
                        }))
                      }
                      className={fieldClass}
                    />
                    <label htmlFor="subject" className={labelClass}>
                      {t.subjectPlaceholder}
                    </label>
                    <i className="bx bx-bookmark pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-lg text-[var(--main-color)]/70" />
                  </div>

                  <div className="relative">
                    <textarea
                      name="message"
                      rows={5}
                      required
                      placeholder=" "
                      value={formData.message}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          message: event.target.value,
                        }))
                      }
                      className={`${fieldClass} min-h-[130px] resize-y pr-12 pt-5`}
                    />
                    <label
                      htmlFor="message"
                      className="type-body pointer-events-none absolute left-4 top-5 bg-transparent px-1 text-[var(--font-color)]/70 transition-all duration-300 peer-focus:-top-2 peer-focus:left-3 peer-focus:translate-y-0 peer-focus:bg-[var(--bg-color)] peer-focus:text-xs peer-focus:font-semibold peer-focus:text-[var(--main-color)] peer-[:not(:placeholder-shown)]:-top-2 peer-[:not(:placeholder-shown)]:left-3 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:bg-[var(--bg-color)] peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:text-[var(--main-color)]"
                    >
                      {t.messagePlaceholder}
                    </label>
                    <i className="bx bx-message-dots pointer-events-none absolute right-4 top-5 text-lg text-[var(--main-color)]/70" />
                  </div>

                  <div className="flex justify-center pt-2">
                    <button
                      type="submit"
                      disabled={isSending}
                      className="type-label accent-fill inline-flex min-w-[200px] items-center justify-center gap-2 rounded-full border-2 border-transparent px-6 py-3 font-semibold shadow-[0_12px_24px_rgba(0,0,0,0.2)] transition hover:-translate-y-1 disabled:cursor-not-allowed disabled:opacity-70"
                      style={{
                        backgroundOrigin: "border-box",
                        backgroundRepeat: "no-repeat",
                      }}
                    >
                      {isSending ? t.sending : t.send}
                      <i
                        className={`bx ${isSending ? "bx-loader-alt animate-spin" : "bx-send"} text-lg`}
                      />
                    </button>
                  </div>
                </form>

                {status.type !== "idle" && (
                  <div
                    className={`type-label mt-5 flex items-start gap-3 rounded-2xl px-4 py-3 text-white ${
                      status.type === "success"
                        ? "bg-emerald-600/90"
                        : status.type === "error"
                          ? "bg-rose-600/90"
                          : "bg-sky-600/90"
                    }`}
                  >
                    <i
                      className={`bx ${
                        status.type === "success"
                          ? "bx-check-circle"
                          : status.type === "error"
                            ? "bx-error-circle"
                            : "bx-loader-alt animate-spin"
                      } mt-0.5 text-xl`}
                    />
                    <p className="flex-1 leading-6">{status.message}</p>
                    <button
                      type="button"
                      onClick={() => setStatus({ type: "idle", message: "" })}
                      className="rounded-full p-1 transition hover:bg-white/20"
                      aria-label="Close status"
                    >
                      <i className="bx bx-x text-lg" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="type-label border-t border-black/10 py-6 text-center text-[var(--font-color)]/90 dark:border-white/10">
        Copyright &#169; 2026 by{" "}
        <span className="font-semibold">phongdz76</span>
      </footer>
    </div>
  );
}
