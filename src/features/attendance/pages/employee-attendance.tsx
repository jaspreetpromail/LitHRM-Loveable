import SEO from '@/components/common/seo';
import { Typography } from '@/components/common/typography';
import Header, { HeaderPageTitle } from '@/features/shared/header';
import { useSidebarStore } from '@/stores';
import cn from '@/utils/cn';
import { Fragment } from 'react/jsx-runtime';
import AttendanceCalendar from '../components/attendance-calendar';
import WeeklyWorkChart from '../components/weekly-work-chart';
import { useEffect, useState } from 'react';
import { useAttendanceCalendarStore } from '../components/attendance-store';
import { get, search } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';
import toast from 'react-hot-toast';
import { IWeeklyData } from '@/types/attandance';
import { useUserPermissionsStore } from '@/stores/user-permissions';


const EmployeeAttendance = () => { 
  const [loading, setLoading] = useState<boolean>(false);
  const { expanded } = useSidebarStore();
  const [employeeAttendance, setEmployeeAttendance] = useState<IWeeklyData | null>(null);
  const [employeeId, setEmployeeId] = useState<string | null>(null);
  const { currentMonthDate } = useAttendanceCalendarStore();
  const { hasPermission } = useUserPermissionsStore();

  const fetchEmployee = async () => {
    try {
      if (!hasPermission('profiles', 'getMyProfile')) {
        return;
      }
      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      if (response && response.id) {
        if (currentMonthDate) fetch(response.id);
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
      const response = await search<IWeeklyData>('attendances/employee', { query: { date: currentMonthDate ? currentMonthDate : new Date() } },
        id,
      );
      if (response) setEmployeeAttendance(response as IWeeklyData);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasPermission('attendances', 'employeeAttendance')) fetchEmployee();
  }, []);

  useEffect(() => {
    if (employeeId && hasPermission('attendances', 'employeeAttendance')) fetch(employeeId);
  }, [currentMonthDate, employeeId]);

  return (
    <Fragment>
      <Header>
        <HeaderPageTitle>Attendance</HeaderPageTitle>
        <img src="/images/ic_notify.svg" className="h-4 w-4 mr-2" alt="" />
      </Header>
      <SEO title="Attendance | Bteam" description="Attendance page for Bteam" name="Bteam" type="webapp" />

      <Fragment>
        <div
          className={cn(
            'flex flex-col justify-between bg-gray-100 rounded-lg shadow-lg h-[calc(100dvh-100px)] sm:h-[calc(100dvh-100px)] md:h-[calc(100dvh-100px)] lg:h-[calc(100dvh-100px)] xl:h-[calc(100dvh-110px)] overflow-y-scroll overflow-x-scroll duration-500 transition-all no-scrollbar',
            expanded ? 'w-[calc(100dvw-304px)]' : 'w-[calc(100dvw-129px)]',
          )}
        >
          <div className="flex flex-col lg:flex-row mr-8">
            <div className="">
              <AttendanceCalendar />
            </div>
            <div className="mr-8 lg:mr-0 ml-6 md:ml-1 ">
              <WeeklyWorkChart />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 px-4 sm:px-6 py-6">
            {loading ? (
              <LoadingSkeleton />
            ) : (
              <div className="flex lg:h-[80px] xl:h-[80px] 2xl:h-[80px] items-center justify-center gap-2 p-2 bg-white rounded-xl shadow-md text-center transition-transform hover:scale-[1.02]">
                <img src="/images/attendance-ic.svg" alt="" className="h-10 w-10" />
                <Typography variant="body" className="font-medium">
                  {employeeAttendance?.summary?.weeklyWorkingDays}
                </Typography>
                <Typography variant="small" className="text-gray-600">
                  Days Present this week
                </Typography>
              </div>
            )}

            {loading ? (
              <LoadingSkeleton />
            ) : (
              <div className="flex items-center justify-center gap-2 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
                <img src="/images/g-clock-ic.svg" alt="" className="h-10 w-10" />
                <Typography variant="body" className="font-medium">
                  {employeeAttendance?.summary?.weeklyWorkingHours}
                </Typography>
                <Typography variant="small" className="text-gray-600">
                  Hours Worked this week
                </Typography>
              </div>
            )}

            {loading ? (
              <LoadingSkeleton />
            ) : (
              <div className="flex items-center justify-center gap-2 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
                <img src="/images/r-clock-1c.svg" alt="" className="h-10 w-10" />
                <Typography variant="body" className="font-medium">
                  {employeeAttendance?.summary?.missedCheckIn}
                </Typography>
                <Typography variant="small" className="text-gray-600">
                  Missed Check-in this week
                </Typography>
              </div>
            )}

            {loading ? (
              <LoadingSkeleton />
            ) : (
              <div className="flex items-center justify-center gap-2 bg-white rounded-xl shadow-md p-2 text-center transition-transform hover:scale-[1.02]">
                <img src="/images/r-clock-1c.svg" alt="" className="h-10 w-10" />
                <Typography variant="body" className="font-medium">
                  {employeeAttendance?.summary?.missedCheckOut}
                </Typography>
                <Typography variant="small" className="text-gray-600">
                  Missed Check-out this week
                </Typography>
              </div>
            )}
          </div>
        </div>
      </Fragment>
    </Fragment>
  );
};
export default EmployeeAttendance;

export function LoadingSkeleton({ className }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('animate-pulse rounded-md bg-gray-500/10 w-full h-10 xl:h-24', className)} />;
}
