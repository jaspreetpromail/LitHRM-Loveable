import DateYearField from '@/components/common/date-year-picker';
import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { ATTENDANCE_STATUS } from '@/constants/select-options';
import { create, search } from '@/http/generic-api';
import { useDialogStore, useEmployeeStore } from '@/stores';
import { IAddAttendance, IAttendance, IEmployee } from '@/types/employee';
import { dateUtil } from '@/utils/date';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddAttendanceProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  date: z.union([z.string().min(1, 'Date is required'), z.date()]),
  status: z.string().min(1, 'Status is required'),
});

export type AttendanceDetailsInput = z.TypeOf<typeof Schema>;

const AddAttendance: React.FC<AddAttendanceProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);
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
   
    const baseDate = new Date(values.date); 
    const baseDateUTC = new Date(Date.UTC(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate()));

    
    const startDateTimeUTC = new Date(baseDateUTC.getTime() + values.startTime);
    const endDateTimeUTC = new Date(baseDateUTC.getTime() + values.endTime);
    
    try {

      const payload = {
        startTime:startDateTimeUTC.toISOString(),
        endTime:endDateTimeUTC.toISOString(),
        employeeId: values.employeeId,
        status: values.status,
        date:  dateUtil(values.date).format('yyyy-mm-dd')
      };

      setLoading(true);
      await create<IAddAttendance, IAttendance>('attendances', payload);
      onDialogChange(dialogKey, false);
    } catch (error) {
        console.log(error)
      toast.error('Unable to add Attendance');
    } finally {
      setLoading(false);
    }
  };

  const selectedEmployee = employeeEntities.find((emp) => emp.id === form.watch('employeeId'));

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

  //   const selectedStatus = form.watch('status');

  //   const statusTypeOptions =
  //     selectedStatus === 'present' ? PRESENT_TYPES : selectedStatus === 'absent' ? ABSENT_TYPES : [];

  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog className="max-w-[500px]" dialogKey={dialogKey} title="Add Attendance">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-2 mb-10">
            <div className="mt-4 w-full">
              <SelectField
                isMandatory={true}
                name="employeeId"
                control={form.control}
                options={empOptions}
                label="Employee ID"
                placeholder="Select an employee"
              />
            </div>

            <div className="flex gap-4">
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
                <DateYearField
                  isMandatory={true}
                  maxYear={new Date().getFullYear()}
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
          <div className=" flex justify-center ml-1 gap-3">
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

export default AddAttendance;
