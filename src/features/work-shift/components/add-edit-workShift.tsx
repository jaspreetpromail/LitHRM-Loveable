import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import CheckboxField from '@/components/form/checkbox-field';
import SelectField from '@/components/form/select-field';
import TimePickerField from '@/components/form/timei-picker';
import { Form } from '@/components/ui/form';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDepartmentsStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IDepartment } from '@/types/department';
import { IAddWorkShift, IEditWorkShift, IWorkShift } from '@/types/work-shift';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditWorkShiftProps {
  dialogKey: string;
  fetchAgain: () => void;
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
  const user = useAuthStore((s) => s.user);
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { entities, setEntities } = useDepartmentsStore();
  const { hasPermission, setPermissions } = useUserPermissionsStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      departmentId: '',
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
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const departmentOptions = entities?.map((dep) => ({ label: dep?.name, value: dep?.id }));

  const onSubmit: SubmitHandler<WorkShiftDetailsInput> = async (values) => {
    const workValues = removeEmptyKeysValues(values);

    const payload = {
      ...workValues,
      organization: user?.organization?.id as string,
    };

    try {
      setLoading(true);
      if (data) {
        const response = await update<IEditWorkShift, IWorkShift>('workWeekAndShifts', data.id, payload);
        if (response) {
          onDialogChange(dialogKey, false);
          fetchAgain();
          form.reset();
          toast.success('Notice Rule updated successfully');
        }
      } else {
        const response = await create<IAddWorkShift, IWorkShift>('workWeekAndShifts', payload);
        if (response) {
          onDialogChange(dialogKey, false);
          fetchAgain();
          form.reset();
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasPermission('departments', 'search')) {
      fetchDepartment();
    }
  }, []);

  const fillForm = (data: any) => {
    form.reset({
      monday: data?.monday || '',
      tuesday: data?.tuesday || '',
      wednesday: data?.wednesday || '',
      thursday: data?.thursday || '',
      friday: data?.friday || '',
      saturday: data?.saturday || '',
      sunday: data?.sunday || '',
      isDefault: data?.isDefault || false,
      startTime: data?.startTime || '',
      endTime: data?.endTime || '',
      departmentId: data?.department?.id || '',
    });
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset();
      if (!data) {
        fillForm({});
      }
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={title}
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="grid gap-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <TimePickerField
                disabled={data}
                isMandatory={true}
                formClass="w-full"
                name="startTime"
                control={form.control}
                label="Start Time"
              />
              <TimePickerField
                isMandatory={true}
                formClass="w-full"
                name="endTime"
                control={form.control}
                label="End Time"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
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
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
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
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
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
            </div>
            <div className="mb-3 md:mb-1">
              <SelectField
                isMandatory={true}
                name="sunday"
                label="Sunday"
                options={shiftOptions}
                control={form.control}
                placeholder="Select Shift"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <CheckboxField name="isDefault" control={form.control} label="For All Departments" />
              {!form.watch('isDefault') && (
                <SelectField
                  name="departmentId"
                  options={departmentOptions}
                  control={form.control}
                  label="Department (optional)"
                  placeholder="Select Department"
                />
              )}
            </div>
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-6">
            <LoadingButton
              isLoading={loading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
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
