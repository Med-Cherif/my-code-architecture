import { Suspense } from "react";
import { Outlet } from "react-router";

import { Skeleton } from "@/common/components/ui/Skeleton";

const AuthLayout = () => {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Suspense fallback={<Skeleton className="h-80 w-full max-w-sm rounded-lg" />}>
        <Outlet />
      </Suspense>
    </div>
  );
};

export default AuthLayout;
