import type { ReactNode } from "react";
import {
  createRootRoute,
  HeadContent,
  Link,
  Outlet,
  retainSearchParams,
  Scripts,
} from "@tanstack/react-router";
import { copy } from "@/features/portfolio/copy";
import { useLocale, validateLocaleSearch } from "@/features/portfolio/locale";
import { PageHeading, buttonLinkClass } from "@/features/portfolio/page-elements";
import { SiteFooter, SiteHeader } from "@/features/portfolio/site-layout";
import stylesheet from "@/styles.css?url";

export const Route = createRootRoute({
  validateSearch: validateLocaleSearch,
  search: { middlewares: [retainSearchParams(["lang"])] },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Nikomaru" },
    ],
    links: [
      { rel: "stylesheet", href: stylesheet },
      { rel: "icon", href: "/icon.avif", type: "image/avif" },
    ],
  }),
  component: RootComponent,
  shellComponent: RootDocument,
  notFoundComponent: SiteNotFound,
});

function RootComponent() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="grow">
        <Outlet />
      </main>
      <SiteFooter />
    </>
  );
}

function SiteNotFound() {
  const strings = copy[useLocale()];
  return (
    <div className="site-width pb-14">
      <PageHeading title={strings.notFound} />
      <Link to="/" className={`mt-6 ${buttonLinkClass}`}>
        {strings.home}
      </Link>
    </div>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  const locale = useLocale();
  return (
    <html lang={locale}>
      <head>
        <HeadContent />
      </head>
      <body className="flex min-h-dvh flex-col">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
