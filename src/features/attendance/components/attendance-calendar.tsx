import { Typography } from '@/components/common/typography';
import { Calendar } from '@/components/ui/calendar';
import { get, search } from '@/http/generic-api';
import { useAttendanceStore } from '@/stores';
import { IAttendance, IEmployee } from '@/types/employee';
import { dateUtil } from '@/utils/date';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Fragment } from 'react/jsx-runtime';

const LegendItem = ({ color, label }: { color: string; label: string }) => (
  <div className="flex items-center gap-1">
    <span className={`w-3 h-3 rounded-full ${color}`} />
    <span>{label}</span>
  </div>
);

const AttendanceCalendar = () => {
  const { entities, pageNo, pageSize, filters, setEntities } = useAttendanceStore();
  const [isLoading, setLoading] = useState<boolean>(false);
  

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      const response = await get<IEmployee>('profiles/me');
      if (response) {
        fetch(response.id);
      }
    } catch (error) {
      toast.error('Error getting Employees ');
    } finally {
      setLoading(false);
    }
  };

  const fetch = async (id: string) => {
    try {
      setLoading(true);
      const response = await search<IAttendance>('attendances', {
      serverPaging:false,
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

  const dates = entities?.map((atten) => ({
    status: atten.status,
    date: dateUtil(atten.date).format('dd-MM-yyyy'),
  }));
  
  useEffect(() => {
    fetchEmployee();
  }, []);

  return (
    <Fragment>
      <div className="w-max md:w-full my-4 md:ml-2 bg-white shadow-md rounded-xl flex flex-col items-center overflow-auto no-scrollbar">
        <Typography variant="body" className="font-semibold pt-1">
          Attendance Calendar
        </Typography>
        <Calendar
          classNames={{
            cell: 'w-16 h-10 flex items-center justify-center border',
            day: 'text-xs font-medium',
            day_selected: 'bg-blue-500 text-white',
            day_outside: 'text-gray-400',
            head_cell: 'w-16 h-7 text-gray-500 border font-normal text-xs text-center flex justify-center items-center',
            day_today: 'text-primary',
          }}
          modifiers={{
            missedSwipe: (date: Date) => {
                const dateSt = dateUtil(date).format('dd-MM-yyyy');
                return dates.some((entry) =>  entry.status === 'missedSwipe' && entry.date === dateSt);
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
            checkedIn: 'bg-yellow-200 px-3 py-2 rounded-full',
            leave: 'bg-red-200 px-3 py-2 rounded-full',
            missedSwipe: 'bg-gray-200 px-3 py-2 rounded-full',
            checkedOut: 'bg-green-200 px-3 py-2 rounded-full',
          }}
        />

        <div className="flex justify-center items-center gap-4 mt-3 pb-3 text-xs">
          <LegendItem color="bg-yellow-400" label="CheckedIn" />
          <LegendItem color="bg-red-300" label="On Leave" />
          <LegendItem color="bg-gray-300" label="MissedSwipe" />
          <LegendItem color="bg-green-300" label="CheckedOut" />
        </div>
      </div>
    </Fragment>
  );
};

export default AttendanceCalendar;
