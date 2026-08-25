import type { CoreEntity } from "@/common/interfaces/core-entity";
import type { UserPermission } from "@/permissions/interfaces/permission";

export enum UserRole {
  OWNER = "owner",
  MANAGER = "manager",
  FINANCE = "finance",
}

export enum UserStatus {
  ACTIVE = "active",
  SUSPENDED = "suspended",
  INVITE_SENT = "invite_sent",
  INVITE_EXPIRED = "invite_expired",
}

export interface User extends CoreEntity {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  userPermissions: UserPermission[];
}

export interface UserStats {
  total: number;
  active: number;
  suspended: number;
}
