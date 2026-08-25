import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { LuPlus, LuUserCheck, LuUserX, LuUsers } from "react-icons/lu";

import { Button } from "@/common/components/ui/Button";
import { DataTable } from "@/common/components/ui/DataTable";
import { Pagination } from "@/common/components/ui/Pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/common/components/ui/Select";
import PermissionGuard from "@/common/components/guards/PermissionGuard";
import ListingContainer from "@/common/components/listing/ListingContainer";
import ListingEmptyFallback from "@/common/components/listing/ListingEmptyFallback";
import ListingNoMatchResult from "@/common/components/listing/ListingNoMatchResult";
import ListingRenderer from "@/common/components/listing/ListingRenderer";
import ListingToolbar from "@/common/components/listing/listing-toolbar/ListingToolbar";
import {
  Page,
  PageActions,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/common/components/page/Page";
import PageError from "@/common/components/page/PageError";
import PageLoadingListing from "@/common/components/page/page-loading/PageLoadingListing";
import Statistics from "@/common/components/statistics/Statistics";
import { pathnames } from "@/common/constants/pathnames";
import { defaultLimit, defaultPaginatedData } from "@/common/data/search.data";
import { useDir } from "@/common/hooks/use-dir.hooks";
import { useSearch } from "@/common/hooks/use-search.hooks";
import { isSearchApplied } from "@/common/utils/search.utils";
import { Permission } from "@/permissions/interfaces/permission.d";

import { useGetUsersQuery, useGetUsersStatsQuery } from "../apis/queries";
import { userColumns } from "../components/users-list/columns/user-columns";
import { UserStatus } from "../interfaces/user.d";

const Users = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dir = useDir();

  const { values, searchValues, setValue, reset } = useSearch({
    initialValues: {
      page: 1,
      limit: defaultLimit,
      search: "",
      status: null as UserStatus | null,
    },
    resetMap: { search: ["page"], status: ["page"] },
  });

  const {
    data = defaultPaginatedData,
    isPending,
    isFetching,
    isError,
    refetch,
  } = useGetUsersQuery(searchValues);

  const statsQuery = useGetUsersStatsQuery();

  if (isPending) return <PageLoadingListing />;
  if (isError) return <PageError onRetry={refetch} />;

  const searchApplied = isSearchApplied({ values });

  const hasNoData = !searchApplied && data.data.length === 0;

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>{t("users-management")}</PageTitle>
          <PageDescription>{t("users-management-description")}</PageDescription>
        </PageHeaderContent>

        <PageActions>
          <PermissionGuard permissions={[Permission.USERS_EDIT]}>
            <Button onClick={() => navigate(pathnames.createUser)}>
              <LuPlus />
              {t("add-new-user")}
            </Button>
          </PermissionGuard>
        </PageActions>
      </PageHeader>

      <Statistics
        isLoading={statsQuery.isPending}
        statistics={[
          { label: t("total-users"), value: statsQuery.data?.total ?? 0, Icon: LuUsers },
          { label: t("active-users"), value: statsQuery.data?.active ?? 0, Icon: LuUserCheck },
          { label: t("suspended-users"), value: statsQuery.data?.suspended ?? 0, Icon: LuUserX },
        ]}
      />

      <ListingContainer>
        <ListingToolbar
          searchValue={values.search}

          onSearchChange={(value) => setValue("search", value, { debounced: true })}
          searchPlaceholder={t("search-by-name-or-email")}
          filters={
            <Select
              value={values.status ?? "all"}

              onValueChange={(value) =>
                setValue("status", value === "all" ? null : (value as UserStatus))
              }
            >
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("all-statuses")}</SelectItem>
                {Object.values(UserStatus).map((status) => (
                  <SelectItem key={status} value={status}>
                    {t(`statuses.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        />

        <ListingRenderer
          isEmpty={hasNoData}
          emptyFallback={
            <ListingEmptyFallback
              title={t("no-users-yet")}
              description={t("invite-your-first-team-member-to-get-started")}
              action={
                <PermissionGuard permissions={[Permission.USERS_EDIT]}>
                  <Button onClick={() => navigate(pathnames.createUser)}>
                    <LuPlus />
                    {t("add-new-user")}
                  </Button>
                </PermissionGuard>
              }
            />
          }
        >
          <DataTable
            columns={userColumns}
            data={data.data}
            isLoading={isFetching}
            noDataFallback={<ListingNoMatchResult onResetClick={reset} />}
          />

          <div className="flex justify-end">
            <Pagination
              dir={dir}
              page={data.meta.page}
              limit={data.meta.limit}
              total={data.meta.totalItems}
              totalPages={data.meta.totalPages}
              onPageChange={(page) => setValue("page", page)}
            />
          </div>
        </ListingRenderer>
      </ListingContainer>
    </Page>
  );
};

export default Users;
