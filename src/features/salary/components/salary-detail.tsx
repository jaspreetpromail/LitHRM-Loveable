import CustomDialog from '@/components/common/dialog';
import Loader from '@/components/common/loaders/loader';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { get } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ISalary } from '@/types/salary';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';

interface salaryDetailsProps {
  dialogKey: string;
}

const SalaryDetail: React.FC<salaryDetailsProps> = ({ dialogKey }) => {
  const { dialogs, data } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();

  const [loading, setLoading] = useState<boolean>(false);
  const [salaryData, setSalaryData] = useState<ISalary | null>(null);

  const fetch = async () => {
    const salariesId = data?.id as string;
    try {
      if (!hasPermission('salaries', 'get')) {
        return;
      }
      setLoading(true);
      const response = await get<ISalary>('salaries', { id: salariesId });
      if (response) setSalaryData(response);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [dialogs[dialogKey], data]);

  return (
    <CustomDialog
      className="max-w-[350px] md:max-w-[500px] overflow-auto no-scrollbar rounded-md"
      dialogKey={dialogKey}
      title="Salary Detail"
    >
      {loading ? (
        <div className="flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <div className="p-6 space-y-4">
          <div className="flex justify-between">
            <div className="flex gap-3 items-center">
              <Avatar className="border border-theme-border">
                <AvatarImage className="object-cover object-top" src={salaryData?.employee?.imgUrl} />
                <AvatarFallback>
                  <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <Typography variant="body-small" className="font-semibold">
                  {salaryData?.employee?.employeeId || 'N/A'}
                </Typography>
                <Typography variant="small">{salaryData?.employee?.fullName || 'N/A'}</Typography>
              </div>
            </div>
            <div
              className={cn(
                ' capitalize w-max h-10 px-3 py-1 rounded-xl text-xs flex justify-center items-center',
                data?.status === 'draft' && 'bg-red-200 text-red-500',
                data?.status === 'reviewed' && 'bg-yellow-200 text-yellow-500',
                data?.status === 'paid' && 'bg-green-200 text-green-500',
              )}
            >
              {salaryData?.status}
            </div>
          </div>
          <div className="bg-white space-y-2 max-h-[95%] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center">
              <Typography variant="small">Month</Typography>
              <Typography variant="small">
                {salaryData?.fromDate ? dateUtil(salaryData?.fromDate).format('MMMM') : 'N/a'}
              </Typography>
            </div>

            <div className="flex justify-between items-center">
              <Typography variant="small">Month Days</Typography>
              <Typography variant="small">{salaryData?.monthDays || '0'}</Typography>
            </div>

            <div className="flex justify-between items-center">
              <Typography variant="small">From Date</Typography>
              <Typography variant="small">
                {salaryData?.fromDate ? dateUtil(salaryData?.fromDate).format('dd-MMM-yyyy') : 'N/a'}
              </Typography>
            </div>

            <div className="flex justify-between items-center">
              <Typography variant="small">To Date</Typography>
              <Typography variant="small">
                {salaryData?.toDate ? dateUtil(salaryData?.toDate).format('dd-MMM-yyyy') : 'N/a'}
              </Typography>
            </div>

            <div className="flex justify-between items-center">
              <Typography variant="small">Total Leaves</Typography>
              <Typography variant="small"> {salaryData?.leaveDays || '0'}</Typography>
            </div>

            <div className="flex justify-between items-center">
              <Typography variant="small">Working Days</Typography>
              <Typography variant="small"> {salaryData?.workDays || '0'}</Typography>
            </div>
            <div className="flex justify-between items-center">
              <Typography variant="small">Gross Salary</Typography>
              <Typography variant="small"> {salaryData?.grossSalary || '0'}</Typography>
            </div>
            <Typography variant="h5">Additions</Typography>
            {salaryData?.components
              ?.filter((item) => item?.componentType === 'addition')
              ?.map((item, i) => (
                <div key={`${item.componentName}-${i}`} className="flex justify-between items-center">
                  <Typography variant="small">{item?.componentName}</Typography>
                  <Typography variant="small"> {item?.amount.toFixed(2) || '0'}</Typography>
                </div>
              ))}

            <Typography variant="h5">Deductions</Typography>
            {salaryData?.components
              ?.filter((item) => item?.componentType === 'subtraction')
              ?.map((item, i) => (
                <div key={`${item.componentName}-${i}`} className="flex justify-between items-center">
                  <Typography variant="small">{item?.componentName}</Typography>
                  <Typography variant="small"> {item?.amount.toFixed(2) || '0'}</Typography>
                </div>
              ))}
            <div className="flex justify-between items-center">
              <Typography variant="small">Leave Deduction Amount</Typography>
              <Typography variant="small"> {salaryData?.deductionAmount || '0'}</Typography>
            </div>

            <div className="flex justify-between items-center">
              <Typography variant="body-small" className="font-medium">
                NetAmount
              </Typography>
              <Typography variant="body-small" className="font-medium">
                {salaryData?.netAmount || '0'}
              </Typography>
            </div>
          </div>
        </div>
      )}
    </CustomDialog>
  );
};

export default SalaryDetail;
