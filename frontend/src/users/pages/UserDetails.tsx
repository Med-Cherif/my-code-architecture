import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { LuPencil } from "react-icons/lu";

import { Button } from "@/common/components/ui/Button";
import { Card } from "@/common/components/ui/Card";
import { Skeleton } from "@/common/components/ui/Skeleton";
import PermissionGuard from "@/common/components/guards/PermissionGuard";
import {
  Page,
  PageActions,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/common/components/page/Page";
import PageError from "@/common/components/page/PageError";
import { pathnames } from "@/common/constants/pathnames";
import { formatDateTime } from "@/common/utils/format.utils";
import { Permission } from "@/permissions/interfaces/permission.d";

import { useGetUserDetailsQuery } from "../apis/queries";
import UserStatusBadge from "../components/UserStatusBadge";

const DetailRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <span className="text-muted-foreground text-sm">{label}</span>
    <span className="text-sm font-medium" dir="auto">
      {value}
    </span>
  </div>
);

const UserDetails = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { id = "" } = useParams();

  const { data: user, isPending, isError, refetch } = useGetUserDetailsQuery(id);

  if (isPending) return <Skeleton className="h-96 w-full rounded-lg" />;
  if (isError) return <PageError onRetry={refetch} />;

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>{user.name}</PageTitle>
          <PageDescription>{user.email}</PageDescription>
        </PageHeaderContent>

        <PageActions>
          <PermissionGuard permissions={[Permission.USERS_EDIT]}>
            <Button
              variant="outline"
              color="default"
              onClick={() => navigate(pathnames.updateUser(user.id))}
            >
              <LuPencil />
              {t("edit")}
            </Button>
          </PermissionGuard>
        </PageActions>
      </PageHeader>

      <Card className="divide-border divide-y px-6">
        <DetailRow label={t("status")} value={<UserStatusBadge status={user.status} />} />
        <DetailRow label={t("role")} value={t(`roles.${user.role}`)} />
        <DetailRow label={t("phone")} value={user.phone} />
        <DetailRow label={t("created-at")} value={formatDateTime(user.createdAt)} />
        <DetailRow
          label={t("permissions")}
          value={
            user.userPermissions.length
              ? user.userPermissions.map((item) => item.permission.name).join(", ")
              : t("none")
          }
        />
      </Card>
    </Page>
  );
};

export default UserDetails;
