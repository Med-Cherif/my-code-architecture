import { useTranslation } from "react-i18next";

export type Dir = "ltr" | "rtl";

export const useDir = (): Dir => {
  const { i18n } = useTranslation();
  return i18n.language.startsWith("ar") ? "rtl" : "ltr";
};

export const useLanguageCode = () => {
  const { i18n } = useTranslation();
  return i18n.resolvedLanguage ?? "en";
};
