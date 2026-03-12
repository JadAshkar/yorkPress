import i18n from "../i18n";

export const nowISO = (): string => new Date().toISOString();

export const nowMs = (): number => Date.now();

// Maps our app language codes to valid BCP 47 locale tags
const LOCALE_MAP: Record<string, string> = {
  en: "en-US",
  ar: "ar-SA",
};

export function formatDate(iso: string): string {
  const locale = LOCALE_MAP[i18n.language] ?? "en-US";
  return new Date(iso).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  const locale = LOCALE_MAP[i18n.language] ?? "en-US";
  return new Date(iso).toLocaleString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
