import { Typography } from '@/components/common/typography';
import { Calendar } from '@/components/ui/calendar';
import { get, search } from '@/http/generic-api';
import { useAttendanceStore, useDialogStore } from '@/stores';
import { IAttendance, IEmployee } from '@/types/employee';
import { dateUtil, get12hoursFormat } from '@/utils/date';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';
import { ResponsiveContainer } from 'recharts';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import AttendanceDetails from './attendance-details';

const LegendItem = ({ color, label }: { color: string; label: string }) => (
  <div className="flex items-center gap-1">
    <span className={`w-3 h-3 rounded-full ${color}`} />
    <span>{label}</span>
  </div>
);

const AttendanceCalendar = () => {
  const { entities, pageNo, pageSize, filters, setEntities } = useAttendanceStore();
  const [isLoading, setLoading] = useState<boolean>(false);
  const { onDialogChange } = useDialogStore();

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      if (response) {
        fetch(response.id);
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
      const response = await search<IAttendance>('attendances', {
        serverPaging: false,
        query: { employeeId: id, ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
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

  useEffect(() => {
    fetchEmployee();
  }, []);

  const isToday = (date: Date): boolean => {
    const today = dateUtil(new Date()).format('dd-MM-yyyy');
    const dateStr = dateUtil(date).format('dd-MM-yyyy');
    return today === dateStr;
  };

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
              className='p-0'
                classNames={{
                  cell: 'w-14 md:w-[72px] lg:w-12 xl:w-24 h-10 lg:h-10 xl:h-12 flex items-center justify-center border',
                  day: 'text-xs sm:text-sm font-medium',
                  day_selected: 'bg-blue-500 text-white',
                  day_outside: 'text-gray-400',
                  head_cell:
                    'w-14 md:w-[72px] lg:w-12 xl:w-24 h-10 lg:h-10 xl:h-14 text-gray-500 border font-normal text-xs text-center flex justify-center items-center',
                  day_today: 'text-primary',
                }}
                modifiers={{
                  missedSwipe: (date: Date) => {
                    const dateSt = dateUtil(date).format('dd-MM-yyyy');
                    return dates.some((entry) => entry.status === 'missedSwipe' && entry.date === dateSt);
                  },
                  leave: (date: Date) => {
                    const dateSt = dateUtil(date).format('dd-MM-yyyy');
                    return dates.some((entry) => entry.status === 'leave' && entry.date === dateSt);
                  },
                  checkedOut: (date: Date) => {
                    const dateSt = dateUtil(date).format('dd-MM-yyyy');
                    return dates.some((entry) => entry.status === 'checkedOut' && entry.date === dateSt);
                  },
                  checkedIn: (date: Date) => {
                    const dateSt = dateUtil(date).format('dd-MM-yyyy');
                    return dates.some((entry) => entry.status === 'checkedIn' && entry.date === dateSt);
                  },
                }}
                modifiersClassNames={{
                  checkedIn: 'bg-yellow-200 px-2 py-1 rounded-full',
                  leave: 'bg-red-200 px-2 py-1 rounded-full',
                  missedSwipe: 'bg-gray-200 px-2 py-1 rounded-full',
                  checkedOut: 'bg-green-200 px-2 py-1 rounded-full',
                }}
                components={{
                  Day: ({ date }) => {
                    const dateStr = dateUtil(date).format('dd-MM-yyyy');
                    const attendance = dates.find((entry) => entry.date === dateStr);
                    const status = attendance?.status || 'No Status';
                    let tooltipContent = '';
                    let content = {};
                    let cellStyle = '';

                    switch (status) {
                      case 'checkedIn':
                        tooltipContent = 'Employee checked in';
                        cellStyle = 'bg-yellow-200 px-2 py-1 rounded-full';
                        break;
                      case 'checkedOut':
                        content ={ status: 'Checked out',  startTime: attendance?.startTime ? get12hoursFormat(attendance.startTime, 'hh:mm a') : 'N/A' , EndTime: attendance?.endTime ? get12hoursFormat(attendance.endTime, 'hh:mm a') : 'N/A'};
                        cellStyle = 'bg-green-200 px-2 py-1 rounded-full';
                        break;
                      case 'leave':
                        tooltipContent = 'Employee on leave';
                        cellStyle = 'bg-red-200 px-2 py-1 rounded-full';
                        break;
                      case 'missedSwipe':
                        content = { status: 'Missed Swipe', startTime: attendance?.startTime ? get12hoursFormat(attendance.startTime, 'hh:mm a') : 'N/A' };
                        cellStyle = 'bg-gray-200 px-2 py-1 rounded-full';
                        break;
                      default:
                        tooltipContent = 'No attendance data';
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
                                if (attendance) {
                                  attendanceDetails(attendance);
                                  console.log(attendance);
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
        <div className="flex flex-wrap justify-center items-center gap-3 mt-4 text-xs">
          <LegendItem color="bg-yellow-400" label="CheckedIn" />
          <LegendItem color="bg-red-300" label="On Leave" />
          <LegendItem color="bg-gray-300" label="MissedSwipe" />
          <LegendItem color="bg-green-300" label="CheckedOut" />
        </div>
      </div>
      <AttendanceDetails dialogKey="attendance-details" />
    </Fragment>
  );
};

export default AttendanceCalendar;
