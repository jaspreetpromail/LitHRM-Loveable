import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IDepartment, IEditDepartment } from '@/types/department';
import { zodResolver } from '@hookform/resolvers/zod';
import { DialogTitle } from '@radix-ui/react-dialog';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface EditDepartmentProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string(),
});

export type DepartmentDetailsInput = z.TypeOf<typeof Schema>;

const EditDepartment: React.FC<EditDepartmentProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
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
      name: values.name,
    };

    const id = data.id;

    try {
       if (!hasPermission('departments', 'update')) {
      return;
    }
      setLoading(true);
      await update<IEditDepartment, IDepartment>('departments', id, payload);
      onDialogChange('editDepartment', false);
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
  }, [data]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-[#36393c] mb-8">Edit Department</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className=" w-full">
                <TextField name="name" control={form.control} type="text" placeholder="Edit department" />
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
      </DialogContent>
    </Dialog>
  );
};

export default EditDepartment;
