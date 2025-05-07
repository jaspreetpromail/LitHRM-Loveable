import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { get, search } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bar, BarChart, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { useAttendanceCalendarStore } from './attendance-store';
import { dateUtil } from '@/utils/date';
import { IWeeklyData } from '@/types/attandance';

const WeeklyWorkChart = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [employeeAttendance, setEmployeeAttendance] = useState<any | null>(null);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const { setCurrentMonthDate } = useAttendanceCalendarStore();
  const [endDate, setDate] = useState<Date | undefined>(new Date());

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      if (response && response.id) {
        if (endDate) fetch(response.id);
        setEmployeeId(response.id);
      }
    } catch (error) {
      toast.error('Error getting Employees');
    } finally {
      setLoading(false);
    }
  };

  const fetch = async (id: string) => {
    try {
      setLoading(true);
      const response = await search<IWeeklyData>('attendances/employee', { query: { date: endDate } }, id);
      if (response) setEmployeeAttendance(response);
    } catch (error) {
      console.log(error);
      toast.error('Unable to get employee Attendance');
    } finally {
      setLoading(false);
    }
  };

  const addSevenDays = () => {
    if (!endDate) return;

    const selectedDate = new Date(endDate);
    selectedDate.setDate(selectedDate.getDate() + 7);

    const formatted = selectedDate;

    setDate(formatted);
  };

  const handlePrev = () => {
    if (!endDate) return;

    const selectedDate = new Date(endDate);
    selectedDate.setDate(selectedDate.getDate() - 7);

    const formatted = selectedDate;

    setDate(formatted);
  };

  const chartData =
    employeeAttendance?.weeklyRecords?.map((record: any) => ({
      name: dateUtil(record.date).format('LLL dd'),
      hours: record.totalHours,
      label: record.totalHours > 0 ? `${record.totalHours.toFixed(1)}h` : '',
    })) || [];

  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    if (employeeId && endDate) fetch(employeeId);
  }, [endDate, employeeId]);

  useEffect(() => {
    if (endDate) setCurrentMonthDate(endDate);
  }, [endDate]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 w-full md:w-[590px] md:ml-6 lg:ml-2 lg:w-full bg-white rounded-xl p-4 shadow-md my-4">
      <div className="flex justify-between items-center gap-4 mb-4">
        <Typography variant="body-small">Working Hours Log</Typography>
        <div className="flex gap-2">
          <Button variant={'outline'} onClick={handlePrev} className="px-2 py-1 w-max rounded-full text-sm">
            <ChevronLeft size={18} />
          </Button>
          <Button variant={'outline'} onClick={addSevenDays} className="px-2 py-1 w-max rounded-full text-sm">
            <ChevronRight size={18} />
          </Button>
        </div>
      </div>

      {isLoading && (
        <Typography variant="body-small" className="text-center">
          Loading...
        </Typography>
      )}
      <div className="h-64 md:h-[268px] lg:h-[270px] xl:h-[327px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
            <Bar dataKey="hours" radius={[8, 8, 0, 0]} fill="#FF9149" isAnimationActive={false}>
              <LabelList dataKey="label" position="top" />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex justify-center items-center space-x-2 text-sm">
        <div className="w-3 h-3 bg-primary rounded-full" />
        <Typography variant="body-small">Working Hours</Typography>
      </div>
    </div>
  );
};

export default WeeklyWorkChart;
