import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";

import { Button } from "@/common/components/ui/Button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  RootFormMessage,
} from "@/common/components/ui/Form";
import { Input } from "@/common/components/ui/Input";
import { pathnames } from "@/common/constants/pathnames";
import {
  getErrorCode,
  mapErrorCodeToMessageKey,
} from "@/common/utils/error.utils";

import { useResetPasswordMutation } from "../apis/queries";
import {
  resetPasswordSchema,
  type ResetPasswordFieldValues,
} from "../schemas/reset-password.schema";

const ResetPassword = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token") ?? "";

  const resetPasswordMutation = useResetPasswordMutation();

  const form = useForm<ResetPasswordFieldValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit: SubmitHandler<ResetPasswordFieldValues> = (values) => {
    resetPasswordMutation.mutate(
      { token, password: values.password },
      {
        onSuccess() {
          toast.success(t("password-updated-successfully"));
          navigate(pathnames.login, { replace: true });
        },
        onError(error) {
          form.setError("root", {
            message: mapErrorCodeToMessageKey(getErrorCode(error)),
          });
        },
      },
    );
  };

  if (!token) {
    return (
      <div className="w-full max-w-sm space-y-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("invalid-link")}
        </h1>
        <p className="text-muted-foreground text-sm">
          {t("errors.this-link-is-invalid-or-has-expired")}
        </p>
        <Button className="w-full" onClick={() => navigate(pathnames.forgotPassword)}>
          {t("request-a-new-link")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("set-a-new-password")}
        </h1>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          <RootFormMessage />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("new-password")}</FormLabel>
                <Input
                  {...field}
                  type="password"
                  dir="ltr"
                  autoComplete="new-password"
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("confirm-password")}</FormLabel>
                <Input
                  {...field}
                  type="password"
                  dir="ltr"
                  autoComplete="new-password"
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            isLoading={resetPasswordMutation.isPending}
          >
            {t("update-password")}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default ResetPassword;
