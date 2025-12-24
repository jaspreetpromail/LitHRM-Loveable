import { useEffect, useState } from 'react';
import CustomDialog from '@/components/common/dialog';
import { Typography } from '@/components/common/typography';
import Loader from '@/components/common/loaders/loader';
import { useDialogStore } from '@/stores';
import { dateUtil } from '@/utils/date';

interface LeaveLog {
  id: string;
  action: 'created' | 'updated' | 'approved' | 'rejected' | 'cancelled' | 'deleted';
  performedBy: {
    id: string;
    fullName: string;
    imgUrl?: string;
  };
  performedAt: string;
  leaveDetails?: {
    leaveType?: string;
    fromDate?: string;
    toDate?: string;
    totalDays?: number;
    reason?: string;
  };
  comment?: string;
}

const STATIC_LOGS: LeaveLog[] = [
  {
    id: '1',
    action: 'created',
    performedBy: {
      id: 'emp1',
      fullName: 'John Doe',
    },
    performedAt: new Date('2024-12-01T09:00:00').toISOString(),
    leaveDetails: {
      leaveType: 'Sick Leave',
      fromDate: '05 Dec 2024',
      toDate: '07 Dec 2024',
      totalDays: 3,
      reason: 'Medical appointment and recovery'
    }
  },
   {
    id: '3',
    action: 'updated',
    performedBy: {
      id: 'emp1',
      fullName: 'John Doe',
    },
    performedAt: new Date('2024-12-02T14:15:00').toISOString(),
    leaveDetails: {
      leaveType: 'Sick Leave',
      fromDate: '05 Dec 2024',
      toDate: '08 Dec 2024',
      totalDays: 4,
      reason: 'Extended recovery period required'
    }
  },
  {
    id: '2',
    action: 'approved',
    performedBy: {
      id: 'admin1',
      fullName: 'Admin Smith',
    },
    performedAt: new Date('2024-12-02T10:30:00').toISOString(),
    comment: 'Approved as per company policy'
  }, 
];

const LeaveLogs = ({ dialogKey = 'leave-logs' }) => {
  const { dialogs, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<LeaveLog[]>([]);

  useEffect(() => {
    if (dialogs[dialogKey] && data) {
      setLoading(true);
      setTimeout(() => {
        setLogs(STATIC_LOGS);
        setLoading(false);
      }, 500);
    }
  }, [dialogs[dialogKey], data]);

  const getActionColor = (action: string) => {
    switch (action) {
      case 'approved': return 'bg-green-100 text-green-700';
      case 'rejected': return 'bg-red-100 text-red-700';
      case 'cancelled': return 'bg-yellow-100 text-yellow-700';
      case 'deleted': return 'bg-gray-100 text-gray-700';
      case 'updated': return 'bg-blue-100 text-blue-700';
      case 'created': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title="Leave Action History"
    >
      <div className="p-4 space-y-4">
        {loading ? (
          <Loader />
        ) : logs.length === 0 ? (
          <Typography variant="body" className="text-center text-gray-500">
            No action history available
          </Typography>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="box-shadow rounded-lg p-4 space-y-3 bg-white">
              <div className="flex justify-between items-center">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getActionColor(log.action)}`}>
                  {log.action.toUpperCase()}
                </span>
                <Typography variant="small" className="text-gray-500">
                  {dateUtil(log.performedAt).format('dd MMM yyyy, HH:mm')}
                </Typography>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Typography variant="small" className="font-semibold text-gray-700 min-w-[80px]">
                    {log.action === 'created' ? 'Applied by:' : 
                     log.action === 'approved' ? 'Approved by:' :
                     log.action === 'rejected' ? 'Rejected by:' :
                     log.action === 'cancelled' ? 'Cancelled by:' :
                     log.action === 'deleted' ? 'Deleted by:' :
                     log.action === 'updated' ? 'Updated by:' : 'Performed by:'}
                  </Typography>
                  <Typography variant="table" className='font-semibold'>
                    {log.performedBy.fullName}
                  </Typography>
                </div>

                <div className="flex items-start gap-2">
                  <Typography variant="small" className="font-semibold text-gray-700 min-w-[80px]">
                    Date & Time:
                  </Typography>
                  <Typography variant="table">
                    {dateUtil(log.performedAt).format('dd MMM yyyy')} at {dateUtil(log.performedAt).format('HH:mm')}
                  </Typography>
                </div>
              </div>

              {log.leaveDetails && (
                <div className="pt-3 border-t space-y-2">
                  <Typography variant="body-small" className="font-semibold text-gray-800 mb-2">
                    Leave Details:
                  </Typography>
                  
                  {log.leaveDetails.leaveType && (
                    <div className="flex items-start gap-2">
                      <Typography variant="small" className="font-medium text-gray-600 min-w-[100px]">
                        Leave Type:
                      </Typography>
                      <Typography variant="table">
                        {log.leaveDetails.leaveType}
                      </Typography>
                    </div>
                  )}

                  {log.leaveDetails.fromDate && log.leaveDetails.toDate && (
                    <div className="flex items-start gap-2">
                      <Typography variant="small" className="min-w-[100px]">
                        Duration:
                      </Typography>
                      <Typography variant="table" className="text-gray-800">
                        {log.leaveDetails.fromDate} to {log.leaveDetails.toDate}
                        {log.leaveDetails.totalDays && ` (${log.leaveDetails.totalDays} days)`}
                      </Typography>
                    </div>
                  )}

                  {log.leaveDetails.reason && (
                    <div className="flex items-start gap-2">
                      <Typography variant="small" className="font-medium text-gray-600 min-w-[100px]">
                        Reason:
                      </Typography>
                      <Typography variant="table">
                        {log.leaveDetails.reason}
                      </Typography>
                    </div>
                  )}
                </div>
              )}

              {log.comment && (
                <div className="pt-3 border-t">
                  <div className="flex items-start gap-2">
                    <Typography variant="small" className="font-medium text-gray-600 min-w-[80px]">
                      Comment:
                    </Typography>
                    <Typography variant="table">
                      "{log.comment}"
                    </Typography>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </CustomDialog>
  );
};

export default LeaveLogs;