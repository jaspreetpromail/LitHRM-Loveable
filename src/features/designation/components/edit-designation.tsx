import LoadingButton from '@/components/common/loading-button';
import SelectCustomField from '@/components/form/custom-select';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { search, update } from '@/http/generic-api';
import { useDepartmentsStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IDepartment } from '@/types/department';
import { IDesignation, IEditDesignation } from '@/types/designation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface EditDesignationProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string(),
  department: z.string().min(1, { message: 'Department is required' }),
});

export type DesignationDetailsInput = z.TypeOf<typeof Schema>;

const EditDesignation: React.FC<EditDesignationProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const { entities: department, pageNo, pageSize, filters, setEntities: setDepartment } = useDepartmentsStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const departmentOptions = department?.length
    ? department.map((item) => ({ value: item?.id, label: item?.name }))
    : [];

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: data?.name || '',
      department: data?.department?.id || '',
    },
  });

  const onSubmit: SubmitHandler<DesignationDetailsInput> = async (values) => {
    const id = data?.id;
    const payload = {
      name: values.name,
      department: values.department,
    };

    try {
      if (!hasPermission('designations', 'update')) {
        return;
      }
      setLoading(true);
      await update<IEditDesignation, IDesignation>('designations', id, payload);
      onDialogChange(dialogKey, false);
      fetchAgain();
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
      setLoading(true);
      const response = await search<IDepartment>('departments', {
        query: { ...filters },
      });
      setLoading(false);
      if (response) {
        setDepartment(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    if (data) {
      fetchDepartment();
      if (departmentOptions) {
        form.reset({
          name: data.name || '',
          department: data.department?.id || '',
        });
      }
    }
  }, [data]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[350px] md:max-w-[500px] rounded-md">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-[#36393c] mb-4">Edit Designation</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className=" w-full">
                <SelectCustomField
                  name="department"
                  control={form.control}
                  options={departmentOptions}
                  placeholder="Department"
                />
              </div>
              <div className=" w-full">
                <TextField name="name" control={form.control} type="text" placeholder="Edit designation" />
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

export default EditDesignation;
