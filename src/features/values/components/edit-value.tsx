import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { VALUE_OPTIONS } from '@/constants/select-options';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEditValue, IValue } from '@/types/value';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface EditValueProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  ratingName: z.string(),
  ratingValue: z.union([z.number(), z.string()]),
});

export type ValueDetailsInput = z.TypeOf<typeof Schema>;

const EditValue: React.FC<EditValueProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      ratingName: data?.ratingName || '',
      ratingValue: data?.ratingValue !== undefined && data?.ratingValue !== null ? String(data.ratingValue) : '',
    },
  });

  const onSubmit: SubmitHandler<ValueDetailsInput> = async (values) => {
    const payload = {
      id: data?.id as number,
      ...values,
      ratingValue: parseInt(values?.ratingValue as string, 10),
    };

    const id = data?.id;
    setLoading(true);

    try {
      if (!hasPermission('ratingValues', 'update')) {
        return;
      }
      await update<IEditValue, IValue>('ratingValues', id, payload);
      onDialogChange(dialogKey, false);
      fetchAgain();
      form.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (data) {
      form.setValue('ratingName', data.ratingName);
      form.setValue('ratingValue', data.ratingValue !== undefined && data.ratingValue !== null ? String(data.ratingValue) : '');
    }
  }, [data]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[350px] md:max-w-[500px] rounded-md">
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-8">Edit Value</h2>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="flex flex-col md:flex-row gap-4 w-full">
              <div className="w-full">
                <TextField name="ratingName" control={form.control} type="text" placeholder="Rating name" />
              </div>
              <div className="w-full">
                {/* <TextField name="ratingValue" control={form.control} type="number" placeholder="Rating value" /> */}
                <SelectField
                  isMandatory={true}
                  name="ratingValue"
                  control={form.control}
                  options={VALUE_OPTIONS}
                  placeholder="Value"
                />
              </div>
            </div>
            <div className=" flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary" isLoading={isLoading}>
                Save
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditValue;
