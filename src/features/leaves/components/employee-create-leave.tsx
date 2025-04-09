import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectCustomField from '@/components/form/custom-select';
import DateField from '@/components/form/date-field';
import TextAreaField from '@/components/form/form-text-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormLabel } from '@/components/ui/form';
import { GroupButton } from '@/components/ui/group-button';
import { create, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useLeaveTypeStore } from '@/stores';
import { ICreateLeave, ILeave } from '@/types/employee';
import { ILeaveType } from '@/types/leaves';
import { dateUtil } from '@/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { Controller, SubmitHandler, useFieldArray, useForm } from 'react-hook-form';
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
  const { dialogs, onDialogChange } = useDialogStore();
  const [daysCount, setDaysCount] = useState<number>(0);
  const { entities, setEntities } = useLeaveTypeStore();

  const store = useAuthStore();

  const form = useForm<CreateLeaveInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      fromDate: '',
      toDate: '',
      leaveType: '',
      description: '',
      dates: [],
    },
  });
  const { control } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'dates' as 'dates',
  });

  const dateFrom = form.watch('fromDate') || '';
  const dateTo = form.watch('toDate') || '';
  const typeOfLeave: any = useMemo(() => {
    const leaveType = form.watch('leaveType');

    if (!leaveType) {
      return null;
    }

    return entities.find((item) => item?.id === leaveType) || '';
  }, [form.watch('leaveType'), entities]);

  const onSubmit: SubmitHandler<CreateLeaveInput> = async (values) => {
    let fromDate = dateUtil(values.fromDate).setTime(new Date(), values.fromDate);
    let toDate = dateUtil(values.toDate).setTime(new Date(), values.toDate);

    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set today's time to 00:00:00 for accurate comparison
    // If fromDate is in the future, set its time to 00:00:00

    if (fromDate.getDate() > today.getDate()) {
      fromDate.setHours(0, 0, 0, 0);
    }

    // Same for toDate
    if (fromDate.getDate() > today.getDate()) {
      toDate.setHours(0, 0, 0, 0);
    }

    const payload = {
      ...values,
      profileId: store?.user?.id,
      fromDate: fromDate,
      toDate: toDate,
    };
    await create<ICreateLeave, ILeave>('leaves', payload);
    onDialogChange(dialogKey, false);
    form.reset();
    if (refetch) refetch();
  };

  const leaveOptions = entities?.map((item) => ({
    value: item.id,
    label: item.name,
  }));

  const fetchLeaveTypes = async () => {
    try {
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

  const getDatesAndCount = (fromDate: string | Date, toDate: string | Date) => {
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
      dates.push(dateUtil(currentDate).format('dd-MM-yyyy'));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return {
      dates,
      daysCount: dates.length,
    };
  };

  useEffect(() => {
    if (form.watch('fromDate') !== form.watch('toDate')) {
      form.setValue('toDate', '');
    }
  }, [form.watch('fromDate')]);

  useEffect(() => {
    if (!typeOfLeave || !dateFrom) {
      setDaysCount(0);
      remove();
      return;
    }
    const isShortLeave = typeOfLeave?.name === 'Short leave';
    const endDate = isShortLeave || !dateTo ? dateFrom : dateTo;
    const diffDays = getDatesAndCount(dateFrom, endDate);
    setDaysCount(diffDays.daysCount);
    remove();
    const dayType = isShortLeave ? 'short' : 'full';
    const newDays = diffDays.dates.map((date) => ({
      date,
      dayType,
      timeOfDay: 'morning',
    }));
    append(newDays);
  }, [dateFrom, dateTo, append, remove, typeOfLeave]);

  useEffect(() => {
    if (typeOfLeave?.name === 'Short leave' && dateFrom) {
      form.setValue('toDate', dateFrom);
    }
  }, [typeOfLeave, dateFrom]);

  useEffect(() => {
    fetchLeaveTypes();
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-lg  max-h-[90%] overflow-y-scroll no-scrollbar ">
        <DialogHeader>
          <DialogTitle>
            <Typography variant="body" className="font-semibold mb-6">
              Apply for Leave
            </Typography>
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between space-y-10" noValidate>
            <div className=" space-y-2">
              <div className="w-full">
                <SelectCustomField
                  name="leaveType"
                  control={form.control}
                  options={leaveOptions}
                  label="Type of Leave"
                  placeholder="Leave Type"
                />
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <DateField
                  isMandatory={true}
                  disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="fromDate"
                  control={form.control}
                  label="From"
                />
                <DateField
                  isMandatory={true}
                  disabled={typeOfLeave?.name == 'Short leave' ? true : false}
                  disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="toDate"
                  control={form.control}
                  label="To"
                />
              </div>
              <div className="my-2 grid grid-cols-2 gap-4">
                {daysCount > 0 &&
                  fields.map((field, index) => (
                    <div
                      key={field.id}
                      className={`border border-gray-200 rounded-lg p-4 mb-3 shadow-sm  ${
                        form.watch(`dates.${index}.date`) === dateUtil(dateFrom).format('dd-MM-yyyy') ||
                        form.watch(`dates.${index}.date`) === dateUtil(dateTo).format('dd-MM-yyyy')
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
                              options={[
                                { label: 'Full Day', value: 'full' },
                                { label: 'Half Day', value: 'half' },
                              ]}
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
            </div>
            <div className="flex justify-center">
              <LoadingButton className="w-28">Apply</LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EmployeeCreateLeave;
