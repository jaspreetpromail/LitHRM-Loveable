import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import TimePickerField from '@/components/form/timei-picker';
import { Form } from '@/components/ui/form';
import { ATTENDANCE_STATUS } from '@/constants/select-options';
import { search, update } from '@/http/generic-api';
import { useDialogStore, useEmployeeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IAttendance, IEditAttendance } from '@/types/attendance';
import {  IEmployee } from '@/types/employee';
import { dateUtil, get12hoursFormat, getTotalHours } from '@/utils/date';
import { removeKey } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { parse } from 'date-fns';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface EditAttendanceProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  startTime: z.string().refine((val) => !!val && val.trim() !== '', {
    message: 'Start time is required',
  }),
  endTime: z.string(),
  date: z
    .union([z.string(), z.date()])
    .refine((val) => val !== '' && val !== null, {
      message: 'Date is required',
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
  const [loading, setLoading] = useState<boolean>(false);
    const { hasPermission } = useUserPermissionsStore();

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
    const startDateTime = dateUtil(parse(values.startTime, 'hh:mm a', new Date())).format('HH:mm:ss');
    const endDateTime = dateUtil(parse(values.endTime, 'hh:mm a', new Date())).format('HH:mm:ss');

    const filterdData = removeKey(values, ['employeeId']);

    const totalHours = getTotalHours(startDateTime, endDateTime);

    const payload = {
      ...filterdData,
      startTime: startDateTime,
      endTime: endDateTime,
      date: formattedDate,
      totalHours: totalHours,
    };

    const id = data.id;
    try {
       if (!hasPermission('attendances', 'update')) {
        return;
      }
      setLoading(true);
      const response = await update<IEditAttendance, IAttendance>('attendances', id, payload);
      if (response) {
        onDialogChange('editAttendance', false);
        fetchAgain();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
  }));

  const fetchEmployee = async () => {
    try {
      if (!hasPermission('profiles', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
        query: { status: 'active' },
      });
      if (response) {
        setEmployeeEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fillForm = (data: IAttendance) => {
    const startTime = data.startTime ? get12hoursFormat(data.startTime) : '';
    const endTime = data.endTime ? get12hoursFormat(data.endTime) : '';
    form.reset({
      startTime: startTime || '',
      endTime: endTime || '',
      date: data.date || '',
      status: data.status || '',
      employeeId: data.employee?.id || '',
    });
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    return () => {
      if (!data) {
        form.reset();
        fillForm({} as IAttendance);
      }
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      className="max-h-[470px] md:max-h-[100%] max-w-[500px] rounded-lg overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title="Edit Attendance"
    >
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

            <div className="w-full mb-4">
              <div className="w-full">
                <DateField
                  showOutSide={false}
                  isMandatory={true}
                  formClass="w-full"
                  name="date"
                  control={form.control}
                  label="Date"
                  disabledDates={(date => date >new Date())}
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
            <LoadingButton
              isLoading={loading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default EditAttendance;
