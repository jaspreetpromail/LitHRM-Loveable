import { Typography } from '@/components/common/typography';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Fragment } from 'react/jsx-runtime';
 

const LegendItem = ({ color, label }: { color: string; label: string }) => (
  <div className="flex items-center gap-1">
    <span className={`w-3 h-3 rounded-full ${color}`} />
    <span>{label}</span>
  </div>
);
const attendanceData = [
    { 'date': '2025-04-25', 'status': 'present' },
    { 'date': '2025-04-26', 'status': 'onLeave' },
    { 'date': '2025-04-27', 'status': 'missedClockIn' },
    { 'date': '2025-04-28', 'status': 'missedClockOut' },
    // Add more data as necessary...
  ];
  
  // Function to check the attendance status for a given date
  const getStatus = (date: Date) => {
    const formattedDate = date.toISOString().split('T')[0]; // Format date as 'YYYY-MM-DD'
    const attendance = attendanceData.find((entry) => entry.date === formattedDate);
    
    return attendance ? attendance.status : null; // Return status or null if no attendance data
  };
  
  // Function to return a boolean based on the status
  const isPresent = (date: Date) => getStatus(date) === 'present';
  const isOnLeave = (date: Date) => getStatus(date) === 'onLeave';
  const isMissedClockIn = (date: Date) => getStatus(date) === 'missedClockIn';
  const isMissedClockOut = (date: Date) => getStatus(date) === 'missedClockOut';
  

const AttendanceCalendar = () => {
  return (
    <Fragment>
      <div className="my-4 ml-2 bg-white shadow-md rounded-xl flex flex-col items-center overflow-auto no-scrollbar">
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
            present: isPresent,
            onLeave: isOnLeave,
            missedClockIn: isMissedClockIn,
            missedClockOut: isMissedClockOut,
          }}
          modifiersClassNames={{
            present: 'bg-green-200 p-2 rounded-full', // Green color for present
            onLeave: 'bg-yellow-200 p-2 rounded-full', // Yellow color for onLeave
            missedClockIn: 'bg-pink-200 p-2 rounded-full', // Red color for missedClockIn
            missedClockOut: 'bg-orange-200 p-2 rounded-full', // Orange color for missedClockOut
          }}
    
        />

        <div className="flex justify-center items-center gap-4 mt-3 pb-3 text-xs">
          <LegendItem color="bg-green-400" label="Present" />
          <LegendItem color="bg-yellow-300" label="On Leave" />
          <LegendItem color="bg-pink-300" label="Missed Clock-Ins" />
          <LegendItem color="bg-orange-300" label="Missed Clock-outs" />
        </div>
      </div>
    </Fragment>
  );
};

export default AttendanceCalendar;
