import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { z } from "zod";

import { Button } from "@/common/components/ui/Button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/Form";
import { Input } from "@/common/components/ui/Input";
import { pathnames } from "@/common/constants/pathnames";

import { useForgotPasswordMutation } from "../apis/queries";

const forgotPasswordSchema = z.object({
  email: z.email({ message: "errors.enter-a-valid-email-address" }),
});

type ForgotPasswordFieldValues = z.infer<typeof forgotPasswordSchema>;

const ForgotPassword = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const forgotPasswordMutation = useForgotPasswordMutation();

  const form = useForm<ForgotPasswordFieldValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit: SubmitHandler<ForgotPasswordFieldValues> = (values) => {
    forgotPasswordMutation.mutate(values);
  };

  if (forgotPasswordMutation.isSuccess) {
    return (
      <div className="w-full max-w-sm space-y-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("check-your-inbox")}
        </h1>
        <p className="text-muted-foreground text-sm">
          {t("if-an-account-exists-we-sent-a-reset-link")}
        </p>
        <Button
          variant="outline"
          color="default"
          className="w-full"
          onClick={() => navigate(pathnames.login)}
        >
          {t("back-to-sign-in")}
        </Button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="space-y-1 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("forgot-password")}
        </h1>
        <p className="text-muted-foreground text-sm">
          {t("enter-your-email-and-we-will-send-you-a-reset-link")}
        </p>
      </div>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("email")}</FormLabel>
                <Input {...field} type="email" dir="ltr" autoComplete="email" />
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full"
            isLoading={forgotPasswordMutation.isPending}
          >
            {t("send-reset-link")}
          </Button>

          <Button
            type="button"
            variant="link"
            color="default"
            className="w-full"
            onClick={() => navigate(pathnames.login)}
          >
            {t("back-to-sign-in")}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default ForgotPassword;
