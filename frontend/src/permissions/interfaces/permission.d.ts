export enum PermissionAction {
  VIEW = "view",
  EDIT = "edit",
}

export enum PermissionResource {
  USERS = "users",
  ORDERS = "orders",
  PAYMENTS = "payments",
}

export enum Permission {
  USERS_VIEW = "users:view",
  USERS_EDIT = "users:edit",
  ORDERS_VIEW = "orders:view",
  ORDERS_EDIT = "orders:edit",
  PAYMENTS_VIEW = "payments:view",
  PAYMENTS_EDIT = "payments:edit",
}

export interface PermissionEntity {
  id: string;
  name: Permission;
  description: string;
}

export interface UserPermission {
  id: string;
  permission: PermissionEntity;
}
