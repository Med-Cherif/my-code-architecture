import { useTranslation } from "react-i18next";
import { useParams } from "react-router";

import {
  Page,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/common/components/page/Page";
import PageError from "@/common/components/page/PageError";
import { Skeleton } from "@/common/components/ui/Skeleton";

import { useGetUserDetailsQuery } from "../apis/queries";
import UserForm from "../components/UserForm";

const UpdateUser = () => {
  const { t } = useTranslation();
  const { id = "" } = useParams();

  const { data: user, isPending, isError, refetch } = useGetUserDetailsQuery(id);

  if (isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-96 w-full rounded-lg" />
      </div>
    );
  }

  if (isError) return <PageError onRetry={refetch} />;

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>{t("edit-user")}</PageTitle>
          <PageDescription>{user.email}</PageDescription>
        </PageHeaderContent>
      </PageHeader>

      <UserForm user={user} />
    </Page>
  );
};

export default UpdateUser;
