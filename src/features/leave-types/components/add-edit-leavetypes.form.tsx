import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { create, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { ILeaveType, ILeaveTypeForm } from '@/types/leave-management';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddLeaveTypesProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  name: z.string().min(1, 'Name is required'),
  isWFH: z.boolean(),
  isShort: z.boolean(),
  isWithoutPay: z.boolean(),
  isAllowedOnNoLeaveDate: z.boolean(),
  isAllowedOnPastDate: z.boolean(),
  leaveAllowence: z.number(),
  salaryDeduction: z.number(),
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
      leaveAllowence: 0,
      salaryDeduction: 0,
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
      multiplyingFactorForLeaveAllowance: value?.leaveAllowence,
      salaryDeductionMultiplier: value?.salaryDeduction,
      organization: user?.id as string,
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
      toast.error('Error while add leave');
    } finally {
      setRequestLoading(false);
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
        name: name || '',
        isWFH: isWFH || false,
        isWithoutPay: isWithoutPay || false,
        isAllowedOnNoLeaveDate: isAllowedOnNoLeaveDate || false,
        isAllowedOnPastDate: isAllowedOnPastDate || false,
        leaveAllowence: multiplyingFactorForLeaveAllowance || 0,
        salaryDeduction: salaryDeductionMultiplier || 0,
      });
    }

    return () => {
      form.reset({
        name: '',
        isWFH: false,
        isWithoutPay: false,
        isAllowedOnNoLeaveDate: false,
        isAllowedOnPastDate: false,
        leaveAllowence: 0,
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

          <div>
            <TextField
              isMandatory={true}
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
              isMandatory={true}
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
              <Controller
                name="isWFH"
                control={form.control}
                render={({ field }) => <Checkbox checked={field?.value} onCheckedChange={field?.onChange} id="isWFH" />}
              />
            </div>

            {/* isWithoutPay */}
            <div className="flex items-center gap-2 space-y-1">
              <label htmlFor="isWithoutPay" className="text-xs text-gray-950">
                Is Without Pay
              </label>
              <Controller
                name="isWithoutPay"
                control={form.control}
                render={({ field }) => (
                  <Checkbox checked={field?.value} onCheckedChange={field?.onChange} id="isWithoutPay" />
                )}
              />
            </div>

            {/* isAllowedOnNoLeaveDate */}
            <div className="flex items-center gap-2 space-y-1">
              <label htmlFor="noleave" className="text-xs text-gray-950">
                Is Allowed On No Leave Date
              </label>
              <Controller
                name="isAllowedOnNoLeaveDate"
                control={form.control}
                render={({ field }) => (
                  <Checkbox checked={field?.value} onCheckedChange={field?.onChange} id="isAllowedOnNoLeaveDate" />
                )}
              />
            </div>

            {/* isAllowedOnPastDate */}
            <div className="flex items-center gap-2 space-y-1">
              <label htmlFor="pastleave" className="text-xs text-gray-950">
                Is Allowed On Past Date
              </label>
              <Controller
                name="isAllowedOnPastDate"
                control={form.control}
                render={({ field }) => (
                  <Checkbox checked={field?.value} onCheckedChange={field?.onChange} id="isAllowedOnPastDate" />
                )}
              />
            </div>
            <div className="flex items-center gap-2 space-y-1">
              <label htmlFor="isShort" className="text-xs text-gray-950">
                Is Short Leave
              </label>
              <Controller
                name="isShort"
                control={form.control}
                render={({ field }) => (
                  <Checkbox checked={field?.value} onCheckedChange={field?.onChange} id="isShort" />
                )}
              />
            </div>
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
