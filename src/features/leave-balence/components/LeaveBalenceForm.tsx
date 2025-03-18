import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import React, { Fragment } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import LoadingButton from '@/components/common/loading-button';

const Schema = z.object({
  name: z.string(),
  isWFH: z.boolean().default(false),
  isWithoutPay: z.boolean().default(false),
  isAllowedOnNoLeaveDate: z.boolean().default(false),
  isAllowedOnPastDate: z.boolean().default(false),
  leaveAllowence: z.number().default(0),
  salaryDeduction: z.number(),
});

export type LeaveBalence = z.TypeOf<typeof Schema>;

const LeaveBalenceForm = () => {
  const form = useForm<LeaveBalence>({
    resolver: zodResolver(Schema),
    defaultValues:{
        name:"",

    }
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
          {/* WFH */}

          <div>
            <label htmlFor="isWFH"> Is Work From Home</label>
            <input type="checkbox" {...form.register('isWFH')} id="isWFH" />
          </div>

          {/* isWithoutPay */}

          <div>
            <label htmlFor="isWithoutPay"> Is Without Pay</label>
            <input type="checkbox" {...form.register('isWithoutPay')} id="isWithoutPay" />
          </div>

          {/* isAllowedOnNoLeaveDate */}

          <div>
            <label htmlFor="noleave"> Is Allowed On No Leave Date</label>
            <input type="checkbox" {...form.register('isAllowedOnNoLeaveDate')} id="noleave" />
          </div>

          {/* isAllowedOnPastDate */}

          <div>
            <label htmlFor="pastleave"> Is Allowed On Past Date</label>
            <input type="checkbox" {...form.register('isAllowedOnPastDate')} id="pastleave" />
          </div>

          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Submit
          </LoadingButton>
        </form>
      </Form>
    </Fragment>
  );
};

export default LeaveBalenceForm;
