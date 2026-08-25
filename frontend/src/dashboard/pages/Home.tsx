import { useTranslation } from "react-i18next";
import { LuBanknote, LuPackage, LuUsers } from "react-icons/lu";

import {
  Page,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/common/components/page/Page";
import Statistics from "@/common/components/statistics/Statistics";
import PermissionGuard from "@/common/components/guards/PermissionGuard";
import { formatAmount } from "@/common/utils/format.utils";
import { Permission } from "@/permissions/interfaces/permission.d";
import { useGetOrdersStatsQuery } from "@/orders/apis/queries";
import { useGetUsersStatsQuery } from "@/users/apis/queries";
import { useGetProfileQuery } from "@/profile/apis/queries";

const Home = () => {
  const { t } = useTranslation();
  const profileQuery = useGetProfileQuery();

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>
            {t("welcome-back-name", { name: profileQuery.data?.name ?? "" })}
          </PageTitle>
          <PageDescription>{t("dashboard-description")}</PageDescription>
        </PageHeaderContent>
      </PageHeader>

      <PermissionGuard permissions={[Permission.ORDERS_VIEW]}>
        <OrdersSummary />
      </PermissionGuard>

      <PermissionGuard permissions={[Permission.USERS_VIEW]}>
        <UsersSummary />
      </PermissionGuard>
    </Page>
  );
};

const OrdersSummary = () => {
  const { t } = useTranslation();
  const { data, isPending } = useGetOrdersStatsQuery();

  return (
    <Statistics
      isLoading={isPending}
      statistics={[
        { label: t("total-orders"), value: data?.total ?? 0, Icon: LuPackage },
        {
          label: t("revenue"),
          value: formatAmount(data?.revenue ?? 0),
          Icon: LuBanknote,
        },
      ]}
    />
  );
};

const UsersSummary = () => {
  const { t } = useTranslation();
  const { data, isPending } = useGetUsersStatsQuery();

  return (
    <Statistics
      isLoading={isPending}
      statistics={[
        { label: t("total-users"), value: data?.total ?? 0, Icon: LuUsers },
      ]}
    />
  );
};

export default Home;
