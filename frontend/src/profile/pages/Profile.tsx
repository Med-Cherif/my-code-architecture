import { useTranslation } from "react-i18next";

import { Card } from "@/common/components/ui/Card";
import { Skeleton } from "@/common/components/ui/Skeleton";
import {
  Page,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/common/components/page/Page";
import PageError from "@/common/components/page/PageError";
import { formatDateTime } from "@/common/utils/format.utils";

import { useGetProfileQuery } from "../apis/queries";

const Profile = () => {
  const { t } = useTranslation();
  const { data: profile, isPending, isError, refetch } = useGetProfileQuery();

  if (isPending) return <Skeleton className="h-80 w-full rounded-lg" />;
  if (isError) return <PageError onRetry={refetch} />;

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>{t("profile")}</PageTitle>
          <PageDescription>{profile.email}</PageDescription>
        </PageHeaderContent>
      </PageHeader>

      <Card className="space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Detail label={t("name")} value={profile.name} />
          <Detail label={t("phone")} value={profile.phone} />
          <Detail label={t("role")} value={t(`roles.${profile.role}`)} />
          <Detail
            label={t("member-since")}
            value={formatDateTime(profile.createdAt)}
          />
        </div>
      </Card>

      <Card className="space-y-3 p-6">
        <h2 className="font-medium">{t("permissions")}</h2>
        {profile.userPermissions.length ? (
          <ul className="flex flex-wrap gap-2">
            {profile.userPermissions.map((item) => (
              <li
                key={item.id}
                className="bg-muted rounded-md px-2 py-1 font-mono text-xs"
                dir="ltr"
              >
                {item.permission.name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">
            {t("owner-has-full-access")}
          </p>
        )}
      </Card>
    </Page>
  );
};

const Detail = ({ label, value }: { label: string; value: React.ReactNode }) => (
  <div className="space-y-1">
    <p className="text-muted-foreground text-sm">{label}</p>
    <p className="font-medium" dir="auto">
      {value}
    </p>
  </div>
);

export default Profile;
