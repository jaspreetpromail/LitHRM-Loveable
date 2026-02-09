import DateYearField from '@/components/common/date-year-picker';
import LoadingButton from '@/components/common/loading-button';
import ImgVidUploader from '@/components/common/uploader/profile-uploader';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form } from '@/components/ui/form';
import { BLOOD_GROUP, HIGHEST_EDUCATION, MARITAL_STATUS } from '@/constants/select-options';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import { useParams } from 'react-router-dom';
import Uploader from '@/components/common/uploader/uploader';
import { Typography } from '@/components/common/typography';

const schema = z
  .object({
    imgUrl: z.string(),
    fullName: z.string().min(1, 'Full Name is required'),
    phone: z.union([
      z.string().length(10, 'Phone number must be exactly 10 digits'),
      z.number().refine((val) => val.toString().length === 10, {
        message: 'Phone number must be exactly 10 digits',
      }),
    ]),
    dob: z.union([z.string().min(1, 'Date of birth is required'), z.date()]),
    bloodGroup: z.string().min(1, 'Blood group is required'),
    address: z.string().min(1, 'Address is required'),
    permanentAddress: z.string().optional(),
    maritalStatus: z.string().optional(),
    emergencyContactName: z.string().min(1, 'Emergency Contact Name is required'),
    emergencyContactNumber: z.union([
      z.string().length(10, 'Emergency Contact Number must be exactly 10 digits'),
      z.number().refine((val) => val.toString().length === 10, {
        message: 'Emergency Contact Number must be exactly 10 digits',
      }),
    ]),
    highestEducation: z.string().optional(),
    email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
    authMethod: z.string(),
  })
  .refine((data) => data.phone !== data.emergencyContactNumber, {
    message: 'use different contacts',
    path: ['emergencyContactNumber'],
  });

export type PersonalInformationInput = z.TypeOf<typeof schema>;

const PersonalInformation = () => {
  const { id } = useParams();
  const [open, setOpen] = useState<boolean>(false);
  const [imgUrl, setImgUrl] = useState<string>('');
  const { personalInfo, setFormData, completeStep } = useAddEmployeeFormStore();
  const [sameAsCurrent, setSameAsCurrent] = useState(false);

  const form = useForm<PersonalInformationInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      imgUrl: personalInfo?.imgUrl || '',
      email: personalInfo?.email || '',
      phone: personalInfo?.phone || '',
      dob: personalInfo?.dob || '',
      bloodGroup: personalInfo?.bloodGroup || '',
      address: personalInfo?.address || '',
      permanentAddress: personalInfo?.permanentAddress || '',
      maritalStatus: personalInfo?.maritalStatus || '',
      emergencyContactName: personalInfo?.emergencyContactName || '',
      emergencyContactNumber: personalInfo?.emergencyContactNumber || '',
      highestEducation: personalInfo?.highestEducation,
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
    setImgUrl(url);
  };

  const calculateTeen = () => new Date().getFullYear() - 18;

  const handleSameAsCurrent = (checked: boolean) => {
    setSameAsCurrent(checked);

    if (checked) {
      const currentAddress = form.getValues('address');
      form.setValue('permanentAddress', currentAddress, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  useEffect(() => {
    const currentAddress = form.getValues('address');
    const permanentAddress = form.getValues('permanentAddress');

    if (currentAddress && permanentAddress && currentAddress === permanentAddress) {
      setSameAsCurrent(true);
    } else {
      setSameAsCurrent(false);
    }
  }, []);

  useEffect(() => {
    if (id) {
      completeStep(EmployeeFormSteps.OfficialInfo);
    }
  }, [id]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className=" flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4 mb-10">

          {/* <div className="flex justify-center">
            <div className="border w-28 h-28 rounded-full relative">
              <img
                className="object-cover w-28 h-28 rounded-full object-top cursor-pointer"
                src={imgUrl ? imgUrl : '/images/sidebar-inactive/Employees.svg'}
                onClick={() => setOpen(true)}
              />
              <img className="top-1 right-1 absolute cursor-pointer" src="/images/camera.svg" onClick={() => setOpen(true)} />
              {form.formState.errors.imgUrl && (
                <span className="text-red-500 text-xs">{form.formState.errors.imgUrl.message}</span>
              )}
              <Uploader
                openUpload={open}
                setOpenUpload={setOpen}
                setImgUrl={patchUrl}
                accept="image"
              />
            </div>
          </div> */}
          <Typography variant="h4">Personal Information</Typography>

          <div className="flex flex-col md:flex-row gap-4 w-full">
            <TextField
              isMandatory={true}
              formClass="w-full"
              name="fullName"
              lettersOnly={true}
              control={form.control}
              label="Full Name"
              placeholder="Full name"
            />
            <TextField
              isMandatory={true}
              formClass="w-full"
              name="phone"
              type="number"
              control={form.control}
              label="Contact Number"
              placeholder="contact number"
              maxLength={10}
            />
          </div>
          <TextField
            isMandatory={true}
            formClass="w-full"
            name="email"
            control={form.control}
            label="Email"
            placeholder="Enter email"
          />
          <div className="flex flex-col md:flex-row gap-4 w-full">
            <DateYearField
              isMandatory={true}
              maxYear={calculateTeen()}
              formClass="w-full"
              name="dob"
              control={form.control}
              label="Date Of Birth"
            />
            <SelectField
              isMandatory={true}
              name="bloodGroup"
              control={form.control}
              options={BLOOD_GROUP}
              label="Blood Group"
              placeholder="Blood group"
            />
          </div>
          <div className="flex flex-col md:flex-row gap-4 w-full">
            <TextField
              isMandatory={true}
              formClass="w-full"
              name="emergencyContactName"
              control={form.control}
              label="Emergency Contact Name"
              placeholder="Emergency Contact Name"
              lettersOnly={true}
              type="text"
              typeof=""
            />
            <TextField
              isMandatory={true}
              formClass="w-full"
              name="emergencyContactNumber"
              type="number"
              control={form.control}
              label="Emergency Contact Number"
              placeholder="Emergency contact number"
              maxLength={10}
            />
          </div>

          <SelectField
            isMandatory={true}
            name="maritalStatus"
            control={form.control}
            options={MARITAL_STATUS}
            label="Marital Status"
            placeholder="Select marital status"
          />

          <SelectField
            isMandatory={true}
            name="highestEducation"
            control={form.control}
            options={HIGHEST_EDUCATION}
            label="Highest Education"
            placeholder="Select highest education"
          />

          <TextField
            isMandatory={true}
            formClass="w-full"
            name="address"
            control={form.control}
            label="Address"
            placeholder="Address"
          />
          <div className="flex gap-4 items-center justify-between">
            <span className="text-xs">Permanent Address</span>
            <div className="flex items-center gap-2">
              <Checkbox id="sameAsCurrent" checked={sameAsCurrent} onCheckedChange={handleSameAsCurrent} />
              <label htmlFor="sameAsCurrent" className="text-xs text-gray-950">
                Same as Current Address
              </label>
            </div>
          </div>

          <TextField
            isMandatory={true}
            formClass="w-full"
            name="permanentAddress"
            control={form.control}
            placeholder="Permanent address"
          />
        </div>
        <div className="flex items-center justify-center">
          <LoadingButton className="bg-primary py-3 px-20 text-white font-bold rounded">
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default PersonalInformation;
