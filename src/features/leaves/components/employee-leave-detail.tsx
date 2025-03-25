import CustomDialog from '@/components/common/dialog';
import { Typography } from '@/components/common/typography';
import { useDialogStore } from '@/stores';
import { dateUtil } from '@/utils/date';

interface EmployeeLeaveDetailsProps {
  dialogKey: string;
}

const EmployeeLeaveDetails: React.FC<EmployeeLeaveDetailsProps> = ({ dialogKey }) => {
  const { dialogs, data } = useDialogStore();

  return (
    <CustomDialog className="max-w-[500px] " dialogKey={dialogKey} title="Leave Detail">
      <div className="p-6 bg-white space-y-4 max-h-[95%] overflow-y-auto no-scrollbar">
        {/* Subject */}
        <div className="flex items-start gap-2 font-semibold">
          <Typography variant="small" className="font-bold">
            Subject:
          </Typography>
          <Typography variant="small" className="text-gray-800 text-right">
            {data?.subject || 'N/A'}
          </Typography>
        </div>

        {/* Reason */}
        <div className="flex items-start gap-1">
          <Typography variant="small" className="">
            Reason:
          </Typography>
          <Typography variant="small" className="text-gray-800 break-words max-w-full overflow-hidden text-ellipsis">
            {data?.reason || 'N/A'}
          </Typography>
        </div>

        {/* Leave Type */}
        <div className="flex justify-between items-center">
          <Typography variant="small" className="">
            Leave Type:
          </Typography>
          <Typography variant="small" className="text-gray-800">
            {data?.leaveType?.name || 'N/A'}
          </Typography>
        </div>

        {/* From Date */}
        <div className="flex justify-between items-center">
          <Typography variant="small" className="">
            From Date:
          </Typography>
          <Typography variant="small" className="text-gray-800">
            {dateUtil(data?.fromDate).format('dd-MM-yyyy')}
          </Typography>
        </div>

        {/* To Date */}
        <div className="flex justify-between items-center">
          <Typography variant="small" className="">
            To Date:
          </Typography>
          <Typography variant="small" className="text-gray-800">
            {dateUtil(data?.toDate).format('dd-MM-yyyy')}
          </Typography>
        </div>

        {/* Status */}
        <div className="flex justify-between items-center">
          <Typography variant="small" className="">
            Status:
          </Typography>
          <Typography
            variant="small"
            className={`text-xs font-medium px-3 py-1 rounded-full ${
              data?.status === 'pending'
                ? 'bg-yellow-100 text-yellow-600'
                : data?.status === 'approved'
                  ? 'bg-green-100 text-green-600'
                  : 'bg-red-100 text-red-600'
            }`}
          >
            {data?.status || 'N/A'}
          </Typography>
        </div>

        {/* Dates Section */}
        <div>
          <Typography variant="small" className=" mb-2">
            Selected Dates:
          </Typography>
          <div className="space-y-2">
            {data?.dates?.length > 0 ? (
              data?.dates.map((day: { date?: string; dayType?: string; timeOfDay?: string }, index: number) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-100 rounded-lg">
                  <Typography variant="small" className="text-gray-700">
                    {day?.date}
                  </Typography>
                  <Typography variant="small" className="text-gray-700">
                    {day?.dayType}
                    {day?.timeOfDay && <span> ({day?.timeOfDay})</span>}
                  </Typography>
                </div>
              ))
            ) : (
              <Typography variant="small" className="text-gray-500">
                No dates selected.
              </Typography>
            )}
          </div>
        </div>
      </div>
    </CustomDialog>
  );
};

export default EmployeeLeaveDetails;
