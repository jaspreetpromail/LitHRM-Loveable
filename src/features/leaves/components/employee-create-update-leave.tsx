import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectCustomField from '@/components/form/custom-select';
import DateField from '@/components/form/date-field';
import TextAreaField from '@/components/form/form-text-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormLabel } from '@/components/ui/form';
import { GroupButton } from '@/components/ui/group-button';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useLeaveTypeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ICreateLeave, ILeave } from '@/types/employee';
import { ILeaveType } from '@/types/leaves';
import { dateUtil } from '@/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { Controller, SubmitHandler, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';

interface CreateLeaveProps {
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
    fromDate: z.union([z.string().min(1, 'From date is required'), z.date()]),
    toDate: z.union([z.string().min(1, 'To date is required'), z.date()]),
    leaveType: z.string().min(1, 'Leave type is required'),
    description: z.string().min(1, 'description is required'),
    includeWeekendDays: z.boolean().default(false),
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

export type CreateLeaveInput = z.TypeOf<typeof Schema>;

const EmployeeCreateLeave: React.FC<CreateLeaveProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [daysCount, setDaysCount] = useState<number>(0);
  const [leaveDayType, setLeaveDayType] = useState<string>('');
  const { entities, setEntities } = useLeaveTypeStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;

  const store = useAuthStore();

  const form = useForm<CreateLeaveInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      fromDate: '',
      toDate: '',
      leaveType: '',
      description: '',
      includeWeekendDays: false,
      dates: [],
    },
  });
  const { control } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'dates' as 'dates',
  });

  const leaveType = useWatch({ control: form.control, name: 'leaveType' });
  const fromDate = useWatch({ control: form.control, name: 'fromDate' });
  const toDate = useWatch({ control: form.control, name: 'toDate' });
  const selectedDates = useWatch({ control: form.control, name: 'dates' });

  const typeOfLeave = useMemo(() => {
    if (!leaveType) return null;

    return entities.find((item) => item?.id === leaveType) || null;
  }, [leaveType, entities]);

  const onSubmit: SubmitHandler<CreateLeaveInput> = async (values) => {
    const payload = {
      ...values,
      profileId: store?.user?.id,
      organization: store.user?.organization?.id,
    };

    setLoading(true);

    try {
      if (isEditTrue) {
        if (!hasPermission('leaves', 'update')) {
          return;
        }
        const res = await update<ICreateLeave, ILeave>('leaves', data?.id, payload);
        if (res) {
          if (refetch) refetch();
          onDialogChange(dialogKey, false);
        }
      } else {
        if (!hasPermission('leaves', 'create')) {
          return;
        }
        await create<ICreateLeave, ILeave>('leaves', payload);
        onDialogChange(dialogKey, false);
        form.reset();
        if (refetch) refetch();
      }
    } catch (error) {
      console.error('Failed to create leave:', error);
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
    const includeWeekendDays = form.getValues('includeWeekendDays');
    const diffDays = getDatesAndCount(fromDate, endDate, includeWeekendDays);

    setDaysCount(diffDays.daysCount);

    remove();

    const newDays = diffDays.dates.map((date, i) => {
      return {
        date,
        dayType: selectedDates[i]?.date === date ? selectedDates[i]?.dayType : 'full',
        timeOfDay: 'morning',
      };
    });

    append(newDays);
  }, [fromDate, toDate, append, remove, typeOfLeave, form.watch('includeWeekendDays')]);

  useEffect(() => {
    fetchLeaveTypes();
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  const fillForm = (data: any) => {
    form.reset({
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
      className="md:max-w-[650px] max-w-[350px] rounded-md overflow-y-scroll no-scrollbar space-y-2"
      dialogKey={dialogKey}
      title={isEditTrue ? 'Update Leave' : 'Create Leave'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-2 mb-10">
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
              <DateField
                isMandatory={true}
                disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                formClass="w-full"
                // disabled={isPastLeave}
                name="fromDate"
                control={form.control}
                label="From"
              />
              <DateField
                isMandatory={true}
                disabled={typeOfLeave?.name == 'Short leave' ? true : false}
                disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                formClass="w-full"
                // disabled={isPastLeave}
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
                    className={`border border-gray-200 rounded-lg p-4 mb-3 shadow-sm  ${
                      form.watch(`dates.${index}.date`) === dateUtil(fromDate).format('dd-MM-yyyy') ||
                      form.watch(`dates.${index}.date`) === dateUtil(toDate).format('dd-MM-yyyy')
                        ? 'block'
                        : 'hidden'
                    } `}
                  >
                    {/* Date Label */}
                    <p className="text-sm text-gray-600 font-medium mb-2">{form.watch(`dates.${index}.date`)}</p>

                    <div
                      className={`flex flex-col  items-start justify-center gap-4 ${typeOfLeave?.name == 'Short leave' ? 'hidden' : 'block'}`}
                    >
                      <FormLabel className="w-24">Leave Type:</FormLabel>
                      <Controller
                        name={`dates.${index}.dayType` as const}
                        control={control}
                        render={({ field }) => (
                          <GroupButton
                            options={LeaveOptions || []}
                            selectedValue={field.value || 'full'}
                            onChange={(value) => {
                              field.onChange(value);
                              setLeaveDayType(value);
                            }}
                            variant="default"
                            size="sm"
                          />
                        )}
                      />
                    </div>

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
                formClass="w-full placeholder:text-md"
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
          <div className="flex justify-center">
            <LoadingButton className="w-28" isLoading={isLoading}>
              Apply
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default EmployeeCreateLeave;
