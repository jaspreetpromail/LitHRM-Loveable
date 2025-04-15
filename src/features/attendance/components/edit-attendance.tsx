import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { ATTENDANCE_STATUS } from '@/constants/select-options';
import { search, update } from '@/http/generic-api';
import { useDialogStore, useEmployeeStore } from '@/stores';
import { IAttendance, IEditAttendance, IEmployee } from '@/types/employee';
import { dateUtil } from '@/utils/date';
import { removeKey } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface EditAttendanceProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  startTime: z.string(),
  endTime: z.string(),
  date: z.union([z.string(), z.date()])
  .refine((val) => val !== "" && val !== null , {
    message: "Date is required",
  })
  .refine((val) => typeof val === 'string' || val instanceof Date, {
    message: 'Date must be a valid string or date',
  }),
  status: z.string(),
  employeeId: z.string(),
});

export type AttendanceDetailsInput = z.TypeOf<typeof Schema>;

const EditAttendance: React.FC<EditAttendanceProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const [employeesLoading, setEmployeesLoading] = useState<boolean>(false);

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      startTime: '',
      endTime: '',
      date: '',
      status: '',
      employeeId: '',
    },
  });

  const onSubmit: SubmitHandler<AttendanceDetailsInput> = async (values) => {
    const formattedDate = dateUtil(values.date).format('yyyy-MM-dd');
    const startDateTime = new Date(`${formattedDate}T${values.startTime}`).toISOString();
    const endDateTime = new Date(`${formattedDate}T${values.endTime}`).toISOString();

    const filterdData =  removeKey(values,['employeeId'])

    const payload = {
      ...filterdData,
      startTime: startDateTime,
      endTime: endDateTime,
    };

    const id = data.id;

    await update<IEditAttendance, IAttendance>('attendances', id, payload);
    onDialogChange('editAttendance', false);
    fetchAgain();
  };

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
    if (data) {
      fillForm(data);
      fetchEmployee();
    }
  }, [data]);

  const fillForm = (data: IAttendance) => {
    form.reset({
      startTime: parseTime(data.startTime),
      endTime: parseTime(data.endTime),
      date: data.date ? dateUtil(data.date).format('yyyy-MM-dd') : '',
      status: data.status || '',
      employeeId: data.employee?.id || '',
    });
  };

  const parseTime = (time: any) => {
    if (!time) return '';
    const parsed = new Date(time);
    if (isNaN(parsed.getTime())) {
      console.warn('Invalid time detected:', time);
      return '';
    }
    return dateUtil(parsed).format('HH:mm');
  };

  return (
    <CustomDialog className="max-h-[470px] md:max-h-[100%] max-w-[500px] rounded-lg overflow-auto no-scrollbar" dialogKey={dialogKey} title="Edit Attendance">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between " noValidate>
          <div className="space-y-2 mb-10">
            <div className="mt-4 w-full">
              <SelectField
                isMandatory={true}
                disabled={!!data?.employee?.id}
                name="employeeId"
                control={form.control}
                options={empOptions}
                label="Employee ID"
                placeholder="Select an employee"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="w-full">
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="startTime"
                  type="time"
                  control={form.control}
                  label="Start Time"
                  placeholder="Start time"
                />
              </div>
              <div className="w-full">
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="endTime"
                  type="time"
                  control={form.control}
                  label="End Time"
                  placeholder="End time"
                />
              </div>
            </div>

            <div className="w-full mb-4">
              <div className="w-full">
                <DateField
                  isMandatory={true}
                  disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="date"
                  control={form.control}
                  label="Date"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <div className="w-full">
                <SelectField
                  isMandatory={true}
                  name="status"
                  control={form.control}
                  options={ATTENDANCE_STATUS}
                  label="Status"
                  placeholder="Status"
                />
              </div>
              {/* <div className="w-full">
                <SelectField
                  isMandatory={true}
                  name="statusType"
                  control={form.control}
                  options={statusTypeOptions}
                  label="Status Type"
                  placeholder="Status type"
                />
              </div> */}
            </div>
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-4">
            <LoadingButton className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default EditAttendance;
