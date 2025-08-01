import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { PAYMENT_CYCLE } from '@/constants/select-options';
import { create, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useSalaryStructureStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ISalaryStructure } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditSalaryStructureProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  paymentCycle: z.string().default('-1'),
  name: z.string(),
});

interface IStructure {
  paymentCycle: string;
  name: string;
  organization: string;
}

export type SalaryStructureDetailsInput = z.TypeOf<typeof Schema>;

const AddEditSalaryStructure: React.FC<AddEditSalaryStructureProps> = ({ dialogKey, refetch }) => {
  const user = useAuthStore((s) => s.user);
  const [isLoading, setLoading] = useState(false);
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const { entities, setEntities } = useSalaryStructureStore();
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm<SalaryStructureDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      paymentCycle: '',
      name: '',
    },
  });

  const submitHandler: SubmitHandler<SalaryStructureDetailsInput> = async (value) => {
    const payload: IStructure = {
      paymentCycle: value?.paymentCycle || '',
      name: value?.name || '',
      organization: user?.organization?.id as string,
    };

    try {
      if (!hasPermission('salaryStructureTypes', 'update')) {
        return;
      }
      setLoading(true);
      if (isEditTrue) {
        const response = await update<IStructure, ISalaryStructure>('salaryStructureTypes', data?.id, payload);
        setLoading(false)
        if (response) {
          onDialogChange(dialogKey, false);
          form.reset();
          if (refetch) {
            refetch();
          }
          toast.success('Salary Structure updated successfully');
        }
      } else {
        if (!hasPermission('salaryStructureTypes', 'create')) {
        return;
      }
        setLoading(true)
        const response = await create<IStructure, ISalaryStructure>('salaryStructureTypes', payload);
        setLoading(false)
        if (response) {
          onDialogChange(dialogKey, false);
          if (refetch) {
            refetch();
          }
          form.reset();
        }
      }
    } catch (error) {
      toast.error('Unable to save Salary Structure');
    } finally {
      setLoading(false);
    }
  };

  const fillForm = (data: any) => {
    form.reset({
      name: data.name || '',
      paymentCycle: data?.paymentCycle || '',
    }); 
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset();
      fillForm([]);
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Salary Structure' : 'Add Salary Structure'}
      className="max-w-[350px] rounded-lg md:max-w-[500px]"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          {/* name */}
          <div className="space-y-2 mb-10 mt-4">
            <TextField
              name="name"
              isMandatory={true}
              control={form.control}
              type="text"
              label="Name"
              placeholder="Enter name"
            />
            <SelectField
              name="paymentCycle"
              control={form.control}
              options={PAYMENT_CYCLE}
              label="Payment Cycle"
              placeholder="Select Payment Cycle"
            />
          </div>

          <div className=" flex justify-center ml-1 gap-3">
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

export default AddEditSalaryStructure;
