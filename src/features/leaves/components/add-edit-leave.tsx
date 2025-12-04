import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectCustomField from '@/components/form/custom-select';
import DateField from '@/components/form/date-field';
import TextAreaField from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { GroupButton } from '@/components/ui/group-button';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useEmployeeStore, useLeaveTypeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ICreateLeave, IEmployee, ILeave } from '@/types/employee';
import { ILeaveType } from '@/types/leaves';
import { dateUtil } from '@/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { Controller, SubmitHandler, useFieldArray, useForm, useWatch } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddLeaveProps {
  dialogKey: string;
  refetch?: () => void;
}

const daySchema = z.object({
  date: z.string(),
  dayType: z.string(),
  timeOfDay: z.string(),
});

const Schema = z
  .object({
    profileId: z.string().optional(),
    fromDate: z.union([z.string().min(1, 'From date is required'), z.date()]),
    toDate: z.union([z.string().min(1, 'To date is required'), z.date()]),
    leaveType: z.string().min(1, 'Leave type is required'),
    description: z.string().min(1, 'description is required'),
    includeWeekendDays: z.boolean().optional(),
    dates: z
      .array(
        daySchema.refine(
          (data) => {
            return true;
          },
          {
            message: 'Time of day is required when selecting Half Day',
            path: ['timeOfDay'],
          },
        ),
      )
      .min(1, 'At least one day is required'),
  })
  .refine((data) => new Date(data.toDate) >= new Date(data.fromDate), {
    message: 'To date must be after From date',
    path: ['toDate'],
  });

export type AddLeaveInput = z.TypeOf<typeof Schema>;

