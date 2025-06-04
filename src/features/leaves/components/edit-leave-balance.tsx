import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';
import { useState } from 'react';

interface EditLeaveBalanceProps {
  dialogKey: string;
}

const EditLeaveBalance: React.FC<EditLeaveBalanceProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const [isLoading, setLoading] = useState(false);

  setLoading(true);
  const editLeaveBalance = async () => {
    onDialogChange(dialogKey, false);
    setLoading(false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[320px]">
        <DialogHeader>
          <DialogTitle className="mb-4"> Edit Leave balance</DialogTitle>
        </DialogHeader>
        <div>
          <div>
            <p className="text-sm mb-1 font-semibold">Edit leave balance details</p>
            <p className="text-xs mb-4 text-[#797a80]">Edit leave balance details for current month</p>
          </div>

          <div className="mb-4">
            <h4 className="text-[#222431] text-xs font-semibold mb-1">Total Balance</h4>
            <div className="flex justify-between bg-[#F1F1F1] py-2 rounded-lg hover:bg-[#222431] hover:text-[#FFFFFF]">
              <span className="pl-4 text-xs">5</span>
              <span className="pr-10 text-xs">Days</span>
            </div>
          </div>

          <div className="mb-4">
            <h4 className="text-[#222431] text-xs font-semibold mb-1">Casual Leaves</h4>
            <div className="flex justify-between mb-2 bg-[#F1F1F1] py-2 rounded-lg hover:bg-[#222431] hover:text-[#FFFFFF]">
              <span className="pl-4 text-xs">5</span>
              <span className="pr-10 text-xs">Days</span>
            </div>
            <div className="flex justify-between bg-[#F1F1F1] py-2 rounded-lg hover:bg-[#222431] hover:text-[#FFFFFF]">
              <span className="pl-4 text-xs">5</span>
              <span className="pr-10 text-xs">Half Days</span>
            </div>
          </div>

          <div className="mb-4">
            <h4 className="text-[#222431] text-xs font-semibold mb-1">Emergency Leaves</h4>
            <div className="flex justify-between bg-[#F1F1F1] py-2 rounded-lg hover:bg-[#222431] hover:text-[#FFFFFF]">
              <span className="pl-4 text-xs">0</span>
              <span className="pr-10 text-xs">Days</span>
            </div>
          </div>

          <div className="mb-8">
            <h4 className="text-[#222431] text-xs font-semibold mb-1">Short Leaves</h4>
            <div className="flex justify-between bg-[#F1F1F1] py-2 rounded-lg hover:bg-[#222431] hover:text-[#FFFFFF]">
              <span className="pl-4 text-xs">0</span>
              <span className="pr-10 text-xs">Days</span>
            </div>
          </div>

          <div className="flex justify-center ">
            <LoadingButton isLoading={isLoading} className="p-4" onClick={editLeaveBalance}>
              Edit Leave Balance
            </LoadingButton>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditLeaveBalance;
