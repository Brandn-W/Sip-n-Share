import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Translation } from "@/types/social-feed";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

/**
 * Extracts text from a Translation array, preferring the specified language,
 * falling back to English, then the first available translation.
 */
export function getTranslatedText(
  translations: Translation[],
  preferredLanguage: string = "en"
): string {
  if (!translations || translations.length === 0) {
    return "";
  }

  // Try preferred language first
  const preferred = translations.find((t) => t.language === preferredLanguage);
  if (preferred) {
    return preferred.text;
  }

  // Fall back to English
  const english = translations.find((t) => t.language === "en");
  if (english) {
    return english.text;
  }

  // Fall back to first available translation
  return translations[0]?.text || "";
}
