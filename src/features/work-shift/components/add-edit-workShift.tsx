import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectField from '@/components/form/select-field';
import { Form } from '@/components/ui/form';
import { useActionStore } from '@/features/leaves/components/toggle-store';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddEditWorkShiftProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  name: z.string(),
  shifts: z.object({
    monday: z.string(),
    tuesday: z.string(),
    wednesday: z.string(),
    thursday: z.string(),
    friday: z.string(),
    saturday: z.string(),
    sunday: z.string(),
  }),
});

export type WorkShiftDetailsInput = z.TypeOf<typeof Schema>;

const AddEditWorkShift: React.FC<AddEditWorkShiftProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { action, setAction } = useActionStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: data?.name || '',
      shifts: data?.shifts || {
        monday: '',
        tuesday: '',
        wednesday: '',
        thursday: '',
        friday: '',
        saturday: '',
        sunday: '',
      },
    },
  });

  const title = data ? 'Edit Work Shift' : 'Add Work Shift';

  const departmentOptions = [
    { label: 'Engineering', value: 'engineering' },
    { label: 'HR', value: 'hr' },
    { label: 'Finance', value: 'Finance' },
  ];

  const shiftOptions = [
    { label: 'Full Day', value: 'Full Day' },
    { label: 'Half Day', value: 'Half Day' },
    { label: 'Holiday', value: 'Holiday' },
    { label: 'Weekend', value: 'Weekend' },
  ];

  const onSubmit: SubmitHandler<WorkShiftDetailsInput> = async (values) => {
    console.log(values);
    // try {
    //   setLoading(true);
    //   await create<IAddDepartment, IDepartment>('departments', payload);
    //   onDialogChange('addDepartment', false);
    //   fetchAgain();
    // } catch (error) {
    //   toast.error('Unable to add department');
    // } finally {
    //   setLoading(false);
    // }
  };

  //    useEffect(()=>{
  //       return ()=> form.reset()
  //     },[dialogs[dialogKey]])

  const handleSameAsCurrent = () => {};

  return (
    <CustomDialog title={title} className="max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-4">
            <div className="mt-2">
              <SelectField
                isMandatory={true}
                name="name"
                options={departmentOptions}
                control={form.control}
                label="Department Name"
                placeholder="Select Department"
              />
              <div className="flex justify-between items-center mt-2">
                <div className="items-center">
                  <Typography variant="table" className="font-semibold">
                    Monday
                  </Typography>
                </div>
                <div className="w-[50%]">
                  <SelectField
                    isMandatory={true}
                    name={`shifts.monday`}
                    options={shiftOptions}
                    control={form.control}
                    placeholder="Select Shift"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div className="items-center">
                  <Typography variant="table" className="font-semibold">
                    Tuesday
                  </Typography>
                </div>
                <div className="w-[50%]">
                  <SelectField
                    isMandatory={true}
                    name={`shifts.tuesday`}
                    options={shiftOptions}
                    control={form.control}
                    placeholder="Select Shift"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div className="items-center">
                  <Typography variant="table" className="font-semibold">
                    Wednesday
                  </Typography>
                </div>
                <div className="w-[50%]">
                  <SelectField
                    isMandatory={true}
                    name={`shifts.wednesday`}
                    options={shiftOptions}
                    control={form.control}
                    placeholder="Select Shift"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div className="items-center">
                  <Typography variant="table" className="font-semibold">
                    Thursday
                  </Typography>
                </div>
                <div className="w-[50%]">
                  <SelectField
                    isMandatory={true}
                    name={`shifts.thursday`}
                    options={shiftOptions}
                    control={form.control}
                    placeholder="Select Shift"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div className="items-center">
                  <Typography variant="table" className="font-semibold">
                    Friday
                  </Typography>
                </div>
                <div className="w-[50%]">
                  <SelectField
                    isMandatory={true}
                    name={`shifts.friday`}
                    options={shiftOptions}
                    control={form.control}
                    placeholder="Select Shift"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div className="items-center">
                  <Typography variant="table" className="font-semibold">
                    Saturday
                  </Typography>
                </div>
                <div className="w-[50%]">
                  <SelectField
                    isMandatory={true}
                    name={`shifts.saturday`}
                    options={shiftOptions}
                    control={form.control}
                    placeholder="Select Shift"
                  />
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div className="items-center">
                  <Typography variant="table" className="font-semibold">
                    Sunday
                  </Typography>
                </div>
                <div className="w-[50%]">
                  <SelectField
                    isMandatory={true}
                    name={`shifts.sunday`}
                    options={shiftOptions}
                    control={form.control}
                    placeholder="Select Shift"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-6">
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

export default AddEditWorkShift;
