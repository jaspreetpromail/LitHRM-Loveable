import { Typography } from '@/components/common/typography';
import { Calendar } from '@/components/ui/calendar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { get, search } from '@/http/generic-api';
import { useAttendanceStore, useDialogStore, useHolidaysStore, useLeaveStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee } from '@/types/employee';
import { ILeave } from '@/types/leaves';
import { dateUtil, get12hoursFormat } from '@/utils/date';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import { ResponsiveContainer } from 'recharts';
import AttendanceDetails from './attendance-details';
import { IAttendance } from '@/types/attendance';
import { IHoliday } from '@/types/calender';

const LegendItem = ({ color, label }: { color: string; label: string }) => (
  <div className="flex items-center gap-1">
    <span className={`w-3 h-3 rounded-full ${color}`} />
    <span>{label}</span>
  </div>
);

const AttendanceCalendar = () => {
  const { entities, filters, setEntities, setFilters } = useAttendanceStore();
  const {
    entities: leaves,
    setEntities: setLeaves,
    filters: leaveFilters,
    setFilters: setLeaveFilters,
  } = useLeaveStore();
  const { entities: holidays, setEntities: setHolidays } = useHolidaysStore();
  const [employeeId, setEmployeeId] = useState<string>('');
  const { onDialogChange, dialogs } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();
  const [isLoading, setLoading] = useState<boolean>(false);

  const fetchEmployee = async () => {
    try {
      if (!hasPermission('profiles', 'getMyProfile')) {
        return;
      }
      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      if (response) {
        setEmployeeId(response.id);
        fetch(response.id);
        fetchLeaves();
        fetchHolidays();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetch = async (id: string) => {
    try {
      if (!hasPermission('attendances', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IAttendance>('attendances', {
        serverPaging: false,
        query: { employeeId: id, month: dateUtil(new Date()).format('yyyy-MM'), ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaves = async () => {
    const year = parseFloat(dateUtil(new Date()).format('yyyy'));
    const month = parseFloat(dateUtil(new Date()).format('M'));

    const startOfMonth = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    try {
      if (!hasPermission('leaves', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<ILeave>('leaves', {
        serverPaging: false,
        query: { status: 'approved', from: startOfMonth, to: endOfMonth, ...leaveFilters },
      });
      if (response) setLeaves(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchHolidays = async () => {
    try {
      if (!hasPermission('holidays', 'search')) {
        return;
      }
      setLoading(true);
      const response = await search<IHoliday>('holidays', {
        serverPaging: false,
      });
      if (response) {
        setHolidays(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const attendanceDetails = (item: IAttendance) => {
    onDialogChange('attendance-details', true, item);
  };

  const dates = entities?.map((atten) => ({
    ...atten,
    status: atten.status,
    date: dateUtil(atten.date).format('dd-MM-yyyy'),
  }));

  const leaveDates = leaves?.map((leave) => {
    const isWFH = leave.leaveType?.isWFH;
    const matchedDayType = leave.dates?.find((item) => item.dayType)?.dayType;

    return {
      fromDate: dateUtil(leave.fromDate).format('dd-MM-yyyy'),
      toDate: dateUtil(leave.toDate).format('dd-MM-yyyy'),
      status: isWFH ? 'wfh' : matchedDayType || '',
      type: leave.leaveType,
      dates: leave.dates,
    };
  });

  const holidaysDates = holidays?.map((holiday) => ({
    ...holiday,
    date: dateUtil(holiday.date).format('dd-MM-yyyy'),
    status: 'holiday',
  }));

  const handleMonthChange = (d: Date) => {
    setFilters({ ...filters, month: dateUtil(d).format('yyyy-MM') });

    const year = parseFloat(dateUtil(d).format('yyyy'));
    const month = parseFloat(dateUtil(d).format('M'));

    const startOfMonth = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    setLeaveFilters({ ...leaveFilters, from: startOfMonth, to: endOfMonth });
  };

  useEffect(() => {
    if (hasPermission('attendances', 'search')) {
      fetchEmployee();

      const today = new Date();
      const year = parseFloat(dateUtil(today).format('yyyy'));
      const month = parseFloat(dateUtil(today).format('M'));

      const startOfMonth = new Date(year, month - 1, 1, 0, 0, 0, 0);
      const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

      setLeaveFilters({
        ...leaveFilters,
        from: startOfMonth,
        to: endOfMonth,
      });

      if (hasPermission('leaves', 'search')) {
        fetchLeaves();
      }
    }
  }, []);

  useEffect(() => {
    if (employeeId) fetch(employeeId);
  }, [filters]);

  useEffect(() => {
    fetchLeaves();
  }, [leaveFilters]);

  const isToday = (date: Date): boolean => {
    const today = dateUtil(new Date()).format('dd-MM-yyyy');
    const dateStr = dateUtil(date).format('dd-MM-yyyy');
    return today === dateStr;
  };

  useEffect(() => {
    return () => {
      setFilters({});
    };
  }, []);

  return (
    <Fragment>
      <div className="w-full md:w-max lg:h-max xl:h-max 2xl:h-max my-4 bg-white shadow-md rounded-xl p-4 md:p-6 flex flex-col items-center justify-center ml-6 mr-2">
        <Typography variant="body" className="font-semibold mb-2">
          Attendance Calendar
        </Typography>

        <div className="w-full overflow-x-auto no-scrollbar">
          <div className="w-max">
            <ResponsiveContainer width="100%" height="100%">
              <Calendar
                disabled={(date) => date < new Date('1900-01-01')}
                showOutsideDays={true}
                className="p-0"
                onMonthChange={(d) => handleMonthChange(d)}
                classNames={{
                  cell: 'w-14 md:w-[72px] lg:w-10 xl:w-20 h-10 lg:h-8 xl:h-12 flex items-center justify-center',
                  day: 'text-xs sm:text-sm font-medium',
                  day_selected: 'bg-blue-500 text-white',
                  day_outside: 'text-gray-400',
                  head_cell:
                    'w-14 md:w-[72px] lg:w-10 xl:w-20 h-10 lg:h-8 xl:h-12 text-gray-500 font-normal text-xs text-center flex justify-center items-center',
                }}
                components={{
                  Day: ({ date }) => {
                    const dateStr = dateUtil(date).format('dd-MM-yyyy');
                    const attendance = dates.find((entry) => entry.date === dateStr);

                    const leave = leaveDates.find((entry) => dateStr >= entry.fromDate && dateStr <= entry.toDate);

                    const holiday = holidaysDates.find((entry) => entry.date === dateStr);
                    const weekDay = dateUtil(date).format('EEEE');
                    const loading = isLoading ? 'loading' : '';

                    const status =
                      loading || leave?.status || holiday?.status || attendance?.status || weekDay || 'No Status';

                    let tooltipContent = '';
                    let content = {};
                    let cellStyle = '';
                    switch (status) {
                      case 'Sunday':
                        tooltipContent = 'Weekend';
                        cellStyle = 'bg-white px-2 py-1 rounded-xl box-shadow text-gray-500 w-10 h-9';
                        break;
                      case 'loading':
                        tooltipContent = 'Weekend';
                        cellStyle =
                          'animate-pulse bg-gray-500/10 px-2 py-1 rounded-xl box-shadow text-gray-500 w-10 h-9';
                        break;
                      case 'Saturday':
                        tooltipContent = 'Weekend';
                        cellStyle = 'bg-white px-2 py-1 rounded-xl box-shadow text-gray-500 w-10 h-9';
                        break;
                      case 'checkedIn':
                        tooltipContent = 'Employee checked in';
                        cellStyle = 'bg-yellow-100 px-2 py-1 rounded-xl box-shadow text-yellow-500 w-10 h-9';
                        break;
                      case 'checkedOut':
                        content = {
                          status: 'Checked out',
                          startTime: attendance?.startTime ? get12hoursFormat(attendance.startTime, 'hh:mm a') : 'N/A',
                          EndTime: attendance?.endTime ? get12hoursFormat(attendance.endTime, 'hh:mm a') : 'N/A',
                        };
                        cellStyle = 'bg-green-100 px-2 py-1 rounded-xl box-shadow text-green-500 w-10 h-9';
                        break;
                      case 'full':
                        content = {
                          leaveType: leave?.type?.name,
                          status: leave?.status,
                          fromDate: leave?.fromDate,
                          toDate: leave?.toDate,
                        };
                        cellStyle = 'bg-red-100 px-2 py-1 rounded-xl box-shadow text-red-500 w-10 h-9';
                        break;
                      case 'wfh':
                        content = {
                          leaveType: leave?.type.isWFH ? 'Work from home' : leave?.type?.name,
                          status: leave?.status,
                          fromDate: leave?.fromDate,
                          toDate: leave?.toDate,
                        };
                        cellStyle = 'bg-yellow-100 px-2 py-1 rounded-xl box-shadow text-yellow-500 w-10 h-9';
                        break;
                      case 'short':
                        content = {
                          leaveType: leave?.type.isWFH ? 'Work from home' : leave?.type?.name,
                          status: leave?.status,
                          fromDate: leave?.fromDate,
                          toDate: leave?.toDate,
                        };
                        cellStyle = 'bg-pink-100 px-2 py-1 rounded-xl box-shadow text-yellow-500 w-10 h-9';
                        break;
                      case 'half':
                        content = {
                          leaveType: leave?.type.isWFH ? 'Work from home' : leave?.type?.name,
                          status: leave?.status,
                          fromDate: leave?.fromDate,
                          toDate: leave?.toDate,
                        };
                        cellStyle = 'bg-purple-100 px-2 py-1 rounded-xl box-shadow text-purple-500 w-10 h-9';
                        break;
                      case 'missedSwipe':
                        content = {
                          status: 'Missed Swipe',
                          startTime: attendance?.startTime ? get12hoursFormat(attendance.startTime, 'hh:mm a') : 'N/A',
                        };
                        cellStyle = 'bg-gray-100 px-2 py-1 rounded-xl box-shadow text-gray-500 w-10 h-9';
                        break;
                      case 'holiday':
                        content = {
                          event: holiday?.reason,
                          eventType: holiday?.type,
                        };
                        cellStyle = 'bg-blue-100 px-2 py-1 rounded-xl box-shadow text-blue-500 w-10 h-9';
                        break;
                      default:
                        tooltipContent = 'No Details Available';
                        cellStyle = '';
                    }

                    return (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div
                              className={`flex items-center justify-center text-xs sm:text-sm font-medium ${cellStyle} ${
                                isToday(date) ? 'text-primary' : ''
                              }`}
                              onClick={() => {
                                if (
                                  (attendance?.status === 'checkedOut' || attendance?.status === 'missedSwipe') &&
                                  leave?.status !== 'leave'
                                ) {
                                  attendanceDetails(attendance);
                                } else if (leave) {
                                  console.log(leave);
                                }
                              }}
                            >
                              {date.getDate()}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent className="bg-gray-100 flex flex-col shadow-md">
                            <Typography variant="small" className="text-gray-700">
                              {tooltipContent}
                            </Typography>

                            {Object.entries(content || {}).map(([key, value], i) => (
                              <Typography key={key} variant="small" className="text-gray-700 capitalize">
                                {key} : {value as any}
                              </Typography>
                            ))}
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    );
                  },
                }}
              />
            </ResponsiveContainer>
          </div>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-5 justify-center items-center gap-3 mt-4 text-xs text-gray-600">
          <LegendItem color="bg-yellow-400" label="Work from Home" />
          <LegendItem color="bg-red-300" label="On Leave" />
          <LegendItem color="bg-gray-300" label="MissedSwipe" />
          <LegendItem color="bg-green-300" label="CheckedOut" />
          <LegendItem color="bg-blue-300" label="Holidays" />
        </div>
      </div>
      {dialogs['attendance-details'] && <AttendanceDetails dialogKey="attendance-details" />}
    </Fragment>
  );
};

export default AttendanceCalendar;
