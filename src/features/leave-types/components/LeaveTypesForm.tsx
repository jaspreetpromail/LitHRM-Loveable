import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import React, { Fragment } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import LoadingButton from '@/components/common/loading-button';
import { Checkbox } from '@/components/ui/checkbox';

const Schema = z.object({
  name: z.string(),
  isWFH: z.boolean().default(false),
  isWithoutPay: z.boolean().default(false),
  isAllowedOnNoLeaveDate: z.boolean().default(false),
  isAllowedOnPastDate: z.boolean().default(false),
  leaveAllowence: z.number(),
  salaryDeduction: z.number(),
});

export type LeaveBalence = z.TypeOf<typeof Schema>;

const LeaveBalenceForm = () => {
  const form = useForm<LeaveBalence>({
    resolver: zodResolver(Schema),
    defaultValues: {},
  });

  const submitHandler: SubmitHandler<LeaveBalence> = (value) => {
    console.log('values is ', value);
  };

  return (
    <Fragment>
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
              placeholder="Enter name"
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
              placeholder=""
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
              placeholder=""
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

          <LoadingButton className="bg-orange-400  py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Submit
          </LoadingButton>
        </form>
      </Form>
    </Fragment>
  );
};

export default LeaveBalenceForm;
