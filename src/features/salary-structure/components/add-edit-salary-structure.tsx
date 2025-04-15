import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { PAYMENT_CYCLE } from '@/constants/select-options';
import { create, update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { ILeaveType, ILeaveTypeForm } from '@/types/leave-management';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditSalaryStructureProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  name: z.string().min(1, 'Name is required'),
  paymentCycle: z.array(z.string().min(1, 'Payment Cycle is required')),
});

export type LeaveTypes = z.TypeOf<typeof Schema>;

const AddEditSalaryStructure: React.FC<AddEditSalaryStructureProps> = ({ dialogKey, refetch }) => {
  const [requestLoading, setRequestLoading] = useState<boolean>(false);
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [loading, setLoading] = useState(false);

  const form = useForm<LeaveTypes>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      paymentCycle: [],
    },
  });

  const submitHandler: SubmitHandler<LeaveTypes> = async (value) => {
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
        name: '',
        // O
      });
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
              formClass="w-full"
              type="text"
              name="name"
              isMandatory={true}
              control={form.control}
              label="Name"
              placeholder="eg.Casual Leave"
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

export default AddEditSalaryStructure;
