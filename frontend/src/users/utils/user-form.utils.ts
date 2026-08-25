import type { UseFormReturn } from "react-hook-form";
import type { TFunction } from "i18next";
import { toast } from "sonner";

import { extractAxiosErrorData } from "@/common/utils/error.utils";
import { ErrorCodes } from "@/common/interfaces/error.d";

import type { UserFieldValues } from "../schemas/user.schema";

export const handleUserFormError = ({
  error,
  t,
  form,
}: {
  error: unknown;
  t: TFunction;
  form: UseFormReturn<UserFieldValues>;
}) => {
  const errorDetails = extractAxiosErrorData(error);

  switch (errorDetails?.errorCode) {
    case ErrorCodes.USER_DUPLICATE_FIELDS: {
      const duplicatedFields =
        (errorDetails.details?.duplicatedFields as (keyof UserFieldValues)[]) ??
        [];

      duplicatedFields.forEach((field) => {
        form.setError(field, { message: "errors.field-already-exists" });
      });
      break;
    }

    case ErrorCodes.USER_CANNOT_BE_MODIFIED:
      form.setError("root", { message: "errors.this-user-cannot-be-modified" });
      break;

    default:
      toast.error(t("errors.error-occurred-try-again"));
  }
};
