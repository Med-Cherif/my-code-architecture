import { useTranslation } from "react-i18next";
import { LuSearchX } from "react-icons/lu";

import { Button } from "@/common/components/ui/Button";

const ListingNoMatchResult = ({ onResetClick }: { onResetClick: () => void }) => {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
      <LuSearchX className="text-muted-foreground size-6" />
      <div className="space-y-1">
        <p className="text-sm font-medium">{t("no-results-found")}</p>
        <p className="text-muted-foreground text-sm">
          {t("try-adjusting-your-filters")}
        </p>
      </div>
      <Button size="sm" variant="outline" onClick={onResetClick}>
        {t("reset-filters")}
      </Button>
    </div>
  );
};

export default ListingNoMatchResult;
