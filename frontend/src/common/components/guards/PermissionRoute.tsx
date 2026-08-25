import { Navigate } from "react-router";

import { pathnames } from "@/common/constants/pathnames";
import type { Permission } from "@/permissions/interfaces/permission";

import PermissionGuard from "./PermissionGuard";

const PermissionRoute = ({
  permissions,
  children,
}: {
  permissions: Permission[];
  children: React.ReactNode;
}) => {
  return (
    <PermissionGuard
      permissions={permissions}
      forbiddenFallback={<Navigate to={pathnames.dashboard} replace />}
    >
      {children}
    </PermissionGuard>
  );
};

export default PermissionRoute;
