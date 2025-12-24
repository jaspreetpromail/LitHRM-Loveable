import LoadingButton from '@/components/common/loading-button';
import SelectCustomField from '@/components/form/custom-select';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create, search } from '@/http/generic-api';
import { useAuthStore, useDepartmentsStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IDepartment } from '@/types/department';
import { IAddDesignation, IDesignation } from '@/types/designation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddDesignationProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string().min(1, { message: 'Designation name is required' }),
  departmentId: z.string().min(1, { message: 'Department is required' }),
});

export type DesignationDetailsInput = z.TypeOf<typeof Schema>;

const AddDesignation: React.FC<AddDesignationProps> = ({ dialogKey, fetchAgain }) => {
  const user = useAuthStore((store) => store.user);
  const { dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);
  const { entities: department, pageNo, pageSize, filters, setEntities: setDepartment } = useDepartmentsStore();
  const { hasPermission } = useUserPermissionsStore();
  const departmentOptions = department.map((item) => ({ value: item?.id, label: item?.name }));

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      departmentId: '',
    },
  });

  const onSubmit: SubmitHandler<DesignationDetailsInput> = async (values) => {
    const payload = { ...values, organization: user?.organization?.id as string };
    try {
      if (!hasPermission('designations', 'create')) {
        return;
      }
      setLoading(true);
      const response = await create<IAddDesignation, IDesignation>('designations', payload);

      if (response) {
        onDialogChange(dialogKey, false);
        form.reset();
        fetchAgain();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartment = async () => {
    try {
       if (!hasPermission('departments', 'search')) {
        return;
      }
      const response = await search<IDepartment>('departments', {
        query: { ...filters },
      });
      if (response) {
        setDepartment(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    fetchDepartment();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[350px] md:max-w-[500px] rounded-md">
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-4">Add Designation</h2>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className="w-full">
                <SelectCustomField
                  name="departmentId"
                  control={form.control}
                  options={departmentOptions}
                  placeholder="Department"
                />
              </div>
              <div className=" w-full">
                <TextField name="name" control={form.control} type="text" placeholder="Designation" />
              </div>
            </div>
            <div className=" flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton
                isLoading={loading}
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

export default AddDesignation;
