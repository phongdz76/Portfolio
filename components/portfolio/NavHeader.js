export default function NavHeader({
  navItems,
  activeSection,
  ctaText,
  language,
  onToggleLanguage,
  theme,
  onToggleTheme,
  mobileMenuOpen,
  onToggleMenu,
  onCloseMenu,
  labels,
}) {
  return (
    <header
      className="fixed inset-x-0 top-0 z-50 backdrop-blur-md after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-black/10 dark:after:bg-white/10"
      style={{ background: "var(--header-surface)" }}
    >
      <div className="mx-auto flex h-[var(--header-height)] w-full max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8 xl:grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <a
          href="#home"
          className="text-3xl font-bold leading-none text-zinc-900 xl:justify-self-start dark:text-zinc-100"
        >
          <span className="accent-text">P</span>
          hong
        </a>

        <nav className="hidden items-center gap-7 lg:flex xl:gap-9">
          {navItems.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={activeSection === id ? "location" : undefined}
              className={`type-label whitespace-nowrap font-semibold transition ${
                activeSection === id
                  ? "text-[var(--main-color)] dark:underline dark:decoration-2 dark:underline-offset-8"
                  : "text-[var(--font-color)] hover:text-[var(--main-color)] dark:text-zinc-400 dark:hover:text-[var(--main-color)]"
              }`}
            >
              {label}
            </a>
          ))}
        </nav>

        <div
          className={`flex items-center gap-2 xl:justify-self-end xl:gap-3 ${
            language === "vi" ? "xl:-mr-12" : "xl:-mr-8"
          }`}
        >
          <button
            type="button"
            onClick={onToggleLanguage}
            className="type-meta inline-flex h-10 min-w-[56px] items-center justify-center gap-1 rounded-xl px-2 font-bold tracking-[0.06em] text-zinc-700 transition hover:-translate-y-0.5 hover:bg-blue-500/10 hover:text-blue-600 dark:text-zinc-200 dark:hover:bg-[var(--accent-subtle)] dark:hover:text-[var(--main-color)]"
            aria-label={labels.languageSwitch}
            title={labels.languageSwitch}
          >
            <i className="bx bx-world text-xl" aria-hidden="true" />
            <span>{language.toUpperCase()}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-zinc-700 transition hover:-translate-y-0.5 hover:bg-blue-500/10 hover:text-blue-600 dark:text-zinc-200 dark:hover:bg-[var(--accent-subtle)] dark:hover:text-[var(--main-color)]"
            role="switch"
            aria-checked={theme === "dark"}
            aria-label={theme === "dark" ? labels.themeLight : labels.themeDark}
            title={theme === "dark" ? labels.themeLight : labels.themeDark}
          >
            <i
              className={`bx ${theme === "dark" ? "bx-moon" : "bx-sun"} text-2xl`}
              aria-hidden="true"
            />
          </button>

          <a
            href="#contact"
            className="type-label accent-fill hidden whitespace-nowrap rounded-lg px-3 py-2 font-semibold shadow-lg transition hover:-translate-y-0.5 sm:inline-flex"
          >
            {ctaText}
          </a>

          <button
            type="button"
            onClick={onToggleMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-black/20 text-zinc-800 transition hover:bg-zinc-100 lg:hidden dark:border-white/20 dark:text-zinc-100 dark:hover:bg-[var(--accent-subtle)] dark:hover:text-[var(--main-color)]"
            aria-label={labels.menu}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            <i
              className={`bx ${mobileMenuOpen ? "bx-x" : "bx-menu"} text-2xl`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div
        id="mobile-navigation"
        className={`transition-all duration-300 lg:hidden ${
          mobileMenuOpen
            ? "max-h-[min(24rem,calc(100dvh_-_var(--header-height)))] overflow-y-auto opacity-100"
            : "invisible max-h-0 overflow-hidden opacity-0"
        }`}
      >
        <nav className="mx-auto flex w-full max-w-[1200px] flex-col gap-2 border-t border-black/10 px-4 py-3 sm:px-6 dark:border-white/10">
          {navItems.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={onCloseMenu}
              aria-current={activeSection === id ? "location" : undefined}
              className={`type-label rounded-lg px-3 py-2 font-semibold transition ${
                activeSection === id
                  ? "bg-[var(--main-color)]/15 text-[var(--main-color)]"
                  : "text-[var(--font-color)] hover:bg-black/5 dark:hover:bg-white/10"
              }`}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
