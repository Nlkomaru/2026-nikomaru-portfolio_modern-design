import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Languages } from "lucide-react";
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
          className="my-3 inline-flex min-h-10 w-fit items-center rounded-sm font-display text-[1.7rem] leading-none font-bold tracking-[-0.07em]"
        >
          nikomaru<span className="text-pine">.</span>
        </Link>
        <nav className="col-span-2 row-start-2 grid grid-cols-4 border-t border-rule sm:col-span-1 sm:row-auto sm:flex sm:gap-1 sm:border-0 lg:gap-3">
          {navigation.map(({ to, key }) => (
            <Link
              key={to}
              to={to}
              activeProps={{ className: "bg-mist text-ink" }}
              className="my-1 inline-flex min-h-10 items-center justify-center rounded-md px-1 text-center text-xs font-medium whitespace-nowrap text-muted hover:text-ink sm:px-3 sm:text-sm"
            >
              {strings[key]}
            </Link>
          ))}
        </nav>
        <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-3 sm:col-start-3">
          <Link
            to="."
            search={(previous) => ({ ...previous, lang: nextLocale })}
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rule px-3 text-xs font-semibold hover:bg-mist sm:px-4 sm:text-sm"
            lang={nextLocale}
            hrefLang={nextLocale}
          >
            <Languages size={15} aria-hidden="true" />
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
    <footer className="border-t border-rule bg-mist">
      <div className="site-width flex flex-wrap items-start justify-between gap-7 py-10 sm:py-13">
        <div>
          <Link to="/" className="font-display text-3xl font-bold tracking-[-0.07em]">
            nikomaru.
          </Link>
          <p className="mt-3 text-sm text-muted">© Nikomaru</p>
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            className="mt-1 inline-block max-w-md text-xs leading-relaxed text-muted underline decoration-rule underline-offset-4 hover:decoration-pine"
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
