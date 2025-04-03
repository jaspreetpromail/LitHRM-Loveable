import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import CheckboxField from '@/components/form/checkbox-field';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import TimePickerField from '@/components/form/timei-picker';
import { Form } from '@/components/ui/form';
import { create, search } from '@/http/generic-api';
import { useDepartmentsStore, useDialogStore } from '@/stores';
import { IDepartment } from '@/types/leaves';
import { dateUtil } from '@/utils/date';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddEditWorkShiftProps {
  dialogKey: string;
  fetchAgain: () => void;
}
interface IAddDepartment {
  departmentId?: string;
  monday?: string;
  tuesday?: string;
  wednesday?: string;
  thursday?: string;
  friday?: string;
  saturday?: string;
  sunday?: string;
  startTime?: string;
  endTime?: string;
  isDefault?: boolean;
}

const Schema = z.object({
  departmentId: z.string(),
  monday: z.string().min(1, 'required'),
  tuesday: z.string().min(1, 'required'),
  wednesday: z.string().min(1, 'required'),
  thursday: z.string().min(1, 'required'),
  friday: z.string().min(1, 'required'),
  saturday: z.string().min(1, 'required'),
  sunday: z.string().min(1, 'required'),
  startTime: z.string().min(1, 'required'),
  endTime: z.string().min(1, 'required'),
  isDefault: z.boolean().default(false),
});

export type WorkShiftDetailsInput = z.TypeOf<typeof Schema>;

const AddEditWorkShift: React.FC<AddEditWorkShiftProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { entities, setEntities } = useDepartmentsStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      departmentId: data?.name || '',
      monday: '',
      tuesday: '',
      wednesday: '',
      thursday: '',
      friday: '',
      saturday: '',
      sunday: '',
      startTime: '',
      endTime: '',
      isDefault: false,
    },
  });

  const title = data ? 'Edit Work Shift' : 'Add Work Shift';

  const shiftOptions = [
    { label: 'Full Day', value: 'full' },
    { label: 'Half Day', value: 'half' },
    { label: 'No Working', value: 'noWorking' },
  ];

  const fetchDepartment = async () => {
    try {
      const response = await search<IDepartment>('departments', {
        serverPaging: false,
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  const departmentOptions = entities?.map((dep) => ({ label: dep?.name, value: dep?.id }));

  const onSubmit: SubmitHandler<WorkShiftDetailsInput> = async (values) => {
    const payload = removeEmptyKeysValues(values);

    try {
      setLoading(true);
      const response = await create<IAddDepartment, any>('workWeekAndShifts', payload);
      if (response) {
        onDialogChange(dialogKey, false);
        fetchAgain();
      }
    } catch (error) {
      console.error('Unable to add department', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartment();
  }, []);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog title={title} className="max-w-[500px]" dialogKey={dialogKey}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="grid grid-cols-2 gap-2">
            {/* <TimePickerField
              isMandatory={true}
              formClass="w-full"
              name="startTime"
              control={form.control}
              label="Start Time"
            /> */}

            <TextField
              type="time"
              isMandatory={true}
              formClass="w-full"
              name="startTime"
              control={form.control}
              label="Start Time"
              placeholder="Start time"
            />
            <TextField
              isMandatory={true}
              formClass="w-full"
              name="endTime"
              type="time"
              control={form.control}
              label="End Time"
              placeholder="End time"
            />

            <SelectField
              name="departmentId"
              options={departmentOptions}
              control={form.control}
              label="Department(optional)"
              placeholder="Select Department "
            />

            <SelectField
              isMandatory={true}
              name="monday"
              label="Monday"
              options={shiftOptions}
              control={form.control}
              placeholder="Select Shift"
            />

            <SelectField
              isMandatory={true}
              name="tuesday"
              label="Tuesday"
              options={shiftOptions}
              control={form.control}
              placeholder="Select Shift"
            />

            <SelectField
              isMandatory={true}
              name="wednesday"
              label="Wednesday"
              options={shiftOptions}
              control={form.control}
              placeholder="Select Shift"
            />

            <SelectField
              isMandatory={true}
              name="thursday"
              label="Thursday"
              options={shiftOptions}
              control={form.control}
              placeholder="Select Shift"
            />

            <SelectField
              isMandatory={true}
              name="friday"
              label="Friday"
              options={shiftOptions}
              control={form.control}
              placeholder="Select Shift"
            />

            <SelectField
              isMandatory={true}
              name="saturday"
              label="Saturday"
              options={shiftOptions}
              control={form.control}
              placeholder="Select Shift"
            />

            <SelectField
              isMandatory={true}
              name="sunday"
              label="Sunday"
              options={shiftOptions}
              control={form.control}
              placeholder="Select Shift"
            />

            <CheckboxField name="isDefault" control={form.control} label="For All Departments" />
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
