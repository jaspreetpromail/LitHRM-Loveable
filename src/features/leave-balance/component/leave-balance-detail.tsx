import CustomDialog from '@/components/common/dialog';
import Loader from '@/components/common/loaders/loader';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ISalary } from '@/types/salary';
import { useState } from 'react';

interface leaveBalanceDetailsProps {
  dialogKey?: string;
}

const LeaveBalanceDetail: React.FC<leaveBalanceDetailsProps> = ({ dialogKey = 'leave-balance-detail' }) => {
  const { dialogs, data } = useDialogStore();
  const { hasPermission } = useUserPermissionsStore();

  const [loading, setLoading] = useState<boolean>(false);
  const [salaryData, setSalaryData] = useState<ISalary | null>(null);

  //   const fetch = async () => {
  //     const salariesId = data?.id as string;
  //     try {
  //       if (!hasPermission('salaries', 'get')) {
  //         return;
  //       }
  //       setLoading(true);
  //       const response = await get<ISalary>('salaries', { id: salariesId });
  //       if (response) setSalaryData(response);
  //     } catch (error) {
  //       console.log(error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   useEffect(() => {
  //     fetch();
  //   }, [dialogs[dialogKey], data]);

  return (
    <CustomDialog
      className="max-w-[350px] md:max-w-[500px] overflow-auto no-scrollbar rounded-md"
      dialogKey={dialogKey}
      title="Leave Balance Detail"
    >
      {loading ? (
        <div className="flex justify-center items-center">
          <Loader />
        </div>
      ) : (
        <div className="p-6 space-y-4"></div>
      )}
    </CustomDialog>
  );
};

export default LeaveBalanceDetail;
