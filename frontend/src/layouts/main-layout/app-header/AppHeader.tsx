import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { LuLanguages, LuLogOut, LuMoon, LuSun, LuUser } from "react-icons/lu";

import { Button } from "@/common/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/common/components/ui/DropdownMenu";
import { Separator } from "@/common/components/ui/Separator";
import { SidebarTrigger } from "@/common/components/ui/Sidebar";
import { Skeleton } from "@/common/components/ui/Skeleton";
import { pathnames } from "@/common/constants/pathnames";
import { useLanguageStore } from "@/common/stores/language.store";
import { useThemeStore } from "@/common/stores/theme.store";
import { useLogoutMutation } from "@/auth/apis/queries";
import { useGetProfileQuery } from "@/profile/apis/queries";

const AppHeader = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { theme, toggleTheme } = useThemeStore();
  const onOpenLanguage = useLanguageStore((store) => store.onOpen);

  const profileQuery = useGetProfileQuery();
  const logoutMutation = useLogoutMutation();

  return (
    <header className="bg-background sticky top-0 z-10 flex h-14 items-center gap-2 border-b px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-4" />

      <div className="ms-auto flex items-center gap-1">
        <Button
          variant="ghost"
          color="default"
          size="icon-sm"
          onClick={toggleTheme}
          aria-label={t("toggle-theme")}
        >
          {theme === "dark" ? <LuSun /> : <LuMoon />}
        </Button>

        <Button
          variant="ghost"
          color="default"
          size="icon-sm"
          onClick={onOpenLanguage}
          aria-label={t("change-language")}
        >
          <LuLanguages />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" color="default" size="sm">
                {profileQuery.isPending ? (
                  <Skeleton className="h-4 w-20" />
                ) : (
                  profileQuery.data?.name
                )}
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => navigate(pathnames.profile)}>
              <LuUser />
              {t("profile")}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
            >
              <LuLogOut />
              {t("sign-out")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default AppHeader;
