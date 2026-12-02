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
    <header className="border-b border-rule">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-20 focus:rounded-lg focus:bg-paper focus:p-3"
      >
        {strings.skip}
      </a>
      <div className="site-width grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-0 sm:grid-cols-[1fr_auto_1fr]">
        <Link
          to="/"
          className="inline-flex min-h-14 w-fit items-center font-display text-[2.5rem] leading-none tracking-[-0.045em] sm:min-h-[4.625rem] sm:text-[3rem]"
        >
          nikomaru
        </Link>
        <nav className="col-span-2 row-start-2 grid grid-cols-4 border-t border-rule sm:col-span-1 sm:row-auto sm:flex sm:gap-1 sm:border-0 lg:gap-3">
          {navigation.map(({ to, key }) => (
            <Link
              key={to}
              to={to}
              activeProps={{ className: "text-accent after:bg-accent" }}
              className="relative inline-flex min-h-11 items-center justify-center px-1 text-center text-xs font-semibold whitespace-nowrap text-muted after:absolute after:inset-x-1/4 after:bottom-0 after:h-px hover:text-accent sm:min-h-[4.625rem] sm:px-3 sm:text-sm"
            >
              {strings[key]}
            </Link>
          ))}
        </nav>
        <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-3 sm:col-start-3">
          <Link
            to="."
            search={(previous) => ({ ...previous, lang: nextLocale })}
            className="inline-flex min-h-11 items-center border-s border-rule ps-3 text-xs font-semibold hover:text-accent sm:ps-5 sm:text-sm"
            lang={nextLocale}
            hrefLang={nextLocale}
          >
            {nextLocale === "en" ? "English" : "日本語"}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const strings = copy[useLocale()];

  return (
    <footer className="bg-ink text-paper [&_:focus-visible]:outline-paper">
      <div className="site-width flex flex-wrap items-start justify-between gap-7 py-10 sm:py-13">
        <div>
          <Link
            to="/"
            className="font-display text-[3.65rem] leading-none tracking-[-0.045em] sm:text-[4.75rem]"
          >
            nikomaru
          </Link>
          <p className="mt-3 text-sm text-paper/85">© Nikomaru</p>
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            className="mt-1 inline-block max-w-md text-xs leading-relaxed text-paper/75 underline decoration-paper/35 underline-offset-4 hover:decoration-paper"
          >
            {strings.license}
          </a>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 sm:pt-2">
          {socialLinks.map(({ href, name }) => (
            <li key={href}>
              <a
                href={href}
                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold hover:underline"
              >
                {name}
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
