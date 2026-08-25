import { useGetProfileQuery } from "@/profile/apis/queries";
import { hasPermissionAccess } from "@/permissions/utils/permission.utils";
import type { Permission } from "@/permissions/interfaces/permission";

interface PermissionGuardProps {
  permissions: Permission[] | null | undefined;
  children: React.ReactNode;
  forbiddenFallback?: React.ReactNode;
  loadingFallback?: React.ReactNode;
}

const PermissionGuard = ({
  children,
  permissions,
  forbiddenFallback = null,
  loadingFallback = null,
}: PermissionGuardProps) => {
  const profileQuery = useGetProfileQuery();

  if (!permissions || !permissions.length) return children;

  if (!profileQuery.data) return loadingFallback;

  const hasAccess = hasPermissionAccess({
    permissions,
    role: profileQuery.data.role,
    userPermissions: profileQuery.data.userPermissions,
  });

  if (!hasAccess) return forbiddenFallback;

  return children;
};

export default PermissionGuard;
