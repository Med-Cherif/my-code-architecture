import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

import { Button } from "@/common/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/common/components/ui/Dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/common/components/ui/Form";
import { Input } from "@/common/components/ui/Input";
import { Textarea } from "@/common/components/ui/Textarea";
import { useDisclosure } from "@/common/hooks/use-disclosure.hooks";
import { formatAmount } from "@/common/utils/format.utils";
import {
  getErrorCode,
  mapErrorCodeToMessageKey,
} from "@/common/utils/error.utils";

import { useRefundPaymentMutation } from "../apis/queries";
import {
  refundPaymentSchema,
  type RefundPaymentFieldValues,
  type RefundPaymentValues,
} from "../schemas/refund-payment.schema";

interface RefundPaymentProps {
  paymentId: string;

  refundableAmount: number;
}

const RefundPayment = ({ paymentId, refundableAmount }: RefundPaymentProps) => {
  const { t } = useTranslation();
  const { isOpen, onOpen, onClose, setIsOpen } = useDisclosure();

  const refundMutation = useRefundPaymentMutation();

  const form = useForm<RefundPaymentFieldValues, unknown, RefundPaymentValues>({
    resolver: zodResolver(refundPaymentSchema(refundableAmount)),
    defaultValues: { amount: refundableAmount, reason: "" },
  });

  const onSubmit: SubmitHandler<RefundPaymentValues> = (values) => {
    refundMutation.mutate(
      { id: paymentId, data: values },
      {
        onSuccess() {
          toast.success(t("refund-issued-successfully"));
          form.reset();
          onClose();
        },
        onError(error) {
          toast.error(t(mapErrorCodeToMessageKey(getErrorCode(error))));
        },
      },
    );
  };

  return (
    <>
      <Button variant="outline" color="default" onClick={onOpen}>
        {t("refund")}
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("refund")}</DialogTitle>
            <DialogDescription>
              {t("refundable-amount")}: {formatAmount(refundableAmount)}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("amount")}</FormLabel>
                    <Input
                      {...field}
                      type="number"
                      dir="ltr"
                      value={String(field.value ?? "")}
                      onChange={(event) => field.onChange(event.target.value)}
                    />
                    <FormMessage
                      tFunctionOptions={{
                        min: formatAmount(1),
                        max: formatAmount(refundableAmount),
                      }}
                    />
                  </FormItem>
                )}
              />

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

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  color="default"
                  disabled={refundMutation.isPending}
                  onClick={onClose}
                >
                  {t("cancel")}
                </Button>
                <Button type="submit" isLoading={refundMutation.isPending}>
                  {t("confirm")}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default RefundPayment;
