import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { ICancelSubscription, ICancelSubscriptionPayload } from '@/types/transaction';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface CancelSubscriptionProps {
  dialogKey: string;
  refetch: () => void;
}

const Schema = z.object({
  reason: z.string().min(1, 'Reason is required'),
}); 

export type CancelSubscriptionTypes = z.TypeOf<typeof Schema>;

const CancelSubscription: React.FC<CancelSubscriptionProps> = ({ dialogKey, refetch }) => {
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [isLoading, setLoading] = useState<boolean>(false);
  const { dialogs, onDialogChange, data } = useDialogStore();

  const form = useForm<CancelSubscriptionTypes>({
    resolver: zodResolver(Schema),
    defaultValues: {
      reason: '',
    },
  });

  const handleCancelSubscription = async (values: CancelSubscriptionTypes) => {
    const subscriptionId = (data?.subscriptionId ?? data?.id) as string | undefined;
    if (!subscriptionId || cancellingId === subscriptionId) {
      return;
    }

    try {
      setLoading(true);
      setCancellingId(subscriptionId);
      await update<ICancelSubscriptionPayload, ICancelSubscription>('subscriptions/cancel', subscriptionId, {
        reason: values.reason,
      });
      toast.success('Subscription cancelled successfully');
      refetch();
      form.reset();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setCancellingId(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      form.reset();
      refetch();
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title="Cancel Subscription"
      className="max-w-[350px] rounded-lg md:max-w-[500px]"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleCancelSubscription)}>
          <div className="space-y-1 mb-10 mt-4">
            <TextField
              isMandatory={true}
              name="reason"
              control={form.control}
              label="Reason"
              placeholder="Reason for cancellation"
            />
          </div>

          <div className=" flex justify-center ml-1 gap-3">
            <LoadingButton
              isLoading={isLoading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              cancel
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default CancelSubscription;
