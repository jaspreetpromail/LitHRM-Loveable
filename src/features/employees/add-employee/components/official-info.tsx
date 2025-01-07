import LoadingButton from '@/components/common/loading-button';
import ImgVidUploader from '@/components/common/uploader';
import DateField from '@/components/form/date-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ReactNode, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useFormStore } from './user-create.store';
import { Button } from '@/components/ui/button';
import SelectField from '@/components/form/select-field';

const schema = z.object({
  employeeType: z.string().min(1, 'Employee Type is required'),
  dateOfJoining: z.union([z.string().min(1, 'Date Of Joining is required'), z.date()]),
  employeeCode: z.string().min(1, 'Employee Code is required'),
  designation: z.string().min(1, 'Designation is required'),
  department: z.string().min(1, 'Department is required.'),
});

export type UserInput = z.TypeOf<typeof schema>;

const OfficialInfo = () => {
  const { setFormData } = useFormStore();

  const form = useForm<UserInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeType: '',
      dateOfJoining: '',
      employeeCode: '',
      designation: '',
      department: '',
    },
  });

  const onSubmit: SubmitHandler<UserInput> = async (values) => {
    // const response = await create<UserInput, AuthModel>('users', values);
    setFormData({ officialInfo: values, step: 'taxInfo' });
  };

  const selectOption = [
    { value: 'internal', label: 'Intern' },
    { value: 'fullTime', label: 'Full Time' },
  ];

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full" noValidate>
        <div className="grid grid-cols-2 gap-4 w-full">
          <SelectField
            options={selectOption}
            name="employeeType"
            control={form.control}
            label="Employee Type"
            placeholder="Employee Type"
          />
          <TextField
            formClass="w-full"
            name="employeeCode"
            control={form.control}
            label="Employee Code"
            placeholder="Employee Code"
          />
        </div>
        <div className="grid grid-cols-2 gap-4 w-full">
          <TextField
            formClass="w-full"
            name="designation"
            control={form.control}
            label="Designation"
            placeholder="Designation"
          />
          <TextField
            formClass="w-full"
            name="department"
            control={form.control}
            label="Department"
            placeholder="Department"
          />
        </div>
        <div className="grid grid-cols-2 gap-4 w-full">
          <DateField formClass="w-full" name="dateOfJoining" control={form.control} label="Date of Joining" />
        </div>

        <div className="flex items-center justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default OfficialInfo;
