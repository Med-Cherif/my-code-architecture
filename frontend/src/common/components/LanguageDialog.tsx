import { useTranslation } from "react-i18next";
import { LuCheck } from "react-icons/lu";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/common/components/ui/Dialog";
import { useLanguageStore } from "@/common/stores/language.store";
import { cn } from "@/common/utils/cn.utils";

const languages = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
];

const LanguageDialog = () => {
  const { t, i18n } = useTranslation();
  const { isOpen, onClose } = useLanguageStore();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent className="max-w-xs">
        <DialogHeader>
          <DialogTitle>{t("change-language")}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-2">
          {languages.map(({ code, label }) => {
            const isActive = i18n.resolvedLanguage === code;

            return (
              <button
                key={code}
                type="button"
                onClick={() => {
                  i18n.changeLanguage(code);
                  onClose();
                }}
                className={cn(
                  "hover:bg-muted flex cursor-pointer items-center justify-between rounded-md border px-3 py-2 text-start text-sm transition-colors",
                  isActive && "border-primary",
                )}
              >
                <span>{label}</span>
                {isActive ? <LuCheck className="text-primary size-4" /> : null}
              </button>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LanguageDialog;
