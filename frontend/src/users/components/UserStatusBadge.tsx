import { useTranslation } from "react-i18next";

import { Badge } from "@/common/components/ui/Badge";
import { UserStatus } from "../interfaces/user.d";

const statusConfig: Record<
  UserStatus,
  { label: string; color: "success" | "destructive" | "warning" | "secondary" }
> = {
  [UserStatus.ACTIVE]: { label: "statuses.active", color: "success" },
  [UserStatus.SUSPENDED]: { label: "statuses.suspended", color: "destructive" },
  [UserStatus.INVITE_SENT]: { label: "statuses.invite-sent", color: "warning" },
  [UserStatus.INVITE_EXPIRED]: {
    label: "statuses.invite-expired",
    color: "secondary",
  },
};

const UserStatusBadge = ({ status }: { status: UserStatus }) => {
  const { t } = useTranslation();
  const config = statusConfig[status];

  return <Badge color={config.color}>{t(config.label)}</Badge>;
};

export default UserStatusBadge;
