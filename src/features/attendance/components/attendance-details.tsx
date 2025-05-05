import CustomDialog from '@/components/common/dialog';
import { Typography } from '@/components/common/typography';
import { useDialogStore } from '@/stores';
import { dateUtil, get12hoursFormat } from '@/utils/date';

interface AttendanceDetailsProps {
  dialogKey: string;
}

const AttendanceDetails: React.FC<AttendanceDetailsProps> = ({ dialogKey }) => {
  const { dialogs, data } = useDialogStore();

  return (
    <CustomDialog className="max-w-[500px] " dialogKey={dialogKey} title="Attendance Detail">
      <div className="p-6 bg-white space-y-4 max-h-[95%] overflow-y-auto no-scrollbar">
        <div className="flex justify-between items-center">
          <Typography variant="small" className="">
            Date:
          </Typography>
          <Typography variant="small" className="text-gray-800">
            {data?.date}
          </Typography>
        </div>

        <div className="flex justify-between items-center">
          <Typography variant="small" className="">
            Start Time :
          </Typography>
          <Typography variant="small" className="text-gray-800">
            {data?.startTime ? get12hoursFormat(data.startTime, 'hh:mm a') : '---'}
          </Typography>
        </div>

        <div className="flex justify-between items-center">
          <Typography variant="small" className="">
            End Time :
          </Typography>
          <Typography variant="small" className="text-gray-800">
            {data?.endTime ? get12hoursFormat(data.endTime, 'hh:mm a') : '---'}
          </Typography>
        </div>

        <div className="flex justify-between items-center">
          <Typography variant="small" className="">
            Total Hours :
          </Typography>
          <Typography variant="small" className="text-gray-800">
            {data?.totalHours || '---'}
          </Typography>
        </div>

        <div className="flex justify-between items-center">
          <Typography variant="small">Status:</Typography>
          <Typography
            variant="small"
            className={`text-xs font-medium px-3 py-1 rounded-full ${
              data?.status === 'checkedIn'
                ? 'bg-yellow-200 text-yellow-500'
                : data?.status === 'leave'
                  ? 'bg-red-200 text-red-500'
                  : data?.status === 'missedSwipe'
                    ? 'bg-gray-200 text-gray-500'
                    : data?.status === 'checkedOut'
                      ? 'bg-green-200 text-green-500'
                      : 'bg-gray-100 text-gray-600'
            }`}
          >
            {data?.status ? data.status.charAt(0).toUpperCase() + data.status.slice(1) : 'N/A'}
          </Typography>
        </div>
      </div>
    </CustomDialog>
  );
};

export default AttendanceDetails;
