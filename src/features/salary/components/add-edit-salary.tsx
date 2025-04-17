import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import MonthPicker from '@/components/common/month-picker';
import { Typography } from '@/components/common/typography';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { SALARY_STATUS } from '@/constants/select-options';
import { search } from '@/http/generic-api';
import { useDialogStore, useEmployeeStore, useSalaryStore } from '@/stores';
import { IEmployee } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditSalaryProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  employeeId: z.string().min(1, 'Employee is required'),
  paymentCycle: z.array(z.string().min(1, 'Payment Cycle is required')),
  fromDate: z.union([z.string().min(1, 'From date is required'), z.date()]),
  toDate: z.union([z.string().min(1, 'To date is required'), z.date()]),
  monthDays: z.number().gte(0, 'Month days is required'),
  workDays: z.number().gte(0, 'Work Days is required'),
  status: z.string().default('-1'),
  deductionAmount: z.number().gte(0, 'Deduction Amount is required'),
  netAmount: z.number().gte(0, 'Net Amount is required'),
});

export type LeaveTypes = z.TypeOf<typeof Schema>;

const AddEditSalary: React.FC<AddEditSalaryProps> = ({ dialogKey, refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [loading, setLoading] = useState(false);
  const { filters, setFilters } = useSalaryStore();
  const { entities, setEntities } = useEmployeeStore();

  const form = useForm<LeaveTypes>({
    resolver: zodResolver(Schema),
    defaultValues: {
      employeeId: '',
      paymentCycle: [],
      fromDate: '',
      toDate: '',
      monthDays: 0,
      workDays: 0,
      deductionAmount: 0,
      netAmount: 0,
    },
  });

  const submitHandler: SubmitHandler<LeaveTypes> = async (values) => {

    console.log(values)
    // const payload: ILeaveTypeForm = {
    //   name: value?.name,
    // };
    // try {
    //   setRequestLoading(true);
    //   if (isEditTrue) {
    //     await update<ILeaveTypeForm, ILeaveType>('leaveTypes', data?.id, payload);
    //   } else {
    //     await create<ILeaveTypeForm, ILeaveType>('leaveTypes', payload);
    //   }
    //   if (refetch) refetch();
    //   onDialogChange(dialogKey, false);
    // } catch (error) {
    //   toast.error('Error while add leave');
    // } finally {
    //   setRequestLoading(false);
    // }
  };

  const empOptions = entities.map((empl: IEmployee) => {
    return {
      label: empl.fullName,
      value: empl.id,
    };
  });

  const fetchEmployee = async () => {
    try {
      const response = await search<IEmployee>('profiles', { serverPaging: false, query: { status: 'active' } });
      if (response) setEntities(response);
    } catch (error) {
      toast.error('Error getting Employees ');
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, []);

  const onSelectChange = (value?: string) => {
    if (value) {
      setFilters({ ...filters, month: value });
    } else {
      setFilters({ ...filters, month: '' });
    }
  };

  useEffect(() => {
    if (isEditTrue) {
      const {
        isAllowedOnPastDate,
        isAllowedOnNoLeaveDate,
        isWFH,
        isWithoutPay,
        salaryDeductionMultiplier,
        name,
        multiplyingFactorForLeaveAllowance,
      } = data;
      form.reset({
        employeeId: name || '',
        // isWFH: isWFH || false,
        // isWithoutPay: isWithoutPay || false,
        // isAllowedOnNoLeaveDate: isAllowedOnNoLeaveDate || false,
        // isAllowedOnPastDate: isAllowedOnPastDate || false,
        // leaveAllowence: multiplyingFactorForLeaveAllowance || 0,
        // salaryDeduction: salaryDeductionMultiplier || 0,
      });
    }

    return () => {
      form.reset({
        employeeId: '',
        // O
      });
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
              name="employeeId"
              control={form.control}
              options={empOptions}
              label="Select Employee"
              placeholder="eg.Jhone"
            />
            <div>
              <Typography variant="small">Month</Typography>
              <MonthPicker
                className="w-full border border-gray-300 rounded-lg"
                full
                resetFields={() => onSelectChange('')}
                onSelect={(data) => onSelectChange(data)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <DateField
                disabled={!form.watch('employeeId')}
                isMandatory={true}
                formClass="w-full"
                name="fromDate"
                control={form.control}
                label="From"
              />
              <DateField
                disabled={!form.watch('employeeId')}
                isMandatory={true}
                formClass="w-full"
                name="toDate"
                control={form.control}
                label="To"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <TextField
                disabled={!form.watch('employeeId')}
                isMandatory={true}
                name="monthDays"
                control={form.control}
                type="number"
                label="Month Days"
                placeholder="Month Days"
                maxLength={2}
              />
              <TextField
                disabled={!form.watch('employeeId')}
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
                disabled={!form.watch('employeeId')}
                isMandatory={true}
                name="deductionAmount"
                control={form.control}
                type="number"
                label="Deduction Amount"
                placeholder="Deduction Amount"
                maxLength={10}
              />
              <TextField
                disabled={!form.watch('employeeId')}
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
              disabled={!form.watch('employeeId')}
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
