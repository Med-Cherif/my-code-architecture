import { Suspense } from "react";
import { Outlet } from "react-router";

import {
  SidebarInset,
  SidebarProvider,
} from "@/common/components/ui/Sidebar";
import { Skeleton } from "@/common/components/ui/Skeleton";
import SessionExpired from "@/auth/components/SessionExpired";

import AppHeader from "./app-header/AppHeader";
import AppSidebar from "./app-sidebar/AppSidebar";

const MainLayout = () => {
  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset>
        <AppHeader />

        <main className="flex-1 p-4 md:p-6">
          <Suspense fallback={<Skeleton className="h-96 w-full rounded-lg" />}>
            <Outlet />
          </Suspense>
        </main>
      </SidebarInset>

      <SessionExpired />
    </SidebarProvider>
  );
};

export default MainLayout;
