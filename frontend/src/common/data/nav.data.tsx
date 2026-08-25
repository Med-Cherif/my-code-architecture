import {
  LuCreditCard,
  LuLayoutDashboard,
  LuShoppingCart,
  LuUsersRound,
} from "react-icons/lu";

import { pathnames } from "@/common/constants/pathnames";
import { Permission } from "@/permissions/interfaces/permission.d";
import type { NavLink } from "@/common/interfaces/nav";

export interface AppNavLink extends NavLink {
  permissions?: Permission[];
}

export const navLinks: AppNavLink[] = [
  {
    label: "dashboard",
    href: pathnames.dashboard,
    Icon: LuLayoutDashboard,
  },
  {
    label: "orders",
    href: pathnames.orders,
    Icon: LuShoppingCart,
    permissions: [Permission.ORDERS_VIEW],
  },
  {
    label: "payments",
    href: pathnames.payments,
    Icon: LuCreditCard,
    permissions: [Permission.PAYMENTS_VIEW],
  },
  {
    label: "users-management",
    href: pathnames.users,
    Icon: LuUsersRound,
    permissions: [Permission.USERS_VIEW],
  },
];
