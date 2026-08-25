import { useTranslation } from "react-i18next";
import { LuBanknote, LuPackage, LuTruck } from "react-icons/lu";

import { DataTable } from "@/common/components/ui/DataTable";
import { Pagination } from "@/common/components/ui/Pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/common/components/ui/Select";
import ListingContainer from "@/common/components/listing/ListingContainer";
import ListingEmptyFallback from "@/common/components/listing/ListingEmptyFallback";
import ListingNoMatchResult from "@/common/components/listing/ListingNoMatchResult";
import ListingRenderer from "@/common/components/listing/ListingRenderer";
import ListingToolbar from "@/common/components/listing/listing-toolbar/ListingToolbar";
import {
  Page,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/common/components/page/Page";
import PageError from "@/common/components/page/PageError";
import PageLoadingListing from "@/common/components/page/page-loading/PageLoadingListing";
import Statistics from "@/common/components/statistics/Statistics";
import { defaultLimit, defaultPaginatedData } from "@/common/data/search.data";
import { useDir } from "@/common/hooks/use-dir.hooks";
import { useSearch } from "@/common/hooks/use-search.hooks";
import { formatAmount } from "@/common/utils/format.utils";
import { isSearchApplied } from "@/common/utils/search.utils";

import { useGetOrdersQuery, useGetOrdersStatsQuery } from "../apis/queries";
import { orderColumns } from "../components/orders-list/columns/order-columns";
import { orderStatuses } from "../data/order-statuses.data";
import { OrderStatus } from "../interfaces/order.d";

const Orders = () => {
  const { t } = useTranslation();
  const dir = useDir();

  const { values, searchValues, setValue, reset } = useSearch({
    initialValues: {
      page: 1,
      limit: defaultLimit,
      search: "",
      status: null as OrderStatus | null,
    },
    resetMap: { search: ["page"], status: ["page"] },
  });

  const {
    data = defaultPaginatedData,
    isPending,
    isFetching,
    isError,
    refetch,
  } = useGetOrdersQuery(searchValues);

  const statsQuery = useGetOrdersStatsQuery();

  if (isPending) return <PageLoadingListing />;
  if (isError) return <PageError onRetry={refetch} />;

  const hasNoData = !isSearchApplied({ values }) && data.data.length === 0;

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>{t("orders")}</PageTitle>
          <PageDescription>{t("orders-description")}</PageDescription>
        </PageHeaderContent>
      </PageHeader>

      <Statistics
        isLoading={statsQuery.isPending}
        statistics={[
          { label: t("total-orders"), value: statsQuery.data?.total ?? 0, Icon: LuPackage },
          { label: t("delivered"), value: statsQuery.data?.delivered ?? 0, Icon: LuTruck },
          {
            label: t("revenue"),
            value: formatAmount(statsQuery.data?.revenue ?? 0),
            Icon: LuBanknote,
          },
        ]}
      />

      <ListingContainer>
        <ListingToolbar
          searchValue={values.search}
          onSearchChange={(value) => setValue("search", value, { debounced: true })}
          searchPlaceholder={t("search-by-reference-or-customer")}
          filters={
            <Select
              value={values.status ?? "all"}
              onValueChange={(value) =>
                setValue("status", value === "all" ? null : (value as OrderStatus))
              }
            >
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t("all-statuses")}</SelectItem>
                {orderStatuses.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {t(status.label)}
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
              title={t("no-orders-yet")}
              description={t("orders-will-appear-here-once-customers-start-buying")}
            />
          }
        >
          <DataTable
            columns={orderColumns}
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

export default Orders;
