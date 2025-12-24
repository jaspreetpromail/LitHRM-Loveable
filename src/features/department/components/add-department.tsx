import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IAddDepartment, IDepartment } from '@/types/department';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddDepartmentProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string(),
});

export type DepartmentDetailsInput = z.TypeOf<typeof Schema>;

const AddDepartment: React.FC<AddDepartmentProps> = ({ dialogKey, fetchAgain }) => {
  const user = useAuthStore((store) => store.user);
  const { dialogs, onDialogChange } = useDialogStore();
    const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
    },
  });

  const onSubmit: SubmitHandler<DepartmentDetailsInput> = async (values) => {
    const payload = {
      ...values,
      organization: user?.organization?.id as string,
    };

    try {
       if (!hasPermission('departments', 'create')) {
        return;
      }
      setLoading(true);
      const response = await create<IAddDepartment, IDepartment>('departments', payload);
      if (response) {
        onDialogChange(dialogKey, false);
        fetchAgain();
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
    <CustomDialog className="md:max-w-[500px] max-w-[360px] rounded-md" dialogKey={dialogKey} title="Add Department">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-4">
            <div className=" w-full mt-4">
              <TextField name="name" control={form.control} type="text" placeholder="Add Department" />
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

export default AddDepartment;
