import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ScrollToTop } from "@/components/scroll-to-top";
import { Toaster } from "@/components/ui/sonner";
import appCss from "../styles.css?url";
import { I18nProvider, type Language, useI18n } from "@/lib/i18n";

function useFallbackLanguage() {
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("ala-too-language");
    if (saved === "en" || saved === "ru" || saved === "ky") setLanguage(saved);
  }, []);

  return language;
}

function NotFoundComponent() {
  const language = useFallbackLanguage();
  const text = (english: string, russian: string, kyrgyz: string) =>
    language === "ru" ? russian : language === "ky" ? kyrgyz : english;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          {text("Page not found", "Страница не найдена", "Барак табылган жок")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {text(
            "The page you're looking for doesn't exist or has been moved.",
            "Страница, которую вы ищете, не существует или была перемещена.",
            "Сиз издеп жаткан барак жок же башка жакка жылдырылган.",
          )}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {text("Go home", "На главную", "Башкы бетке")}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const language = useFallbackLanguage();
  const text = (english: string, russian: string, kyrgyz: string) =>
    language === "ru" ? russian : language === "ky" ? kyrgyz : english;
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {text("This page didn't load", "Страница не загрузилась", "Бул барак жүктөлгөн жок")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {text(
            "Something went wrong on our end. You can try refreshing or head back home.",
            "Что-то пошло не так. Попробуйте обновить страницу или вернуться на главную.",
            "Бир нерсе туура эмес кетти. Баракты жаңыртып же башкы бетке кайтып көрүңүз.",
          )}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {text("Try again", "Повторить", "Кайра аракет кылуу")}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {text("Go home", "На главную", "Башкы бетке")}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // The project intentionally uses sample tours, prices and reviews until launch.
      // Keep every route out of search results while the public demo is being tested.
      { name: "robots", content: "noindex, nofollow" },
      { title: "Ala-Too Adventures — Mountain tours from Bishkek" },
      {
        name: "description",
        content:
          "A guided mountain adventure booking platform for discovering tours, checking real availability and booking trips online.",
      },
      { name: "author", content: "Ala-Too Adventures" },
      { property: "og:title", content: "Ala-Too Adventures — Mountain tours from Bishkek" },
      {
        property: "og:description",
        content:
          "A guided mountain adventure booking platform for discovering tours, checking real availability and booking trips online.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:site_name", content: "Ala-Too Adventures" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent as never,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <AppShell />
      </I18nProvider>
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}

function AppShell() {
  const { languageTransitionPhase } = useI18n();

  return (
    <>
      <div
        className={`flex min-h-screen flex-col bg-background ${
          languageTransitionPhase === "idle"
            ? ""
            : `language-content-transition-${languageTransitionPhase}`
        }`}
      >
        <SiteHeader />
        <main className="flex-1">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </main>
        <SiteFooter />
      </div>
      <ScrollToTop />
    </>
  );
}
