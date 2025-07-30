import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import MonthPickerField from '@/components/form/month-picker';
import SelectField from '@/components/form/select-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import YearField from '@/components/form/year-field';
import { Form } from '@/components/ui/form';
import { SALARY_STATUS } from '@/constants/select-options';
import { create, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useEmployeeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee } from '@/types/employee';
import { ISalary } from '@/types/salary';
import { removeKey } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditSalaryProps {
  dialogKey: string;
  refetch: () => void;
}
interface IList {
  from: string;
  to: string;
  monthDays: number;
  workDays: number;
  deductionAmount: number;
  netAmount: number;
}
interface IAddSalary {
  profileIds: string[];
  month: string;
  year: number;
  organization?: string;
}

const Schema = z.object({
  profileIds: z.array(z.string()),
  month: z.string().min(1, 'month is required'),
  year: z.number().gte(0, 'year is required'),
});

export type LeaveTypes = z.TypeOf<typeof Schema>;

const AddEditSalary: React.FC<AddEditSalaryProps> = ({ dialogKey, refetch }) => {
  const user = useAuthStore((s) => s.user);
  const { dialogs, onDialogChange, data } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const { entities, setEntities } = useEmployeeStore();

  const form = useForm<LeaveTypes>({
    resolver: zodResolver(Schema),
    defaultValues: {
      profileIds: [],
      month: '',
      year: 0,
    },
  });

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      const response = await search<IEmployee>('profiles', { serverPaging: false, query: { status: 'active' } });
      setLoading(false);
      if (response) setEntities(response);
    } catch (error) {
      toast.error('Error getting Employees ');
    }
  };

  const empOptions = entities?.map((emp: IEmployee) => {
    return {
      label: emp?.fullName,
      value: emp?.id,
    };
  });

  const submitHandler: SubmitHandler<LeaveTypes> = async (values) => {
    const payload = {
      ...values,
      organization: user?.organization?.id as string,
    };

    try {
      setLoading(true);
      const response = await create<IAddSalary, any>('salaries/generate/multiple', payload);
      if (response) {
        refetch();
        onDialogChange(dialogKey, false);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasPermission('profile', 'search')) {
      fetchEmployee();
    }
  }, []);

  useEffect(() => {
    return () => {
      form.reset();
      refetch();
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Salary' : 'Generate Salary'}
      className="max-w-[350px] rounded-lg md:max-w-[500px]"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          {/* name */}
          <div className="space-y-1 mb-10 mt-4">
            <MultiSelectTags
              isMandatory={true}
              name="profileIds"
              control={form.control}
              items={empOptions}
              label="Select Employee"
              placeholder="eg.Jhone"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <MonthPickerField name="month" full label="Month" control={form.control} />
              <YearField full name="year" label="Year" control={form.control} />
            </div>
          </div>

          <div className=" flex justify-center ml-1 gap-3">
            <LoadingButton
              isLoading={isLoading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              Generate
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditSalary;
