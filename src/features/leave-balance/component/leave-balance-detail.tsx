import CustomDialog from '@/components/common/dialog';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { get } from '@/http/generic-api';
import { useDialogStore, useLeaveBalanceStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ILeaveBalanceLog } from '@/types/leave-management';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface LeaveBalanceDetailsProps {
  dialogKey?: string;
}

interface ServerPageModel<T> {
  items: T;
  totalRecords: number;
  pageNo: number;
  pageSize: number;
}

const LeaveBalanceDetail: React.FC<LeaveBalanceDetailsProps> = ({ dialogKey = 'leave-balance-detail' }) => {
  const { dialogs, data } = useDialogStore();
  const { pageNo, pageSize } = useLeaveBalanceStore();
  const [loading, setLoading] = useState<boolean>(false);
  const [leaveLogs, setLeaveLogs] = useState<ILeaveBalanceLog[]>([]);

  const fetchLogs = async () => {
    if (!data?.id) return;

    try {
      setLoading(true);
      const response = await get<ServerPageModel<ILeaveBalanceLog[]>>(`leaveBalances/${data.id}/getLogs`);

      if (response?.items) {
        setLeaveLogs(response.items);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dialogs[dialogKey] && data) {
      fetchLogs();
    }
  }, [dialogs, dialogKey, data, pageNo, pageSize]);

  return (
    <CustomDialog
      className="max-w-[350px] md:max-w-[500px] max-h-[600px] overflow-auto no-scrollbar rounded-md"
      dialogKey={dialogKey}
      title="Leave Logs"
    >
      <div className="max-w-[700px] p-2 items-center justify-center rounded-lg space-y-6 mt-4">
        {loading ? (
          <Loader />
        ) : leaveLogs.length === 0 ? (
          <div className='flex items-center justify-center'>
            <Typography variant="body" className="text-gray-500">
              No leave logs
            </Typography>
          </div>
        ) : (
          leaveLogs.map((log) => (
            <div key={log.id} className="space-y-4 border rounded-lg py-4">
              {/* Action & Balance */}
              <div className="flex items-center justify-between mb-2 px-6">
                <Typography
                  variant="body"
                  className={`font-medium px-4 py-1 rounded-full ${log.action === 'approved' || log.action === 'credited'
                      ? 'bg-green-100 text-green-500'
                      : log.action === 'rejected' || log.action === 'debited'
                        ? 'bg-red-100 text-red-500'
                        : log.action === 'cancelled'
                          ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-gray-100 text-gray-600'
                    }`}
                >
                  {log.action || '--'}
                </Typography>
                <Typography variant="table">Balance: {log.balanceChanged || '--'}</Typography>
              </div>

              {/* Previous Balance */}
              <div className="flex items-center justify-between px-6">
                <Typography variant="body-small" className="font-medium">
                  Previous Balance
                </Typography>
                <Typography variant="table">{log.previousBalance || '--'}</Typography>
              </div>

              {/* New Balance */}
              <div className="flex items-center justify-between px-6">
                <Typography variant="body-small" className="font-medium">
                  New Balance
                </Typography>
                <Typography variant="table">{log.newBalance || '--'}</Typography>
              </div>

              <div className="flex items-center justify-between px-6">
                <Typography variant="body-small" className="font-medium">
                  Type
                </Typography>
                <Typography variant="table">{log.type || '--'}</Typography>
              </div>

              {/* Leave Type */}
              <div className="flex items-center justify-between gap-4 px-6">
                <Typography variant="body-small" className="font-medium">
                  Leave Type
                </Typography>
                <Typography variant="table">{log.leaveType || '--'}</Typography>
              </div>

              {/* Leave Dates */}
              <div className="border-t pt-4 px-6">
                {log.leave.map((l, index) => (
                  <div key={index} className="flex justify-between py-1">
                    <Typography variant="body-small" className="font-medium">
                      Day {index + 1} — {l.date}
                    </Typography>
                    <Typography variant="table">{l.dayType || '--'}</Typography>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </CustomDialog>
  );
};

export default LeaveBalanceDetail;
