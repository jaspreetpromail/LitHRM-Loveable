import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectCustomField from '@/components/form/custom-select';
import DateField from '@/components/form/date-field';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form, FormLabel } from '@/components/ui/form';
import { GroupButton } from '@/components/ui/group-button';
import { Switch } from '@/components/ui/switch';
import { create, search } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useLeaveTypeStore } from '@/stores';
import { ICreateLeave, ILeave } from '@/types/employee';
import { ILeaveType } from '@/types/leaves';
import { dateUtil } from '@/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import { watch } from 'fs';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm, useFieldArray, Controller } from 'react-hook-form';
import { z } from 'zod';

interface CreateLeaveProps {
  dialogKey: string;
  refetch?: () => void;
}

const daySchema = z.object({
  date: z.string(),
  type: z.string(),
  timeOfDay: z.string(),
});

const Schema = z
  .object({
    fromDate: z.union([z.string().min(1, 'From date is required'), z.date()]),
    toDate: z.union([z.string().min(1, 'To date is required'), z.date()]),
    leaveType: z.string().min(1, 'Leave type is required'),
    subject: z.string().min(1, 'Subject is required'),
    reason: z.string().min(1, 'Reason is required'),
    days: z
      .array(
        daySchema.refine(
          (data) => {
            // Session is required when Half Day is selected
            // if (data.isHalfDay  && data.session === false) {
            //   return false;
            // }
            return true;
          },
          {
            message: 'Session is required when selecting Half Day',
            path: ['session'],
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

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      profileId: store?.user?.id || '',
      fromDate: '',
      toDate: '',
      leaveType: '',
      subject: '',
      reason: '',
      duration: 'full',
      days: [],
    },
  });
  const { control } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'days',
  });


  const dateFrom = form.watch('fromDate') || '';
  const dateTo = form.watch('toDate') || '';


  const onSubmit: SubmitHandler<CreateLeaveInput> = async (values) => {
    const payload = {
      ...values,
      profileId: store?.user?.id,
    };
    console.log('payload', payload);
    // await create<ICreateLeave, ILeave>('leaves', payload);
    // onDialogChange(dialogKey, false);
    // form.reset();
    // if (refetch) refetch();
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

  const getDatesAndCount = (fromDate: string, toDate: string) => {
    const start = new Date(fromDate);
    const end = new Date(toDate);
    if (start.toDateString() === end.toDateString()) {
      return {
        dates: [fromDate],
        daysCount: 1,
      };
    }
    const dates: string[] = [];
    let currentDate = start;
    while (currentDate <= end) {
      dates.push(currentDate.toISOString().split('T')[0]);
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return {
      dates,
      daysCount: dates.length,
    };
  };

  useEffect(() => {
    if (dateFrom && dateTo) {
      const diffDays = getDatesAndCount(dateFrom, dateTo);
      setDaysCount(diffDays.daysCount);
      remove();
      for (let i = 0; i < diffDays.daysCount; i++) {
        append({ isHalfDay: false, session: false, dateLabel: diffDays.dates[i] });
      }
    } else {
      setDaysCount(0);
      remove();
    }
  }, [dateFrom, dateTo, append, remove]);

  useEffect(() => {
    fetchLeaveTypes();
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-lg max-h-[90%] overflow-y-scroll no-scrollbar">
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

              <div className="flex gap-4">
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
                  disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="toDate"
                  control={form.control}
                  label="To"
                />
              </div>

              {daysCount > 0 &&
                fields.map((field, index) => (
                  <div key={field.id} className="border border-gray-200 rounded-lg p-4 mb-3 shadow-sm">
                    {/* Date Label */}
                    <p className="text-sm text-gray-600 font-medium mb-2">
                      {form.watch(`days.${index}.dateLabel`)}
                    </p>

                    {/* Leave Type Selection */}
                    <div className="flex flex-col md:flex-row items-center gap-4">
                      <FormLabel>Leave Type:</FormLabel>
                      <Controller
                        name={`days.${index}.isHalfDay`}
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
                    {form.watch(`days.${index}.isHalfDay`) === 'half' && (
                      <div className="mt-3 flex flex-col md:flex-row items-center gap-4">
                        <FormLabel>Choose a Time:</FormLabel>
                        <Controller
                          name={`days.${index}.session`}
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


              <div className="w-full">
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="subject"
                  control={form.control}
                  label="Subject"
                  placeholder="Subject"
                />
              </div>
              <div className="w-full">
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="reason"
                  control={form.control}
                  label="Reason"
                  placeholder="Reason"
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
