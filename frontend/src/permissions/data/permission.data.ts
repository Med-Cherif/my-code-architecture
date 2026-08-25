import {
  PermissionAction,
  PermissionResource,
} from "../interfaces/permission.d";

export const permissionResourceActions = {
  [PermissionResource.USERS]: [PermissionAction.VIEW, PermissionAction.EDIT],
  [PermissionResource.ORDERS]: [PermissionAction.VIEW, PermissionAction.EDIT],
  [PermissionResource.PAYMENTS]: [PermissionAction.VIEW, PermissionAction.EDIT],
} as const;

export const permissionLevel: Record<PermissionAction, number> = {
  [PermissionAction.VIEW]: 1,
  [PermissionAction.EDIT]: 2,
};
