import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IRatingFactor } from '@/types/employee';
import { IAddFactor } from '@/types/rating-factor';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddFactorProps {
  dialogKey: string;
  fetchAgian: () => void;
}

const Schema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string(),
});

export type FactorDetailsInput = z.TypeOf<typeof Schema>;

const AddFactor: React.FC<AddFactorProps> = ({ dialogKey, fetchAgian }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const user = useAuthStore((s) => s.user);
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  
  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const onSubmit: SubmitHandler<FactorDetailsInput> = async (values) => {
  const payload = {
    ...values,
    description: values.description || 'No description provided',
    organization: user?.organization?.id as string,
  };

  setLoading(true);

  try {
    if (!hasPermission('ratingFactors', 'create')) {
        return;
      }
    const res = await create<IAddFactor, IRatingFactor>('ratingFactors', payload);
    if (res) {
      onDialogChange(dialogKey, false);
      fetchAgian();
      form.reset();
    }
  } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog dialogKey={dialogKey} className="max-w-[350px] md:max-w-[500px] rounded-md" title="Add Factor">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-4 mt-4">
            <div className=" w-full">
              <TextField name="name" control={form.control} type="text" placeholder="Factor" />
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

export default AddFactor;
