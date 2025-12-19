import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectField from '@/components/form/select-field';
import { Form } from '@/components/ui/form';
import { updateBulk } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';


interface UpdateExpensesProps {
  dialogKey: string;
  refetch: () => void;
    clear:()=>void;
}

const expensessOptions = [
  { label: 'Paid', value: 'paid' },
  { label: 'Reviewed', value: 'reviewed' },
  { label: 'Draft', value: 'draft' },
];

const Schema = z.object({
  status: z.string().min(1, 'Status is required '),
});

export type UpdateExpenses = z.TypeOf<typeof Schema>;

const BulkUpdateExpenses: React.FC<UpdateExpensesProps> = ({ dialogKey, refetch ,clear}) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const form = useForm<UpdateExpenses>({
    resolver: zodResolver(Schema),
    defaultValues: {
      status: '',
    },
  });

  const submitHandler: SubmitHandler<UpdateExpenses> = async (values) => {
    const payload = {
      ...values,
      ids: data.Ids,
    };

    try {
      setLoading(true);
      const response = await updateBulk('/expenses/update/status', payload);
      if (response) {
        refetch();
          clear()
        onDialogChange(dialogKey, false);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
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
    <CustomDialog title="Update expenses" className="max-w-[350px] rounded-lg md:max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          {/* name */}
          <Typography className="mt-2 mb-5" variant="body-small">
            Are you sure you want to update the status of the selected expenses?
          </Typography>

          <SelectField placeholder="Select status" name="status" options={expensessOptions} control={form.control} />
          <div className=" flex justify-center ml-1 gap-3">
            <LoadingButton
              isLoading={isLoading}
              className="bg-primary py-2 px-8 mt-5 text-white font-bold rounded hover:bg-primary"
            >
              Update
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default BulkUpdateExpenses;
