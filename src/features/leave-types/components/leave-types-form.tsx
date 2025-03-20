import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import React, { Fragment, useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import LoadingButton from '@/components/common/loading-button';
import { Checkbox } from '@/components/ui/checkbox';
import CustomDialog from '@/components/common/dialog';
import { useDialogStore, useLeaveTypeStore } from '@/stores';
import { create } from '@/http/generic-api';
import toast from 'react-hot-toast';
import { ILeaveType, ILeaveTypeForm } from '@/types/leave-management';

interface AddLeaveTypesProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  name: z.string().min(1,"Name is required"),
  isWFH: z.boolean(),
  isWithoutPay: z.boolean(),
  isAllowedOnNoLeaveDate: z.boolean(),
  isAllowedOnPastDate: z.boolean(),
  leaveAllowence: z.number(),
  salaryDeduction: z.number(),
});

export type LeaveTypes = z.TypeOf<typeof Schema>;

const LeaveTypesForm: React.FC<AddLeaveTypesProps> = ({ dialogKey, refetch }) => {
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { dialogs, onDialogChange } = useDialogStore();
  const { reset } = useLeaveTypeStore();
  const form = useForm<LeaveTypes>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name:"",
      isWFH:false,
      isWithoutPay:false,
      isAllowedOnNoLeaveDate:false,
      isAllowedOnPastDate:false,
      leaveAllowence:0,
      salaryDeduction:0,


    },
  });

  const submitHandler: SubmitHandler<LeaveTypes> = async (value) => {
    const payload: ILeaveTypeForm = {
      name: value?.name,
      isWFH: value?.isWFH,
      isWithoutPay: value?.isWithoutPay,
      isAllowedOnNoLeaveDate: value?.isAllowedOnNoLeaveDate,
      isAllowedOnPastDate: value?.isAllowedOnPastDate,
      multiplyingFactorForLeaveAllowance: value?.leaveAllowence,
      salaryDeductionMultiplier: value?.salaryDeduction,
    };

    try {
      setRequestLoading(true);
      await create<ILeaveTypeForm, ILeaveType>('leaveTypes', payload);
      if (refetch) refetch();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error('Error while add leave');
    } finally {
      setRequestLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      reset();
      form.reset();
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog title="Add Leave Type" className="max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)}>
          {/* name */}
          <div>
            <TextField
              formClass="w-full"
              type="text"
              name="name"
              control={form.control}
              label="Name"
              placeholder="eg.CL,EL"
            />
          </div>

          {/* multiplyingFactorForLeaveAllowance */}

          <div>
            <TextField
              formClass="w-full"
              type="number"
              name="leaveAllowence"
              control={form.control}
              label="Leave Allowence"
              placeholder="eg.12"
            />
          </div>

          {/* salaryDeductionMultiplier */}
          <div>
            <TextField
              formClass="w-full"
              type="number"
              name="salaryDeduction"
              control={form.control}
              label="Salry Decution Multiplier"
              placeholder="eg.12"
            />
          </div>

          <div className="grid md:grid-cols-2 grid-cols-1 gap-4  my-3">
            {/* WFH */}
            <div className="flex items-center gap-2 space-y-1">
              <label htmlFor="isWFH" className="text-xs text-gray-950">
                Is Work From Home
              </label>
              <Checkbox onCheckedChange={(checked: boolean) => form.setValue('isWFH', checked)} id="isWFH" />
            </div>

            {/* isWithoutPay */}
            <div className="flex items-center gap-2 space-y-1">
              <label htmlFor="isWithoutPay" className="text-xs text-gray-950">
                Is Without Pay
              </label>
              <Checkbox
                onCheckedChange={(checked: boolean) => form.setValue('isWithoutPay', checked)}
                id="isWithoutPay"
              />
            </div>

            {/* isAllowedOnNoLeaveDate */}
            <div className="flex items-center gap-2 space-y-1">
              <label htmlFor="noleave" className="text-xs text-gray-950">
                Is Allowed On No Leave Date
              </label>
              <Checkbox
                onCheckedChange={(checked: boolean) => form.setValue('isAllowedOnNoLeaveDate', checked)}
                id="noleave"
              />
            </div>

            {/* isAllowedOnPastDate */}
            <div className="flex items-center gap-2 space-y-1">
              <label htmlFor="pastleave" className="text-xs text-gray-950">
                Is Allowed On Past Date
              </label>
              <Checkbox
                onCheckedChange={(checked: boolean) => form.setValue('isAllowedOnPastDate', checked)}
                id="pastleave"
              />
            </div>
          </div>

          <div className="flex items-center justify-center">
            <LoadingButton
              isLoading={requestLoading}
              className="bg-orange-400  py-3 px-20 text-white font-bold rounded hover:bg-orange-400"
            >
              Submit
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default LeaveTypesForm;
