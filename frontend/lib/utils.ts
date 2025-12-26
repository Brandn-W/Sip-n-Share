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

/**
 * Format a date string to a relative time string (e.g., "2h ago", "3d ago")
 */
export function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) {
    return "just now";
  }

  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }

  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }

  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }

  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) {
    return `${diffInWeeks}w ago`;
  }

  return date.toLocaleDateString();
}

/**
 * Convert a File object to base64 data URL
 * Reusable across create post and AI generator
 */
export async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Extract base64 data and content type from data URL
 */
export function parseBase64DataUrl(dataUrl: string): {
  data: string;
  contentType: string;
} {
  const [metadata, data] = dataUrl.split(",");
  const contentType = metadata.split(";")[0].split(":")[1] || "image/jpeg";
  return { data, contentType };
}

export function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toISOString();
}
