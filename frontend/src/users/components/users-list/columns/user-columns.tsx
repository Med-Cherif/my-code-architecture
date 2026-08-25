import { Trans } from "react-i18next";

import type { ColumnDef } from "@/common/components/ui/DataTable";
import { formatDate } from "@/common/utils/format.utils";

import UserStatusBadge from "../../UserStatusBadge";
import UserActionsCell from "./UserActionsCell";
import type { User } from "../../../interfaces/user";

export const userColumns: ColumnDef<User>[] = [
  {
    id: "name",
    header: () => <Trans i18nKey="name" />,
    cell: ({ row: { original } }) => (
      <div className="flex flex-col">
        <span className="font-medium">{original.name}</span>
        <span className="text-muted-foreground text-xs">{original.email}</span>
      </div>
    ),
  },
  {
    id: "phone",
    header: () => <Trans i18nKey="phone" />,
    cell: ({ row: { original } }) => original.phone,
  },
  {
    id: "role",
    header: () => <Trans i18nKey="role" />,
    cell: ({ row: { original } }) => <Trans i18nKey={`roles.${original.role}`} />,
  },
  {
    id: "status",
    header: () => <Trans i18nKey="status" />,
    cell: ({ row: { original } }) => <UserStatusBadge status={original.status} />,
  },
  {
    id: "created-at",
    header: () => <Trans i18nKey="created-at" />,
    cell: ({ row: { original } }) => formatDate(original.createdAt),
  },
  {
    id: "actions",
    header: () => <Trans i18nKey="actions" />,
    cell: ({ row: { original } }) => <UserActionsCell data={original} />,
  },
];
