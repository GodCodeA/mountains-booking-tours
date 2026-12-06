import { Link } from "@tanstack/react-router";
import { Mountain, Menu, X } from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { NavigationProgress } from "@/components/navigation-progress";

const nav = [
  { to: "/", label: "home" },
  { to: "/calendar", label: "calendar" },
  { to: "/tours", label: "tours" },
  { to: "/dashboard", label: "owner" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { language, selectedLanguage, setLanguage, t } = useI18n();
  const languageIndex = (["en", "ru", "ky"] as const).indexOf(selectedLanguage);

  const languagePicker = (
    <div
      className="relative inline-grid w-[126px] grid-cols-3 rounded-md border border-border p-0.5 min-[390px]:w-[132px]"
      aria-label={t("language")}
    >
      <span
        aria-hidden="true"
        className="language-picker-indicator absolute inset-y-0.5 left-0.5 rounded bg-primary"
        style={{ transform: `translateX(${languageIndex * 100}%)` }}
      />
      {(["en", "ru", "ky"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLanguage(code)}
          aria-pressed={selectedLanguage === code}
          className={`relative z-10 rounded px-1 py-1 text-xs font-bold transition-colors duration-200 ${
            selectedLanguage === code
              ? "text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {code === "ru" ? "РУ" : code === "ky" ? "КЫ" : "EN"}
        </button>
      ))}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 relative border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-3 min-[390px]:px-5 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Mountain className="h-5 w-5" />
          </span>
          <span className="font-brand text-[0.7rem] leading-[1.18] sm:text-xs">
            ALA-TOO
            <br />
            ADVENTURES
          </span>
        </Link>

        <nav className="hidden items-center gap-3 sm:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "bg-secondary text-foreground shadow-sm" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {t(item.label)}
            </Link>
          ))}
          {languagePicker}
        </nav>

        <div className="flex items-center gap-2 sm:hidden">
          {languagePicker}
          <button
            type="button"
            aria-label={open ? t("closeMenu") : t("openMenu")}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-md border border-border p-2 transition-colors duration-200 ease-out hover:bg-secondary"
          >
            <span className="relative block h-5 w-5" aria-hidden="true">
              <Menu
                className={`absolute inset-0 h-5 w-5 motion-safe:transition-[opacity,transform] motion-safe:duration-200 motion-safe:ease-out ${
                  open ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"
                }`}
              />
              <X
                className={`absolute inset-0 h-5 w-5 motion-safe:transition-[opacity,transform] motion-safe:duration-200 motion-safe:ease-out ${
                  open ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        className={`grid overflow-hidden motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-out sm:hidden ${
          open ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
        }`}
        aria-hidden={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <nav className="border-t border-border px-4 py-2 min-[390px]:px-5">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className="w-full rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "bg-secondary text-foreground shadow-sm" }}
                activeOptions={{ exact: item.to === "/" }}
              >
                {t(item.label)}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <NavigationProgress />
    </header>
  );
}
