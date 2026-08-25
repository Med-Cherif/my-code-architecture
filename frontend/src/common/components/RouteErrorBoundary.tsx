import { useTranslation } from "react-i18next";
import { isRouteErrorResponse, useNavigate, useRouteError } from "react-router";
import { LuTriangleAlert } from "react-icons/lu";

import { Button } from "@/common/components/ui/Button";
import { pathnames } from "@/common/constants/pathnames";

const RouteErrorBoundary = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const error = useRouteError();

  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="bg-destructive/10 text-destructive rounded-full p-4">
        <LuTriangleAlert className="size-6" />
      </div>

      <div className="space-y-1">
        <h1 className="text-lg font-medium">
          {t(isNotFound ? "page-not-found" : "something-went-wrong")}
        </h1>
        <p className="text-muted-foreground text-sm">
          {t(
            isNotFound
              ? "the-page-you-are-looking-for-does-not-exist"
              : "errors.error-occurred-try-again",
          )}
        </p>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" color="default" onClick={() => navigate(-1)}>
          {t("go-back")}
        </Button>
        <Button onClick={() => navigate(pathnames.dashboard)}>
          {t("go-to-dashboard")}
        </Button>
      </div>
    </div>
  );
};

export default RouteErrorBoundary;
