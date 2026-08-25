import { format } from "date-fns";

export const formatDate = (value: string | Date | null | undefined) => {
  if (!value) return "-";
  return format(new Date(value), "dd/MM/yyyy");
};

export const formatDateTime = (value: string | Date | null | undefined) => {
  if (!value) return "-";
  return format(new Date(value), "dd/MM/yyyy HH:mm");
};

export const formatAmount = (centimes: number, language = "en") =>
  new Intl.NumberFormat(language === "ar" ? "ar-DZ" : "en-DZ", {
    style: "currency",
    currency: "DZD",
    minimumFractionDigits: 2,
  }).format(centimes / 100);
