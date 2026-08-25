import { useTranslation } from "react-i18next";
import { LuBanknote, LuCircleX, LuUndo2 } from "react-icons/lu";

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

import { useGetPaymentsQuery, useGetPaymentsStatsQuery } from "../apis/queries";
import { paymentColumns } from "../components/payments-list/columns/payment-columns";
import {
  paymentMethods,
  paymentStatuses,
} from "../data/payment-statuses.data";
import { PaymentMethod, PaymentStatus } from "../interfaces/payment.d";

const Payments = () => {
  const { t } = useTranslation();
  const dir = useDir();

  const { values, searchValues, setValue, reset } = useSearch({
    initialValues: {
      page: 1,
      limit: defaultLimit,
      search: "",
      status: null as PaymentStatus | null,
      method: null as PaymentMethod | null,
    },
    resetMap: {
      search: ["page"],
      status: ["page"],
      method: ["page"],
    },
  });

  const {
    data = defaultPaginatedData,
    isPending,
    isFetching,
    isError,
    refetch,
  } = useGetPaymentsQuery(searchValues);

  const statsQuery = useGetPaymentsStatsQuery();

  if (isPending) return <PageLoadingListing />;
  if (isError) return <PageError onRetry={refetch} />;

  const hasNoData = !isSearchApplied({ values }) && data.data.length === 0;

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>{t("payments")}</PageTitle>
          <PageDescription>{t("payments-description")}</PageDescription>
        </PageHeaderContent>
      </PageHeader>

      <Statistics
        isLoading={statsQuery.isPending}
        statistics={[
          {
            label: t("captured"),
            value: formatAmount(statsQuery.data?.captured ?? 0),
            Icon: LuBanknote,
          },
          {
            label: t("refunded"),
            value: formatAmount(statsQuery.data?.refunded ?? 0),
            Icon: LuUndo2,
          },
          {
            label: t("failed-payments"),
            value: statsQuery.data?.failedCount ?? 0,
            Icon: LuCircleX,
          },
        ]}
      />

      <ListingContainer>
        <ListingToolbar
          searchValue={values.search}
          onSearchChange={(value) =>
            setValue("search", value, { debounced: true })
          }
          searchPlaceholder={t("search-by-reference")}
          filters={
            <>
              <Select
                value={values.status ?? "all"}
                onValueChange={(value) =>
                  setValue(
                    "status",
                    value === "all" ? null : (value as PaymentStatus),
                  )
                }
              >
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("all-statuses")}</SelectItem>
                  {paymentStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {t(status.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={values.method ?? "all"}
                onValueChange={(value) =>
                  setValue(
                    "method",
                    value === "all" ? null : (value as PaymentMethod),
                  )
                }
              >
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("all-methods")}</SelectItem>
                  {paymentMethods.map((method) => (
                    <SelectItem key={method.value} value={method.value}>
                      {t(method.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          }
        />

        <ListingRenderer
          isEmpty={hasNoData}
          emptyFallback={
            <ListingEmptyFallback
              title={t("no-payments-yet")}
              description={t("payments-appear-here-once-an-order-is-paid")}
            />
          }
        >
          <DataTable
            columns={paymentColumns}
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

export default Payments;
