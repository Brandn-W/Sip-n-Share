import { atomWithStorage } from "jotai/utils";

export const preferredLanguageAtom = atomWithStorage<string>(
  "preferred-language",
  "en" // Default to English
);

export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", nativeName: "English" },
  { code: "es", name: "Spanish", nativeName: "Español" },
  { code: "cy", name: "Welsh", nativeName: "Cymraeg" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்" },
  { code: "zh-Hans", name: "Chinese Simplified", nativeName: "简体中文" },
  { code: "ar", name: "Arabic", nativeName: "العربية" },
] as const;
