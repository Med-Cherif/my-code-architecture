import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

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

import { useLoginMutation } from "../apis/queries";
import { loginSchema, type LoginFieldValues } from "../schemas/login.schema";

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const loginMutation = useLoginMutation();

  const form = useForm<LoginFieldValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit: SubmitHandler<LoginFieldValues> = (values) => {
    loginMutation.mutate(values, {
      onSuccess(result) {
        if ("needsPasswordReset" in result) {
          navigate(
            `${pathnames.resetPassword}?token=${result.resetToken}`,
          );
          return;
        }

        if (result.twoFactorAuthEnabled) {
          return;
        }

        navigate(pathnames.dashboard, { replace: true });
      },
      onError(error) {
        form.setError("root", {
          message: mapErrorCodeToMessageKey(getErrorCode(error)),
        });
      },
    });
  };

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("welcome-back")}
        </h1>
        <p className="text-muted-foreground text-sm">
          {t("sign-in-to-continue")}
        </p>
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
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("email")}</FormLabel>
                <Input
                  {...field}
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  aria-invalid={!!form.formState.errors.email}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("password")}</FormLabel>
                <Input
                  {...field}
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  aria-invalid={!!form.formState.errors.password}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            isLoading={loginMutation.isPending}
          >
            {t("sign-in")}
          </Button>

          <Button
            type="button"
            variant="link"
            color="default"
            className="w-full"
            onClick={() => navigate(pathnames.forgotPassword)}
          >
            {t("forgot-password")}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default Login;
