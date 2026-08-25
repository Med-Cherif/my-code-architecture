import { useTranslation } from "react-i18next";

import {
  Page,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/common/components/page/Page";

import UserForm from "../components/UserForm";

const CreateUser = () => {
  const { t } = useTranslation();

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle>{t("add-new-user")}</PageTitle>
          <PageDescription>{t("add-new-user-description")}</PageDescription>
        </PageHeaderContent>
      </PageHeader>

      <UserForm />
    </Page>
  );
};

export default CreateUser;
