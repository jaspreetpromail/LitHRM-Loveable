import CustomDialog from '@/components/common/dialog';
import { Typography } from '@/components/common/typography';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { get } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { ISalary } from '@/types/salary';
import cn from '@/utils/cn';
import { dateUtil } from '@/utils/date';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

interface salaryDetailsProps {
  dialogKey: string;
}

const SalaryDetail: React.FC<salaryDetailsProps> = ({ dialogKey }) => {
  const { dialogs, data } = useDialogStore();
  const { id } = useParams();
  const [loading, setLoading] = useState<boolean>(false);
  const [salaryData, setSalaryData] = useState<ISalary | null>(null);

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await get<ISalary>('salaries', { id });
      if (response) setSalaryData(response);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, [id]);

  return (
    <CustomDialog
      className="max-w-[350px] md:max-w-[500px] overflow-auto no-scrollbar rounded-md"
      dialogKey={dialogKey}
      title="Salary Detail"
    >
      <div className="p-6 space-y-4">
        <div className="flex gap-3 items-center">
          <Avatar className="border border-theme-border">
            <AvatarImage className="object-cover object-top" src={data?.employee?.imgUrl} />
            <AvatarFallback>
              <img className="p-2" src="/images/sidebar-inactive/Employees.svg" />
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <Typography variant="body-small" className="font-semibold">
              {data?.employee?.employeeId || 'N/A'}
            </Typography>
            <Typography variant="small">{data?.employee?.fullName || 'N/A'}</Typography>
          </div>
        </div>

        <div className="bg-white space-y-2 max-h-[95%] overflow-y-auto no-scrollbar">
          <div className="flex justify-between items-center">
            <Typography variant="small">Month</Typography>
            <Typography variant="small">{data?.fromDate ? dateUtil(data?.fromDate).format('MMMM') : 'N/a'}</Typography>
          </div>

          <div className="flex justify-between items-center">
            <Typography variant="small">Month Days</Typography>
            <Typography variant="small">{data?.monthDays || '0'}</Typography>
          </div>

          <div className="flex justify-between items-center">
            <Typography variant="small">From Date</Typography>
            <Typography variant="small">
              {data?.fromDate ? dateUtil(data?.fromDate).format('dd-MMM-yyyy') : 'N/a'}
            </Typography>
          </div>

          <div className="flex justify-between items-center">
            <Typography variant="small">To Date</Typography>
            <Typography variant="small">
              {data?.toDate ? dateUtil(data?.toDate).format('dd-MMM-yyyy') : 'N/a'}
            </Typography>
          </div>

          <div className="flex justify-between items-center">
            <Typography variant="small">Basic Pay</Typography>
            <Typography variant="small"> {data?.netAmount || '0'}</Typography>
          </div>

          <div className="flex justify-between items-center">
            <Typography variant="small">Deduction Amount</Typography>
            <Typography variant="small"> {data?.deductionAmount || '0'}</Typography>
          </div>

          <div className="flex justify-between items-center">
            <Typography variant="small">Total Leaves</Typography>
            <Typography variant="small"> {data?.totalLeaves || '0'}</Typography>
          </div>

          <div className="flex justify-between items-center">
            <Typography variant="small">Working Days</Typography>
            <Typography variant="small"> {data?.workDays || '0'}</Typography>
          </div>

          <div className="flex justify-between items-center">
            <Typography variant="small">Status</Typography>
            <div
              className={cn(
                ' capitalize w-max px-3 py-1 rounded-xl text-xs',
                data?.status === 'draft' && 'bg-[#e3e4e4] text-[#52575D]',
                data?.status === 'reviewed' && 'bg-[#fdcfd4] text-[#F35162]',
                data?.status === 'paid' && 'bg-green-200 text-green-500',
              )}
            >
              {data?.status}
            </div>
          </div>
        </div>
      </div>
    </CustomDialog>
  );
};

export default SalaryDetail;
