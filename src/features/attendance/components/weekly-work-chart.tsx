import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { get, search } from '@/http/generic-api';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IWeeklyData } from '@/types/attandance';
import { IEmployee } from '@/types/employee';
import { dateUtil } from '@/utils/date';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAttendanceCalendarStore } from './attendance-store';

const WeeklyWorkChart = () => {
  const [isLoading, setLoading] = useState<boolean>(false);
  const [employeeAttendance, setEmployeeAttendance] = useState<IWeeklyData | null>(null);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const { setCurrentMonthDate } = useAttendanceCalendarStore();
  const [endDate, setDate] = useState<Date | undefined>(new Date());
  const { hasPermission } = useUserPermissionsStore();

  const fetchEmployee = async () => {
    try {
      if (!hasPermission('profiles', 'getMyProfile')) {
        return;
      }
      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      if (response && response.id) {
        if (endDate) fetch(response.id);
        setEmployeeId(response.id);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetch = async (id: string) => {
    try {
      if (!hasPermission('attendances', 'employeeAttendance')) {
        return;
      }
      setLoading(true);
      const response = await get<IWeeklyData>('attendances/employee', {
        serverPageInput: { query: { date: endDate } },
        id: id,
      });
      if (response) {
        setEmployeeAttendance(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const addSevenDays = () => {
    if (!endDate) return;
    const nextDate = new Date(endDate);
    nextDate.setDate(nextDate.getDate() + 7);
    setDate(nextDate);
  };

  const handlePrev = () => {
    if (!endDate) return;
    const prevDate = new Date(endDate);
    prevDate.setDate(prevDate.getDate() - 7);
    setDate(prevDate);
  };

  type WeeklyRecord = NonNullable<IWeeklyData['weeklyRecords']>[number];
  const chartData = (employeeAttendance?.weeklyRecords ?? []).map((record: WeeklyRecord) => ({
    name: record?.date ? dateUtil(record.date).format('LLL dd') : '',
    hours: record?.totalHours ?? 0,
  }));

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
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-1 xl:grid-cols-1 w-max md:w-full md:ml-6 lg:ml-2 lg:w-full bg-white rounded-xl p-4 shadow-md my-4 overflow-x-scroll overflow-auto no-scrollbar">
      <div className="flex justify-between items-center gap-4 mb-4">
        <Typography variant="table" className="font-semibold">
          Working Hours Log
        </Typography>

        <div className="flex gap-2">
          <Button variant="outline" onClick={handlePrev} className="px-2 py-0 w-max rounded-full text-sm">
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
          <Button variant="outline" onClick={addSevenDays} className="px-2 py-0 w-max rounded-full text-sm">
            <ChevronRight size={18} />
          </Button>
        </div>
      </div>

      {isLoading && (
        <Typography variant="body-small" className="text-center">
          Loading...
        </Typography>
      )}

      <div className="h-64 md:h-[268px] lg:h-[275px] xl:h-[370px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barCategoryGap="15%">
            <XAxis dataKey="name" tick={{ fontSize: 11 }} padding={{ left: 10 }} />
            <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: 'rgba(0, 0, 0, 0)' }}
              contentStyle={{
                backgroundColor: '#ffffff',
                borderRadius: '8px',
                padding: '4px 10px',
                boxShadow: '0px 4px 12px rgba(0, 0, 0, 0)',
                border: '1px solid #e5e7eb',
              }}
              itemStyle={{
                color: '#616a6b',
                fontWeight: 200,
                fontSize: 12,
              }}
              formatter={(value: number) => [`${value.toFixed(1)} hours`, '']}
              labelFormatter={() => ''}
            />

            <Bar dataKey="hours" radius={[8, 8, 0, 0]} fill="#FF9149" isAnimationActive={false} />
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
