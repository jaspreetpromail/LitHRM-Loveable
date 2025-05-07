import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { get, search } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, LabelList } from 'recharts';
import { useAttendanceCalendarStore } from './attendance-store';
import { dateUtil } from '@/utils/date';
import { IWeeklyData } from '@/types/attandance';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WeeklyWorkChart = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [employeeAttendance, setEmployeeAttendance] = useState<any | null>(null);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const { setCurrentMonthDate } = useAttendanceCalendarStore();
  const [endDate, setDate] = useState<Date | undefined>(new Date());
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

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

  const renderCustomLabel = (props: any) => {
    const { x, y, width, value, name } = props;
    if (hoveredBar !== name) return null;

    return (
      <text x={x + width / 2} y={y - 10} fill="#333" textAnchor="middle" fontSize={12}>
        {`${value.toFixed(1)}h`}
      </text>
    );
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 w-max md:w-full md:ml-6 lg:ml-2 lg:w-full bg-white rounded-xl p-4 shadow-md my-4 overflow-x-scroll overflow-auto no-scrollbar">
      <div className="flex justify-between items-center gap-4 mb-4">
        <Typography variant="table" className="font-semibold">
          Working Hours Log
        </Typography>

        <div className="flex gap-2">
          <Button variant={'outline'} onClick={handlePrev} className="px-2 py-0 w-max rounded-full text-sm">
            <ChevronLeft size={18} />
          </Button>
          <div className="flex flex-col md:flex-row items-center text-right">
            <Typography variant="table">
              {employeeAttendance?.weekDates?.weekStart
                ? dateUtil(employeeAttendance.weekDates.weekStart).format('dd LLL')
                : ''}
              -
            </Typography>
            <Typography variant="table">
              {employeeAttendance?.weekDates?.weekEnd
                ? dateUtil(employeeAttendance.weekDates.weekEnd).format('dd LLL')
                : ''}
            </Typography>
          </div>
          <Button variant={'outline'} onClick={addSevenDays} className="px-2 py-0 w-max rounded-full text-sm">
            <ChevronRight size={18} />
          </Button>
        </div>
      </div>

      {isLoading && (
        <Typography variant="body-small" className="text-center">
          Loading...
        </Typography>
      )}
      <div className="h-64 md:h-[268px] lg:h-[270px] xl:h-[330px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barCategoryGap="15%">
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12 }}
              padding={{
                left: 10,
              }}
            />
            <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
            <Bar
              dataKey="hours"
              radius={[8, 8, 0, 0]}
              fill="#FF9149"
              isAnimationActive={false}
              onMouseOver={(data) => {
                if (data.name && typeof data.name === 'string') {
                  setHoveredBar(data.name);
                }
              }}
              onMouseOut={() => setHoveredBar(null)}
            >
              <LabelList content={renderCustomLabel} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex justify-center items-center space-x-2 text-sm">
        <div className="w-3 h-3 bg-primary rounded-full" />
        <Typography variant="table">Working Hours</Typography>
      </div>
    </div>
  );
};

export default WeeklyWorkChart;