export const PERMISSIONS_KEY = 'permissions';

export enum PermissionType {
  USERS_VIEW = 'users:view',
  USERS_EDIT = 'users:edit',
  ORDERS_VIEW = 'orders:view',
  ORDERS_EDIT = 'orders:edit',
  PAYMENTS_VIEW = 'payments:view',
  PAYMENTS_EDIT = 'payments:edit',
}

export const EDIT_IMPLIES_VIEW: Partial<
  Record<PermissionType, PermissionType>
> = {
  [PermissionType.USERS_EDIT]: PermissionType.USERS_VIEW,
  [PermissionType.ORDERS_EDIT]: PermissionType.ORDERS_VIEW,
  [PermissionType.PAYMENTS_EDIT]: PermissionType.PAYMENTS_VIEW,
};

export const DEFAULT_ROLE_PERMISSIONS: Record<string, PermissionType[]> = {
  manager: [
    PermissionType.USERS_VIEW,
    PermissionType.ORDERS_EDIT,
    PermissionType.PAYMENTS_VIEW,
  ],
  finance: [PermissionType.PAYMENTS_EDIT, PermissionType.ORDERS_VIEW],
};
