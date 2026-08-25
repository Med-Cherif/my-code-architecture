import { UserRole } from "@/users/interfaces/user.d";
import type { User } from "@/users/interfaces/user.d";

import { permissionLevel } from "../data/permission.data";
import {
  PermissionAction,
  Permission,
  PermissionResource,
} from "../interfaces/permission.d";

export function getPermissionResource(
  permission: Permission,
): PermissionResource {
  return permission.split(":")[0] as PermissionResource;
}

export function getPermissionAction(permission: Permission): PermissionAction {
  return permission.split(":")[1] as PermissionAction;
}

interface HasPermissionAccessArgs
  extends Pick<User, "role" | "userPermissions"> {
  permissions: Permission[];
}

export const hasPermissionAccess = ({
  permissions,
  role,
  userPermissions,
}: HasPermissionAccessArgs): boolean => {
  if (role === UserRole.OWNER) return true;

  const userPermissionsMap = new Map<PermissionResource, PermissionAction[]>();

  userPermissions.forEach((userPermission) => {
    const permission = userPermission.permission.name;
    const resource = getPermissionResource(permission);
    const action = getPermissionAction(permission);

    const existing = userPermissionsMap.get(resource) ?? [];
    userPermissionsMap.set(resource, [...existing, action]);
  });

  return permissions.some((permission) => {
    const resource = getPermissionResource(permission);
    const requiredLevel = permissionLevel[getPermissionAction(permission)];

    const heldActions = userPermissionsMap.get(resource);
    if (!heldActions) return false;

    return heldActions.some(
      (action) => permissionLevel[action] >= requiredLevel,
    );
  });
};
