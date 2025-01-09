import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import LoadingButton from '@/components/common/loading-button';
import ImgVidUploader from '@/components/common/uploader';
import DateField from '@/components/form/date-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import SelectField from '@/components/form/select-field';
import { BLOOD_GROUP } from '@/constants/select-options';
import DateYearField from '@/components/common/date-year-picker';

const schema = z.object({
  imgUrl: z.string(),
  fullName: z.string().min(1, 'Full Name is required'),
  phone: z.string().min(10, 'Phone number is required').max(10, 'The phone number must be correct'),
  dob: z.union([z.string().min(1, 'Date of birth is required'), z.date()]),
  bloodGroup: z.string().min(1, 'Blood group is required'),
  address: z.string().min(1, 'Address is required'),
  email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
  authMethod: z.string(),
});

export type PersonalInformationInput = z.TypeOf<typeof schema>;

const PersonalInformation = () => {
  const [open, setOpen] = useState<boolean>(false);

  const { personalInfo, setFormData, completeStep } = useAddEmployeeFormStore();

  const form = useForm<PersonalInformationInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      imgUrl:
        personalInfo?.imgUrl ||
        'https://images.unsplash.com/photo-1506863530036-1efeddceb993?q=80&w=1944&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
      email: personalInfo?.email || '',
      phone: personalInfo?.phone || '',
      dob: personalInfo?.dob || '',
      bloodGroup: personalInfo?.bloodGroup || '',
      address: personalInfo?.address || '',
      fullName: personalInfo?.fullName || '',
      authMethod: 'email',
    },
  });

  const onSubmit: SubmitHandler<PersonalInformationInput> = async (values) => {
    setFormData({ personalInfo: values, currentStep: EmployeeFormSteps.OfficialInfo });
    completeStep(EmployeeFormSteps.PersonalInfo);
  };

  const patchUrl = (url: string) => {
    form.setValue('imgUrl', url);
  };

  const calculateTeen = () => {
    return new Date().getFullYear() - 18;
  };
  calculateTeen();
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className=" flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="border w-28 h-28 rounded-full relative">
              <img
                className="object-cover w-28 h-28 rounded-full object-top"
                src="/images/sidebar-inactive/Employees.svg"
              />
              <img className="top-1 right-1 absolute" src="/images/camera.svg" onClick={() => setOpen(true)} />
              {form.formState.errors.imgUrl && (
                <span className="text-red-500 text-xs">{form.formState.errors.imgUrl.message}</span>
              )}
              <ImgVidUploader openUpload={open} setOpenUpload={setOpen} setImgUrl={patchUrl} accept="image" />
            </div>
          </div>
          <div className="flex gap-4 w-full">
            <TextField
              formClass="w-full"
              name="fullName"
              control={form.control}
              label="Full Name"
              placeholder="Full name"
            />
            <TextField
              formClass="w-full"
              name="phone"
              type="number"
              control={form.control}
              label="Contact Number"
              placeholder="Contact number"
            />
          </div>
          <TextField formClass="w-full" name="email" control={form.control} label="Email" placeholder="Enter email" />
          <div className="flex gap-4 w-full">
            <DateYearField
              toYear={calculateTeen()}
              formClass="w-full"
              name="dob"
              control={form.control}
              label="Date Of Birth"
            />
            <SelectField
              name="bloodGroup"
              control={form.control}
              options={BLOOD_GROUP}
              label="Blood Group"
              placeholder="Blood group"
            />
          </div>
          <TextField formClass="w-full" name="address" control={form.control} label="Address" placeholder="Address" />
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

export default PersonalInformation;
