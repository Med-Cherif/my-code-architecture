import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import { Button } from "@/common/components/ui/Button";
import { Card } from "@/common/components/ui/Card";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  RootFormMessage,
} from "@/common/components/ui/Form";
import { Input } from "@/common/components/ui/Input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/common/components/ui/Select";
import { pathnames } from "@/common/constants/pathnames";

import { useCreateUserMutation, useUpdateUserMutation } from "../apis/queries";
import { userSchema, type UserFieldValues } from "../schemas/user.schema";
import { handleUserFormError } from "../utils/user-form.utils";
import { UserRole } from "../interfaces/user.d";
import type { User } from "../interfaces/user";

const UserForm = ({ user }: { user?: User }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const isUpdate = !!user;

  const createMutation = useCreateUserMutation();
  const updateMutation = useUpdateUserMutation();
  const mutation = isUpdate ? updateMutation : createMutation;

  const form = useForm<UserFieldValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      role: user?.role ?? UserRole.MANAGER,
    },
  });

  const onSubmit: SubmitHandler<UserFieldValues> = (values) => {
    const options = {
      onSuccess: () => {
        toast.success(
          t(isUpdate ? "user-updated-successfully" : "user-created-successfully"),
        );
        navigate(pathnames.users);
      },
      onError: (error: unknown) => handleUserFormError({ error, t, form }),
    };

    if (isUpdate) {
      updateMutation.mutate({ id: user.id, data: values }, options);
    } else {
      createMutation.mutate(values, options);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-6">
        <RootFormMessage />

        <Card className="space-y-4 p-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("name")}</FormLabel>
                <Input {...field} aria-invalid={!!form.formState.errors.name} />
                <FormMessage />
              </FormItem>
            )}
          />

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
                  aria-invalid={!!form.formState.errors.email}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("phone")}</FormLabel>
                <Input
                  {...field}
                  dir="ltr"
                  aria-invalid={!!form.formState.errors.phone}
                />
                <FormMessage tFunctionOptions={{ min: 10 }} />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("role")}</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[UserRole.MANAGER, UserRole.FINANCE].map((role) => (
                      <SelectItem key={role} value={role}>
                        {t(`roles.${role}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </Card>

        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            color="default"
            disabled={mutation.isPending}
            onClick={() => navigate(pathnames.users)}
          >
            {t("cancel")}
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            {t(isUpdate ? "save-changes" : "create-user")}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default UserForm;
