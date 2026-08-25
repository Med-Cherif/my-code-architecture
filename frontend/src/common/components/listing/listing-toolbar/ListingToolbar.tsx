import { useTranslation } from "react-i18next";
import { LuSearch } from "react-icons/lu";

import { Input } from "@/common/components/ui/Input";
import { cn } from "@/common/utils/cn.utils";

interface ListingToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

const ListingToolbar = ({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filters,
  actions,
  className,
}: ListingToolbarProps) => {
  const { t } = useTranslation();

  return (
    <div
      data-slot="listing-toolbar"
      className={cn(
        "flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between",
        className,
      )}
    >
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <LuSearch className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder ?? t("search")}
            className="ps-9"
          />
        </div>
        {filters}
      </div>

      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
};

export default ListingToolbar;
