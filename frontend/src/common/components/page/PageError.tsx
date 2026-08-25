import { useTranslation } from "react-i18next";
import { LuTriangleAlert } from "react-icons/lu";

import { Button } from "@/common/components/ui/Button";

const PageError = ({ onRetry }: { onRetry?: () => void }) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="bg-destructive/10 text-destructive rounded-full p-4">
        <LuTriangleAlert className="size-6" />
      </div>
      <div className="space-y-1">
        <p className="font-medium">{t("something-went-wrong")}</p>
        <p className="text-muted-foreground text-sm">
          {t("errors.error-occurred-try-again")}
        </p>
      </div>
      <Button variant="outline" onClick={onRetry ?? (() => window.location.reload())}>
        {t("retry")}
      </Button>
    </div>
  );
};

export default PageError;
