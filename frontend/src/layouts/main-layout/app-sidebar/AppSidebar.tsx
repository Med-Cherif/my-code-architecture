import { useTranslation } from "react-i18next";
import { NavLink as RouterNavLink } from "react-router";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/common/components/ui/Sidebar";
import PermissionGuard from "@/common/components/guards/PermissionGuard";
import { navLinks } from "@/common/data/nav.data";
import { useDir } from "@/common/hooks/use-dir.hooks";

const AppSidebar = () => {
  const { t } = useTranslation();
  const dir = useDir();

  return (
    <Sidebar side={dir === "rtl" ? "right" : "left"} collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md text-sm font-semibold">
            CS
          </div>
          <span className="font-semibold group-data-[collapsible=icon]:hidden">
            {t("app-name")}
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navLinks.map(({ label, href, Icon, permissions }) => (
                <PermissionGuard key={label} permissions={permissions}>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      tooltip={t(label)}
                      render={
                        <RouterNavLink to={href as string} end>
                          <Icon />
                          <span>{t(label)}</span>
                        </RouterNavLink>
                      }
                    />
                  </SidebarMenuItem>
                </PermissionGuard>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default AppSidebar;
