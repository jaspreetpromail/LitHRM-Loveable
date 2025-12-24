import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEditFactor, IRatingFactor } from '@/types/rating-factor';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface EditFactorProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string(),
});

export type FactorDetailsInput = z.TypeOf<typeof Schema>;

const EditFactor: React.FC<EditFactorProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  
  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: data?.name || '',
    },
  });

  const onSubmit: SubmitHandler<FactorDetailsInput> = async (values) => {
    const payload = {
      name: values.name,
    };

  setLoading(true);
  try {
     if (!hasPermission('ratingFactors', 'update')) {
        return;
      }
    await update<IEditFactor, IRatingFactor>('ratingFactors', data.id, payload);
    onDialogChange(dialogKey, false);
    fetchAgain();
  } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    if (data) {
      form.setValue('name', data.name);
    }
  }, [data, form]);

  return (
    <CustomDialog dialogKey={dialogKey} className="max-w-[350px] md:max-w-[500px] rounded-md" title="Edit Factor">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-4 mt-4">
            <div className=" w-full">
              <TextField name="name" control={form.control} type="text" placeholder="Edit factor" />
            </div>
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-4">
            <LoadingButton
              isLoading={isLoading}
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

export default EditFactor;
