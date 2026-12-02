import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { copy } from "./copy";
import { useLocale } from "./locale";

const navigation = [
  { to: "/projects", key: "work" },
  { to: "/talks", key: "talks" },
  { to: "/photos", key: "photos" },
  { to: "/about", key: "about" },
] as const;

export const githubUrl = "https://github.com/nlkomaru";

const socialLinks = [
  { href: githubUrl, name: "GitHub" },
  { href: "https://www.instagram.com/nikomaru0102/", name: "Instagram" },
  { href: "https://x.com/nikomaru0102", name: "X" },
];

export function SiteHeader() {
  const locale = useLocale();
  const strings = copy[locale];
  const nextLocale = locale === "ja" ? "en" : "ja";

  return (
    <header className="sticky top-3 z-30 sm:top-4">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-elevated focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-ink focus:shadow-md"
      >
        {strings.skip}
      </a>
      <div className="site-width">
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 rounded-2xl border border-ink/8 bg-elevated/85 px-4 py-2.5 shadow-[0_2px_16px_rgba(20,20,19,0.04)] backdrop-blur-md sm:grid-cols-[1fr_auto_1fr] sm:gap-y-0 sm:px-5 sm:py-2">
          <Link
            to="/"
            className="inline-flex min-h-10 w-fit items-center font-sans text-lg font-bold tracking-[-0.03em] text-ink sm:text-xl"
          >
            nikomaru
          </Link>
          <nav
            aria-label="Primary"
            className="col-span-2 row-start-2 grid grid-cols-4 gap-1 border-t border-rule/70 pt-2 sm:col-span-1 sm:row-auto sm:flex sm:items-center sm:gap-1 sm:border-0 sm:pt-0"
          >
            {navigation.map(({ to, key }) => (
              <Link
                key={to}
                to={to}
                activeProps={{
                  className: "bg-surface font-semibold text-ink",
                }}
                className="inline-flex min-h-9 items-center justify-center rounded-full px-2.5 py-1.5 text-center text-xs font-medium whitespace-nowrap text-muted hover:bg-surface/70 hover:text-ink motion-safe:transition-colors sm:px-3.5 sm:text-sm"
              >
                {strings[key]}
              </Link>
            ))}
          </nav>
          <div className="col-start-2 row-start-1 flex items-center justify-self-end sm:col-start-3">
            <Link
              to="."
              search={(previous) => ({ ...previous, lang: nextLocale })}
              className="inline-flex min-h-9 items-center rounded-full border border-ink/12 bg-paper/75 px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-surface motion-safe:transition-colors sm:text-sm"
              lang={nextLocale}
              hrefLang={nextLocale}
            >
              {nextLocale === "en" ? "English" : "日本語"}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const strings = copy[useLocale()];

  return (
    <footer className="mt-16 rounded-t-3xl bg-night text-paper [&_:focus-visible]:outline-paper">
      <div className="site-width py-12 sm:py-16">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <Link
            to="/"
            className="font-display text-[2.75rem] leading-[1.1] tracking-[-0.025em] sm:text-[3.75rem]"
          >
            nikomaru
          </Link>
          <ul className="flex flex-wrap gap-2.5">
            {socialLinks.map(({ href, name }) => (
              <li key={href}>
                <a
                  href={href}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-paper/15 bg-paper/6 px-4 py-2 text-sm font-medium text-paper hover:bg-paper/14 motion-safe:transition-colors"
                >
                  {name}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-10 flex flex-wrap items-baseline justify-between gap-4 border-t border-paper/10 pt-6 text-xs text-paper/70 sm:text-sm">
          <p className="text-paper/85">© Nikomaru</p>
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            className="max-w-md leading-relaxed underline decoration-paper/30 underline-offset-4 hover:text-paper hover:decoration-paper"
          >
            {strings.license}
          </a>
        </div>
      </div>
    </footer>
  );
}
