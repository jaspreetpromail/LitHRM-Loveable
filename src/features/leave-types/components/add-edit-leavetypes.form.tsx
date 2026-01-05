import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import CheckboxField from '@/components/form/checkbox-field';
import CustomOptionsCheckboxField from '@/components/form/custom-checkbox-field';
import TextField from '@/components/form/text-field';

import { Form } from '@/components/ui/form';
import { create, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { ILeaveType, ILeaveTypeForm } from '@/types/leave-management';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddLeaveTypesProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  name: z.string().min(1, 'Name is required'),
  isWFH: z.boolean().default(false),
  isShort: z.boolean().default(false),
  isWithoutPay: z.boolean().default(false),
  isAllowedOnNoLeaveDate: z.boolean().default(false),
  isAllowedOnPastDate: z.boolean().default(false),
  isOncePerMonth: z.boolean().default(false),
  leaveAllowance: z.number().min(0, 'Leave allowance must be 0 or greater'),
  salaryDeduction: z.number().min(0, 'Salary deduction must be 0 or greater'),
  options: z.array(z.string()).optional(),
});

export type LeaveTypes = z.TypeOf<typeof Schema>;

const AddEditLeaveTypesForm: React.FC<AddLeaveTypesProps> = ({ dialogKey, refetch }) => {
  const user = useAuthStore((store) => store.user);
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const form = useForm<LeaveTypes>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      isWFH: false,
      isShort: false,
      isWithoutPay: false,
      isAllowedOnNoLeaveDate: false,
      isAllowedOnPastDate: false,
      isOncePerMonth: false,
      leaveAllowance: 0,
      salaryDeduction: 0,
      options: [],
    },
  });

  const submitHandler: SubmitHandler<LeaveTypes> = async (value) => {
    const payload: ILeaveTypeForm = {
      name: value?.name,
      isWFH: value?.isWFH,
      isShort: value?.isShort,
      isWithoutPay: value?.isWithoutPay,
      isAllowedOnNoLeaveDate: value?.isAllowedOnNoLeaveDate,
      isAllowedOnPastDate: value?.isAllowedOnPastDate,
      isOncePerMonth: value?.isOncePerMonth,
      multiplyingFactorForLeaveAllowance: value?.leaveAllowance,
      salaryDeductionMultiplier: value?.salaryDeduction,
      organization: user?.organization?.id as string,
      options: value.options as [],
    };

    try { 
      setRequestLoading(true);
      if (isEditTrue) {
        const res = await update<ILeaveTypeForm, ILeaveType>('leaveTypes', data?.id, payload);
        if (res) {
          if (refetch) refetch();
          onDialogChange(dialogKey, false);
        }
      } else {
        const r = await create<ILeaveTypeForm, ILeaveType>('leaveTypes', payload);
        if (r) {
          if (refetch) refetch();
          onDialogChange(dialogKey, false);
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setRequestLoading(false);
    }
  };

  useEffect(() => {
    if (isEditTrue) {
      const {
        isAllowedOnPastDate,
        isOncePerMonth,
        isAllowedOnNoLeaveDate,
        isWFH,
        isWithoutPay,
        salaryDeductionMultiplier,
        name,
        multiplyingFactorForLeaveAllowance,
        options,
      } = data;
      form.reset({
        name: name || '',
        isWFH: isWFH || false,
        isWithoutPay: isWithoutPay || false,
        isAllowedOnNoLeaveDate: isAllowedOnNoLeaveDate || false,
        isAllowedOnPastDate: isAllowedOnPastDate || false,
        isOncePerMonth: isOncePerMonth || false,
        leaveAllowance: multiplyingFactorForLeaveAllowance || 0,
        salaryDeduction: salaryDeductionMultiplier || 0,
        options: options || [],
      });
    }

    return () => {
      form.reset({
        name: '',
        isWFH: false,
        isWithoutPay: false,
        isAllowedOnNoLeaveDate: false,
        isAllowedOnPastDate: false,
        isOncePerMonth: false,
        leaveAllowance: 0,
        salaryDeduction: 0,
      });
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Leave Type' : 'Add Leave Type'}
      className="max-w-[500px]"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          {/* name */}

          <TextField
            formClass="w-full"
            type="text"
            name="name"
            isMandatory={true}
            control={form.control}
            label="Name"
            placeholder="eg.Casual Leave"
          />

          {/* multiplyingFactorForLeaveAllowance */}

          <TextField
            isMandatory={true}
            formClass="w-full"
            type="number"
            name="leaveAllowance"
            control={form.control}
            label="Leave Allowance"
            placeholder="eg.12"
          />

          {/* salaryDeductionMultiplier */}

          <TextField
            isMandatory={true}
            formClass="w-full"
            type="number"
            name="salaryDeduction"
            control={form.control}
            label="Salary Deduction Multiplier"
            placeholder="eg.12"
          />

          <div className="grid md:grid-cols-2 grid-cols-1 gap-4  my-3">
            <CheckboxField name="isWFH" label="Is Work From Home" control={form.control} />
            <CheckboxField name="isWithoutPay" label="Is Without Pay" control={form.control} />
            <CheckboxField name="isAllowedOnNoLeaveDate" label="Is Allowed On No Leave Date" control={form.control} />
            <CheckboxField name="isAllowedOnPastDate" label="Is Allowed On Past Date" control={form.control} />
            <CheckboxField name="isOncePerMonth" label=" Is Once per Month" control={form.control} />
          </div>

          <Typography variant="small" className="font-medium">
            Options
          </Typography>

          <div className="flex gap-5 items-center mt-2 mb-4">
            <CustomOptionsCheckboxField value="full" name="options" control={form.control} label="Full Day" />
            <CustomOptionsCheckboxField value="half" name="options" control={form.control} label="Half Day" />

            <CustomOptionsCheckboxField value="short" name="options" control={form.control} label="Short (2hrs)" />
          </div>

          <div className="flex items-center justify-center">
            <LoadingButton
              isLoading={requestLoading}
              className="bg-primary  py-3 px-20 text-white font-bold rounded hover:bg-primary"
            >
              {isEditTrue ? 'Update' : ' Submit'}
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditLeaveTypesForm;
