import LoadingButton from '@/components/common/loading-button';
import SelectCustomField from '@/components/form/custom-select';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create, search } from '@/http/generic-api';
import { useDepartmentsStore, useDialogStore } from '@/stores';
import { IAddFactor, IRatingFactor } from '@/types/employee';
import { IDepartment } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddFactorProps {
  dialogKey: string;
  fetchAgian: () => void;
}

const Schema = z.object({
  name: z.string().min(1, "Name is required"),
  departmentId: z.string().min(1, "Description is required"),
});

export type FactorDetailsInput = z.TypeOf<typeof Schema>;

const AddFactor: React.FC<AddFactorProps> = ({ dialogKey, fetchAgian }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const { entities: department, pageNo, pageSize, filters, setEntities: setDepartment } = useDepartmentsStore();
  const departmentOptions = department.map((item) => ({ value: item?.id, label: item?.name }));

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      departmentId: '',
     
    },
  });

  const onSubmit: SubmitHandler<FactorDetailsInput> = async (values) => {
     

    await create<IAddFactor, IRatingFactor>('ratingFactors', values);
    onDialogChange(dialogKey, false);
    fetchAgian();
  };

 const fetchDepartment = async () => {
    try {
      const response = await search<IDepartment>('departments', {
        query: { ...filters },
      });
      if (response) {
        setDepartment(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  useEffect(() => {
    fetchDepartment();
  }, [pageNo, pageSize, filters]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-8">Add Factor</h2>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
            <div className=" w-full">
                <SelectCustomField
                  name="departmentId"
                  control={form.control}
                  options={departmentOptions}
                  placeholder="Department"
                />
              </div>
              <div className=" w-full">
                <TextField name="name" control={form.control} type="text" placeholder="Factor" />
              </div>
            </div>
            <div className=" flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
                Save
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddFactor;
