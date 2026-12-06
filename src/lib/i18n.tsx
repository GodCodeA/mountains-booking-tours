import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type Language = "en" | "ru" | "ky";

const copy = {
  en: {
    home: "Home",
    calendar: "Calendar",
    tours: "Tours",
    owner: "Owner",
    language: "Language",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    explore: "Explore",
    allTours: "All tours",
    ownerDashboard: "Owner dashboard",
    footerDescription:
      "Small-group mountain trips run out of Bishkek by a local team that knows these valleys.",
    contact: "Contact",
    demoNotice: "Demo prototype — tours, availability and bookings are fictional sample data.",
    bookingConfirmed: "Your booking is confirmed.",
    saveLink: "Save this link so you can return to these trip details anytime.",
    copyLink: "Copy confirmation link",
    linkCopied: "Link copied",
    browseTrips: "Browse more trips",
    reference: "Ref",
    guests: "guests",
    guest: "guest",
    totalPayable: "Total, payable on the day",
    ownerView: "Owner view",
    signOut: "Sign out",
    signingOut: "Signing out…",
    day: "day",
    days: "days",
    max: "max",
    next: "Next",
    spot: "spot",
    spots: "spots",
    left: "left",
    noOpenDates: "No open dates right now",
    from: "from",
    perPerson: "per person",
    viewTrip: "View trip",
  },
  ru: {
    home: "Главная",
    calendar: "Календарь",
    tours: "Туры",
    owner: "Кабинет",
    language: "Язык",
    openMenu: "Открыть меню",
    closeMenu: "Закрыть меню",
    explore: "Выбрать тур",
    allTours: "Все туры",
    ownerDashboard: "Кабинет владельца",
    footerDescription:
      "Небольшие горные путешествия из Бишкека с местной командой, которая знает эти долины.",
    contact: "Контакты",
    demoNotice: "Демо-версия: туры, доступность и бронирования являются тестовыми данными.",
    bookingConfirmed: "Бронирование подтверждено.",
    saveLink: "Сохраните эту ссылку, чтобы в любой момент вернуться к деталям поездки.",
    copyLink: "Скопировать ссылку",
    linkCopied: "Ссылка скопирована",
    browseTrips: "Посмотреть другие туры",
    reference: "Код",
    guests: "гостей",
    guest: "гость",
    totalPayable: "Итого, оплата в день поездки",
    ownerView: "Кабинет владельца",
    signOut: "Выйти",
    signingOut: "Выходим…",
    day: "день",
    days: "дней",
    max: "макс.",
    next: "Ближайшая дата",
    spot: "место",
    spots: "места",
    left: "осталось",
    noOpenDates: "Сейчас нет свободных дат",
    from: "от",
    perPerson: "за человека",
    viewTrip: "Смотреть тур",
  },
  ky: {
    home: "Башкы бет",
    calendar: "Жылнаама",
    tours: "Турлар",
    owner: "Кабинет",
    language: "Тил",
    openMenu: "Менюнү ачуу",
    closeMenu: "Менюнү жабуу",
    explore: "Тур тандоо",
    allTours: "Бардык турлар",
    ownerDashboard: "Ээсинин кабинети",
    footerDescription:
      "Бишкектен тоолорго чакан саякаттар — жергиликтүү аймакты мыкты билген команда менен.",
    contact: "Байланыш",
    demoNotice: "Демо-нуска: турлар, жеткиликтүүлүк жана брондоолор — тесттик маалыматтар.",
    bookingConfirmed: "Брондоо ырасталды.",
    saveLink: "Саякаттын чоо-жайына кийин кайтуу үчүн бул шилтемени сактап коюңуз.",
    copyLink: "Шилтемени көчүрүү",
    linkCopied: "Шилтеме көчүрүлдү",
    browseTrips: "Башка турларды көрүү",
    reference: "Код",
    guests: "конок",
    guest: "конок",
    totalPayable: "Жалпы сумма, сапар болгон күнү төлөнөт",
    ownerView: "Ээсинин кабинети",
    signOut: "Чыгуу",
    signingOut: "Чыгып жатабыз…",
    day: "күн",
    days: "күн",
    max: "эң көп",
    next: "Жакынкы дата",
    spot: "орун",
    spots: "орун",
    left: "калды",
    noOpenDates: "Азыр бош даталар жок",
    from: "баштап",
    perPerson: "адамга",
    viewTrip: "Турду көрүү",
  },
} as const;

type CopyKey = keyof (typeof copy)["en"];
type LanguageTransitionPhase = "idle" | "out" | "in";
type I18nValue = {
  language: Language;
  selectedLanguage: Language;
  setLanguage: (language: Language) => void;
  languageTransitionPhase: LanguageTransitionPhase;
  t: (key: CopyKey) => string;
};

const I18nContext = createContext<I18nValue | null>(null);
const STORAGE_KEY = "ala-too-language";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setCurrentLanguage] = useState<Language>("en");
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("en");
  const [languageTransitionPhase, setLanguageTransitionPhase] =
    useState<LanguageTransitionPhase>("idle");
  const transitionTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "ru" || saved === "ky") {
      setCurrentLanguage(saved);
      setSelectedLanguage(saved);
    }
  }, []);

  useEffect(() => () => window.clearTimeout(transitionTimer.current), []);

  useEffect(() => {
    document.documentElement.lang = language;
    window.localStorage.setItem(STORAGE_KEY, language);
  }, [language]);

  const setLanguage = useCallback(
    (nextLanguage: Language) => {
      if (nextLanguage === selectedLanguage) return;

      window.clearTimeout(transitionTimer.current);
      setSelectedLanguage(nextLanguage);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setCurrentLanguage(nextLanguage);
        setLanguageTransitionPhase("idle");
        return;
      }

      setLanguageTransitionPhase("out");
      transitionTimer.current = window.setTimeout(() => {
        setCurrentLanguage(nextLanguage);
        setLanguageTransitionPhase("in");
        transitionTimer.current = window.setTimeout(() => {
          setLanguageTransitionPhase("idle");
          transitionTimer.current = undefined;
        }, 170);
      }, 110);
    },
    [selectedLanguage],
  );

  const value = useMemo<I18nValue>(
    () => ({
      language,
      selectedLanguage,
      setLanguage,
      languageTransitionPhase,
      t: (key) => copy[language][key],
    }),
    [language, languageTransitionPhase, selectedLanguage, setLanguage],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Select interface copy without changing user-generated content such as reviews. */
export function localText(language: Language, english: string, russian: string, kyrgyz: string) {
  return language === "ru" ? russian : language === "ky" ? kyrgyz : english;
}

function russianPlural(count: number, one: string, few: string, many: string) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

export function dayLabel(count: number, language: Language) {
  if (language === "ru") return russianPlural(count, "день", "дня", "дней");
  if (language === "ky") return "күн";
  return count === 1 ? "day" : "days";
}

export function guestLabel(count: number, language: Language) {
  if (language === "ru") return russianPlural(count, "гость", "гостя", "гостей");
  if (language === "ky") return "конок";
  return count === 1 ? "guest" : "guests";
}

export function maxGroupSizeLabel(count: number, language: Language) {
  return localText(language, `Max: ${count}`, `Макс.: ${count}`, `Эң көп: ${count} адам`);
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used within I18nProvider");
  return value;
}
