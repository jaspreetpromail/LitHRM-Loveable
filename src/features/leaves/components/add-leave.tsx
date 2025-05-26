import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuthStore, useDialogStore, useEmployeeStore, useLeaveTypeStore } from '@/stores';
import EditLeaveBalance from './edit-leave-balance';
import LoadingButton from '@/components/common/loading-button';
import CustomDialog from '@/components/common/dialog';
import { Form, FormLabel } from '@/components/ui/form';
import SelectField from '@/components/form/select-field';
import { useEffect, useMemo, useState } from 'react';
import { create, search } from '@/http/generic-api';
import { ICreateLeave, IEmployee, ILeave } from '@/types/employee';
import toast from 'react-hot-toast';
import { Controller, SubmitHandler, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import TextAreaField from '@/components/form/form-text-area';
import { GroupButton } from '@/components/ui/group-button';
import SelectCustomField from '@/components/form/custom-select';
import { dateUtil } from '@/utils/date';
import { ILeaveType } from '@/types/leaves';
import DateField from '@/components/form/date-field';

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
    profileId: z.string(),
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

export type AddLeaveInput = z.TypeOf<typeof Schema>;

const AddLeave: React.FC<AddLeaveProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const [employeesLoading, setEmployeesLoading] = useState<boolean>(false);
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const [loading, setLoading] = useState(false);
  const user = useAuthStore((store) => store.user);
  const [daysCount, setDaysCount] = useState<number>(0);
  const { entities, setEntities } = useLeaveTypeStore();

  const form = useForm<AddLeaveInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      fromDate: '',
      toDate: '',
      leaveType: '',
      description: '',
      dates: [],
      profileId: '',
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

 const onSubmit: SubmitHandler<AddLeaveInput> = async (values) => {
  setLoading(true);
  try {
    const payload = { ...values, organization: user?.organization?.id };
    await create<ICreateLeave, ILeave>('leaves', payload);
    onDialogChange(dialogKey, false);
    form.reset();
    if (refetch) refetch();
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
      setLoading(true);
      const response = await search<ILeaveType>('leaveTypes', {
        serverPaging: false,
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoading(false);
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

  const orderedOptions = ['full', 'half', 'short'];
  const rawOptions = typeOfLeave?.options || [];

  const LeaveOptions = orderedOptions
    .filter((opt) => rawOptions.includes(opt))
    .map((opt) => ({
      label: opt,
      value: opt,
    }));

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
  }, [dateFrom, dateTo, append, remove, typeOfLeave, form]);

  useEffect(() => {
    if (typeOfLeave?.name === 'Short leave' && dateFrom) {
      form.setValue('toDate', dateFrom);
    }
  }, [typeOfLeave, dateFrom]);

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
  }));

  const fetchEmployee = async () => {
    try {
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

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title="Add Leave"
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
          </div>
          <div className=" flex justify-center ml-1 gap-3">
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

export default AddLeave;

{
  /* <div>
          <div>
            <p className="text-sm mb-1 font-semibold">Leave balance details</p>
            <p className="text-xs mb-4 text-[#797a80]">Leave balance for this current month</p>
          </div>

          <div className="shadow-lg bg-white rounded-sm mb-14">
            <div className="bg-[#F3F3F3] flex justify-between items-center rounded-t-sm mb-2">
              <h4 className="text-[#222431] text-sm font-semibold py-3 px-4">Total Balance</h4>
              <div className="bg-[#dcd9f8] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                <span className="text-[#6E67C2]">10</span>
              </div>
            </div>

            <ul>
              <li className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-[#222431] text-xs py-3 px-4">Casual Leave- Full Day</span>
                </div>
                <div className="bg-gradient-to-b from-[#f8dddd] to-[#f8dfe5] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                  <span className="text-[#FF6586]">8</span>
                </div>
              </li>

              <li className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-[#222431] text-xs py-3 px-4">Casual Leave- Half Day</span>
                </div>
                <div className="bg-[#d7fdf0] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                  <span className="text-[#39CD99]">4</span>
                </div>
              </li>

              <li className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-[#222431] text-xs py-3 px-4">Emergency Leave</span>
                </div>
                <div className="bg-[#cbdcf9] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                  <span className="text-[#1961D5]">0</span>
                </div>
              </li>

              <li className="flex justify-between items-center pb-4">
                <div>
                  <span className="text-[#222431] text-xs py-3 px-4">Short Leave</span>
                </div>
                <div className="bg-[#d6d9dc] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                  <span className="text-[#52575D]">0</span>
                </div>
              </li>
            </ul>
          </div>

          <div className='flex justify-center '>
            <Button className="p-4" onClick={editLeaveBalance}>
              Leave Balance 
            </Button>
          </div>
        </div> */
}
