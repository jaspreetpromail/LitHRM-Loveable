import { Fragment, useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import LoadingButton from '@/components/common/loading-button';
import ImgVidUploader from '@/components/common/uploader';
import DateField from '@/components/form/date-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { search } from '@/http/generic-api';
import { useRolesStore } from '@/stores';
import { IRole } from '@/types/roles';

const schema = z.object({
  imgUrl: z.string().min(1, 'Img url is required'),
  fullName: z.string().min(1, 'Full Name is required'),
  phone: z.string().min(10, 'Phone number is required'),
  dateOfBirth: z.union([z.string().min(1, 'Date of birth is required'), z.date()]),
  bloodGroup: z.string().min(1, 'Blood group is required'),
  address: z.string().min(1, 'Address is required'),
  email: z.string().min(1, 'Email is required.').email('Email is invalid.'),
});

export type UserInput = z.TypeOf<typeof schema>;

const AddEmployee = () => {
  const [open, setOpen] = useState<boolean>(false);
  const { entities, setEntities } = useRolesStore();
  console.log(entities);

  const fetchRoles = async () => {
    const response = await search<IRole>('roles', { serverPaging: false });
    if (response) setEntities(response);
  };

  const form = useForm<UserInput>({
    resolver: zodResolver(schema),
    defaultValues: { imgUrl: '', email: '', phone: '', dateOfBirth: '', bloodGroup: '', address: '', fullName: '' },
  });

  const onSubmit: SubmitHandler<UserInput> = async (values) => {
    console.log(values);
  };

  const patchUrl = (url: string) => {
    form.setValue('imgUrl', url);
  }

  useEffect(() => {
    fetchRoles();
  }, []);

  return (
    <Fragment>
      <Header>
        <div className='flex'>
          <div>Hello</div>
          <HeaderPageTitle>Employees</HeaderPageTitle>
        </div>
      </Header>

      <div className="h-6"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 p-4">
        <div className="col-span-2 px-14">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full" noValidate>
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
                  control={form.control}
                  label="Contact Number"
                  placeholder="Contact number"
                />
              </div>
              <TextField
                formClass="w-full"
                name="email"
                control={form.control}
                label="Email"
                placeholder="Enter email"
              />
              <div className="flex gap-4 w-full">
                <DateField formClass="w-full" name="dateOfBirth" control={form.control} label="Date Of Birth" />
                <TextField
                  formClass="w-full"
                  name="bloodGroup"
                  control={form.control}
                  label="Blood Group"
                  placeholder="Blood group"
                />
              </div>
              <TextField
                formClass="w-full"
                name="address"
                control={form.control}
                label="Address"
                placeholder="Address"
              />

              <div className="flex items-center justify-center">
                <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
                  Continue
                </LoadingButton>
              </div>
            </form>
          </Form>
        </div>
        <div>5</div>
      </div>
    </Fragment>
  );
};

export default AddEmployee;