const AddLeave: React.FC<AddLeaveProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [employeesLoading, setEmployeesLoading] = useState<boolean>(false);
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const [loading, setLoading] = useState(false);
  const user = useAuthStore((store) => store.user);
  const [daysCount, setDaysCount] = useState<number>(0);
  const { entities, setEntities } = useLeaveTypeStore();
  const { hasPermission } = useUserPermissionsStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;

  const form = useForm<AddLeaveInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      fromDate: '',
      toDate: '',
      leaveType: '',
      description: '',
      dates: [],
      profileId: '',
      includeWeekendDays: false,
    },
  });
  const { control } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'dates' as 'dates',
  });

  const includeWeekendDays = useWatch({ control: form.control, name: 'includeWeekendDays' });
  const leaveType = useWatch({ control: form.control, name: 'leaveType' });
  const fromDate = useWatch({ control: form.control, name: 'fromDate' });
  const toDate = useWatch({ control: form.control, name: 'toDate' });
  const selectedDates = useWatch({ control: form.control, name: 'dates' });

  const typeOfLeave = useMemo(() => {
    if (!leaveType) return null;

    return entities.find((item) => item?.id === leaveType) || null;
  }, [leaveType, entities]);

  const onSubmit: SubmitHandler<AddLeaveInput> = async (values) => {
    try {
      setLoading(true);
      const payload = {
        ...values,
        organization: user?.organization?.id,
      };
      if (isEditTrue) {
        const res = await update<ICreateLeave, ILeave>('leaves', data?.id, payload);
        if (res) {
          if (refetch) refetch();
          onDialogChange(dialogKey, false);
        }
      } else {
        await create<ICreateLeave, ILeave>('leaves/createByAdmin', payload);
        onDialogChange(dialogKey, false);
        form.reset();
        if (refetch) refetch();
      }
    } catch (error) {
      toast.error('Failed to submit leave request');
      console.error('Submit Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const leaveOptions = entities?.map((item) => ({
    value: item.id,
    label: item.name,
  }));

  const fetchLeaveTypes = async () => {
    try {
      if (!hasPermission('leaveTypes', 'search')) {
        return;
      }
      const response = await search<ILeaveType>('leaveTypes', {
        serverPaging: false,
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  const getDatesAndCount = (fromDate: string | Date, toDate: string | Date, includeWeekendDays = false) => {
    const start = new Date(fromDate);
    const end = new Date(toDate);
    if (start.toDateString() === end.toDateString()) {
      return {
        dates: [dateUtil(fromDate).format('dd-MM-yyyy')],
        daysCount: 1,
      };
    }
    const dates: string[] = [];
    let currentDate = start;
    while (currentDate <= end) {
      if ((currentDate.getDay() === 0 || currentDate.getDay() === 6) && !includeWeekendDays) {
        currentDate.setDate(currentDate.getDate() + 1);
        continue;
      }
      dates.push(dateUtil(currentDate).format('dd-MM-yyyy'));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return {
      dates,
      daysCount: dates.length,
    };
  };

  const orderedOptions = ['full', 'half', 'short'];
  const rawOptions = typeOfLeave?.options || [];

  const LeaveOptions = orderedOptions
    .filter((opt) => rawOptions.includes(opt))
    .map((opt) => ({
      label: opt,
      value: opt,
    }));


  useEffect(() => {
    if (!typeOfLeave || !fromDate) {
      setDaysCount(0);
      remove();
      return;
    }

    const endDate = !toDate ? fromDate : toDate;
    const diffDays = getDatesAndCount(fromDate, endDate, includeWeekendDays);

    setDaysCount(diffDays.daysCount);

    remove();

    console.log(diffDays);

    const newDays = diffDays.dates.map((date, i) => {
      return {
        date,
        dayType: selectedDates[i]?.date === date ? selectedDates[i]?.dayType : 'full',
        timeOfDay: 'morning',
      };
    });

    append(newDays);
  }, [fromDate, toDate, append, remove, typeOfLeave, includeWeekendDays]);

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
  }));

  const fetchEmployee = async () => {
    try {
      if (!hasPermission('profiles', 'search')) {
        return;
      }
      setEmployeesLoading(true);
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
        query: { status: 'active' },
      });
      if (response) {
        setEmployeeEntities(response);
      }
    } catch (error) {
      toast.error('Error fetching employees');
    } finally {
      setEmployeesLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    fetchLeaveTypes();
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  const fillForm = (data: any) => {
    form.reset({
      profileId: data?.profile?.id,
      fromDate: data?.fromDate || '',
      toDate: data?.toDate || '',
      leaveType: data?.leaveType?.id,
      description: data?.description || '',
      includeWeekendDays: data?.includeWeekendDays || false,
      dates:
        data?.dates?.map((d: any) => ({
          date: d.date || '',
          dayType: d.dayType || '',
          timeOfDay: d.timeOfDay || '',
        })) || [],
    });
  };

  useEffect(() => {
    if (data && isEditTrue) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset();
      fillForm([]);
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={isEditTrue ? 'Edit Leave' : 'Add Leave'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-1 mb-10">
            <div className="mt-4 w-full">
              <SelectField
                isMandatory={true}
                name="profileId"
                control={form.control}
                options={empOptions}
                label="Employee"
                disabled={isEditTrue}
                placeholder="Select an employee"
              />
            </div>
            <div className="w-full">
              <SelectCustomField
                name="leaveType"
                control={form.control}
                options={leaveOptions}
                label="Type of Leave"
                placeholder="Leave Type"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <DateField isMandatory={true} formClass="w-full" name="fromDate" control={form.control} label="From" />
              <DateField
                isMandatory={true}
                disabled={typeOfLeave?.name == 'Short leave' ? true : false}
                formClass="w-full"
                name="toDate"
                control={form.control}
                label="To"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              {daysCount > 0 &&
                fields.map((field, index) => (
                  <div
                    key={field.id}
                    className={`border border-gray-200 rounded-lg p-4 mb-3 shadow-sm  ${form.watch(`dates.${index}.date`) === dateUtil(fromDate).format('dd-MM-yyyy') ||
                      form.watch(`dates.${index}.date`) === dateUtil(toDate).format('dd-MM-yyyy')
                      ? 'block'
                      : 'hidden'
                      } `}
                  >
                    {/* Date Label */}
                    <p className="text-sm text-gray-600 font-medium mb-2">{form.watch(`dates.${index}.date`)}</p>

                    {/* Leave Type Selection */}
                    <div
                      className={`flex flex-col  items-start justify-center gap-4 ${typeOfLeave?.name == 'Short leave' ? 'hidden' : 'block'}`}
                    >
                      <FormLabel className="w-24">Leave Type:</FormLabel>
                      <Controller
                        name={`dates.${index}.dayType` as const}
                        control={control}
                        render={({ field }) => (
                          <GroupButton
                            options={LeaveOptions}
                            selectedValue={field.value || 'full'}
                            onChange={field.onChange}
                            variant="default"
                            size="sm"
                          />
                        )}
                      />
                    </div>

                    {/* Time Selection for Half Day */}
                    {(form.watch(`dates.${index}.dayType`) === 'half' ||
                      form.watch(`dates.${index}.dayType`) === 'short') && (
                        <div className="mt-3 flex flex-col  items-start justify-center gap-4">
                          <FormLabel className="w-24">Choose a Time:</FormLabel>
                          <Controller
                            name={`dates.${index}.timeOfDay` as const}
                            control={control}
                            render={({ field }) => (
                              <GroupButton
                                options={[
                                  { label: 'Morning', value: 'morning' },
                                  { label: 'Evening', value: 'evening' },
                                ]}
                                selectedValue={field.value || 'morning'}
                                onChange={field.onChange}
                                variant="default"
                                size="sm"
                              />
                            )}
                          />
                        </div>
                      )}
                  </div>
                ))}
            </div>

            <div className="w-full">
              <TextAreaField
                rows={5}
                formClass="w-full placeholder:text-md "
                name="description"
                control={form.control}
                label="Description"
                placeholder="Description"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includeWeekendDays"
                checked={form.watch('includeWeekendDays')}
                onCheckedChange={(checked) => form.setValue('includeWeekendDays', !!checked)}
              />
              <label htmlFor="includeWeekendDays" className="text-sm font-medium text-gray-700">
                Include weekends
              </label>
            </div>
          </div>
          <div className=" flex justify-center ml-1 gap-3">
            <LoadingButton
              disabled={loading}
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

export default AddLeave;
