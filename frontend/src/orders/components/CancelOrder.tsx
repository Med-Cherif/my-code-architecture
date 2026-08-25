import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/common/components/ui/Button";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/Form";
import { Textarea } from "@/common/components/ui/Textarea";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/common/components/ui/AlertDialog";
import { useDisclosure } from "@/common/hooks/use-disclosure.hooks";
import { getErrorCode, mapErrorCodeToMessageKey } from "@/common/utils/error.utils";
import { ErrorCodes } from "@/common/interfaces/error.d";

import { useCancelOrderMutation } from "../apis/queries";
import {
  cancelOrderSchema,
  type CancelOrderFieldValues,
} from "../schemas/cancel-order.schema";

const CancelOrder = ({ orderId }: { orderId: string }) => {
  const { t } = useTranslation();
  const { isOpen, onOpen, onClose, setIsOpen } = useDisclosure();

  const cancelMutation = useCancelOrderMutation();

  const form = useForm<CancelOrderFieldValues>({
    resolver: zodResolver(cancelOrderSchema),
    defaultValues: { reason: "" },
  });

  const onSubmit: SubmitHandler<CancelOrderFieldValues> = (values) => {
    cancelMutation.mutate(
      { id: orderId, data: values },
      {
        onSuccess() {
          toast.success(t("order-cancelled-successfully"));
          form.reset();
          onClose();
        },
        onError(error) {
          toast.error(
            t(
              mapErrorCodeToMessageKey(getErrorCode(error), {
                [ErrorCodes.ORDER_NOT_CANCELLABLE]:
                  "errors.this-order-has-already-shipped",
              }),
            ),
          );
        },
      },
    );
  };

  return (
    <>
      <Button variant="outline" color="destructive" onClick={onOpen}>
        {t("cancel-order")}
      </Button>

      <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("cancel-order")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("cancel-order-confirmation")}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="space-y-4">
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reason")}</FormLabel>
                    <Textarea {...field} rows={3} />
                    <FormMessage tFunctionOptions={{ min: 5 }} />
                  </FormItem>
                )}
              />

              <AlertDialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  color="default"
                  disabled={cancelMutation.isPending}
                  onClick={onClose}
                >
                  {t("back")}
                </Button>
                <Button
                  type="submit"
                  color="destructive"
                  isLoading={cancelMutation.isPending}
                >
                  {t("confirm")}
                </Button>
              </AlertDialogFooter>
            </form>
          </Form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default CancelOrder;
