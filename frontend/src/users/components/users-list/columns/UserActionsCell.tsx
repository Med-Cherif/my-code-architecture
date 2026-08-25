import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { LuEllipsisVertical } from "react-icons/lu";

import { Button } from "@/common/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/common/components/ui/DropdownMenu";
import PermissionGuard from "@/common/components/guards/PermissionGuard";
import { pathnames } from "@/common/constants/pathnames";
import { Permission } from "@/permissions/interfaces/permission.d";

import {
  useActivateUserMutation,
  useSuspendUserMutation,
} from "../../../apis/queries";
import { UserStatus } from "../../../interfaces/user.d";
import type { User } from "../../../interfaces/user";

const UserActionsCell = ({ data }: { data: User }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const suspendMutation = useSuspendUserMutation();
  const activateMutation = useActivateUserMutation();

  const isPending = suspendMutation.isPending || activateMutation.isPending;

  const handleSuspend = () => {
    suspendMutation.mutate(data.id, {
      onSuccess: () => toast.success(t("user-suspended-successfully")),
      onError: () => toast.error(t("errors.error-occurred-try-again")),
    });
  };

  const handleActivate = () => {
    activateMutation.mutate(data.id, {
      onSuccess: () => toast.success(t("user-activated-successfully")),
      onError: () => toast.error(t("errors.error-occurred-try-again")),
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" color="default" size="icon-sm" disabled={isPending}>
            <LuEllipsisVertical />
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => navigate(pathnames.userDetails(data.id))}>
          {t("view-details")}
        </DropdownMenuItem>

        <PermissionGuard permissions={[Permission.USERS_EDIT]}>
          <DropdownMenuItem onClick={() => navigate(pathnames.updateUser(data.id))}>
            {t("edit")}
          </DropdownMenuItem>

          {data.status === UserStatus.ACTIVE ? (
            <DropdownMenuItem variant="destructive" onClick={handleSuspend}>
              {t("suspend")}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={handleActivate}>
              {t("activate")}
            </DropdownMenuItem>
          )}
        </PermissionGuard>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserActionsCell;
