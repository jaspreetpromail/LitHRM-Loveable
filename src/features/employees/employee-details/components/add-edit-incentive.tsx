import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { ICreateIncentive, IIncentive } from '@/types/incentive';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditIncentiveProps {
  dialogKey: string;
  refetch: () => void;
}

const Schema = z.object({
  date: z.union([z.string().min(1, 'Date is required'), z.date()]),
  incentive: z.number().min(1, 'incentive is required'),
});

export type IncentiveInput = z.TypeOf<typeof Schema>;

const AddEditIncentive: React.FC<AddEditIncentiveProps> = ({ dialogKey, refetch }) => {
  const [loading, setLoading] = useState(false);
  const { dialogs, onDialogChange, data } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0;
      const { hasPermission } = useUserPermissionsStore();
  const form = useForm<IncentiveInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      date: '',
      incentive: 0,
    },
  });

  const submitHandler: SubmitHandler<IncentiveInput> = async (values) => {
    try {
       if (!hasPermission('incentives', 'create')) {
        return;
      }
      setLoading(true);
      const payload: ICreateIncentive = {
        employee: data?.id ?? '',
        ...values,
      };
      const response = await create<ICreateIncentive, IIncentive>('incentives', payload);
      if (response) {
        onDialogChange(dialogKey, false);
        form.reset();
        refetch();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Incentive' : 'Add Incentive'}
      className="max-w-[500px] rounded-lg"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          <div className="space-y-2 mb-4 mt-4">
            <div className="grid grid-cols-1">
              <DateField isMandatory={true} formClass="w-full" name="date" control={form.control} label="Date" />
              <TextField
                isMandatory={true}
                formClass="w-full"
                type="number"
                name="incentive"
                control={form.control}
                label="Amount"
                placeholder="Amount"
              />
            </div>
          </div>

          <div className="flex justify-center ml-1 gap-3">
            <LoadingButton
              isLoading={loading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditIncentive;
