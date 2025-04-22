import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';

import { Typography } from '@/components/common/typography';

import DateField from '@/components/form/date-field';
import MonthPickerField from '@/components/form/month-picker';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import YearField from '@/components/form/year-field';
import { Form } from '@/components/ui/form';
import { SALARY_STATUS } from '@/constants/select-options';
import { create, search } from '@/http/generic-api';
import { useDialogStore, useEmployeeStore, useSalaryStore } from '@/stores';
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
  employee: string;
  fromDate: string | Date;
  toDate: string | Date;
  status: string;
  monthDays: number;
  workDays: number;
  deductionAmount: number;
  netAmount: number;
}

const Schema = z.object({
  employee: z.string().min(1, 'Employee is required'),
  fromDate: z.union([z.string().min(1, 'From date is required'), z.date()]),
  toDate: z.union([z.string().min(1, 'To date is required'), z.date()]),
  monthDays: z.number().gte(0, 'Month days is required'),
  workDays: z.number().gte(0, 'Work Days is required'),
  status: z.string().default('-1'),
  deductionAmount: z.number().gte(0, 'Deduction Amount is required'),
  netAmount: z.number().gte(0, 'Net Amount is required'),
  month: z.string().min(1, 'month is required'),
  year: z.number().gte(0, 'year is required'),
});

export type LeaveTypes = z.TypeOf<typeof Schema>;

const AddEditSalary: React.FC<AddEditSalaryProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [loading, setLoading] = useState(false);

  const { entities, setEntities } = useEmployeeStore();

  const form = useForm<LeaveTypes>({
    resolver: zodResolver(Schema),
    defaultValues: {
      employee: '',
      fromDate: '',
      month: '',
      toDate: '',
      monthDays: 0,
      workDays: 0,
      deductionAmount: 0,
      netAmount: 0,
      year: 0,
    },
  });

  const fetchEmployee = async () => {
    try {
      const response = await search<IEmployee>('profiles', { serverPaging: false, query: { status: 'active' } });
      if (response) setEntities(response);
    } catch (error) {
      toast.error('Error getting Employees ');
    }
  };

  const list = async () => {
    try {
      const response = await create<any, IList>(
        'salariescreate/salary',
        {
          month: form.watch('month'),
          year: form.watch('year'),
        },
        form.watch('employee'),
      );
      if (response) {
        const fieldsToUpdate = {
          fromDate: response?.from,
          toDate: response?.to,
          monthDays: response?.monthDays,
          workDays: response?.workDays,
          deductionAmount: response?.deductionAmount,
          netAmount: response?.netAmount,
        };

        Object.entries(fieldsToUpdate).forEach(([key, value]) => {
          form.setValue(key as keyof LeaveTypes, value);
        });
      }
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
    const payload = removeKey(values, ['month', 'year']);

    try {
      setLoading(true);
      const response = await create<IAddSalary, ISalary>('salaries', payload);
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
    fetchEmployee();
  }, []);

  useEffect(() => {
    if (form.watch('employee') && form.watch('month') && form.watch('year')) list();
  }, [form.watch('employee'), form.watch('month'), form.watch('year')]);

  useEffect(() => {
    return () => {
      form.reset();
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Salary' : 'Add Salary'}
      className="max-w-[350px] rounded-lg md:max-w-[500px]"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          {/* name */}
          <div className="space-y-1 mb-10 mt-4">
            <SelectField
              disabled={isEditTrue}
              isMandatory={true}
              name="employee"
              control={form.control}
              options={empOptions}
              label="Select Employee"
              placeholder="eg.Jhone"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <MonthPickerField name="month" full label="Month" control={form.control} />
              <YearField full name="year" label="Year" control={form.control} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <DateField
                disabled
                isMandatory={true}
                formClass="w-full"
                name="fromDate"
                control={form.control}
                label="From"
              />
              <DateField
                disabled
                isMandatory={true}
                formClass="w-full"
                name="toDate"
                control={form.control}
                label="To"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <TextField
                disabled
                isMandatory={true}
                name="monthDays"
                control={form.control}
                type="number"
                label="Month Days"
                placeholder="Month Days"
                maxLength={2}
              />
              <TextField
                disabled
                isMandatory={true}
                name="workDays"
                control={form.control}
                type="number"
                label="Work Days"
                placeholder="Work Days"
                maxLength={2}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <TextField
                disabled
                isMandatory={true}
                name="deductionAmount"
                control={form.control}
                type="number"
                label="Deduction Amount"
                placeholder="Deduction Amount"
                maxLength={10}
              />
              <TextField
                disabled
                isMandatory={true}
                name="netAmount"
                control={form.control}
                type="number"
                label="Net Amount"
                placeholder="Net Amount"
                maxLength={10}
              />
            </div>

            <SelectField
              name="status"
              control={form.control}
              options={SALARY_STATUS}
              label="Status"
              placeholder="Status"
            />
          </div>

          <div className=" flex justify-center ml-1 gap-3">
            <LoadingButton
              isLoading={loading}
              className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditSalary;
