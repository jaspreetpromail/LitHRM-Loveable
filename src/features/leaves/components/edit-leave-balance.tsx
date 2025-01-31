import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';

interface EditLeaveBalanceProps {
  dialogKey: string;
}

const EditLeaveBalance: React.FC<EditLeaveBalanceProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const handleEditLeaveBalance = async () => {
    onDialogChange(dialogKey, false);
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

          <div className="mb-6">
          <h4 className="text-[#222431] mb-">
            Total Balance
          </h4>
          <div className="flex justify-between bg-[#F1F1F1] py-2 rounded-lg hover:bg-[#222431] hover:text-[#FFFFFF]">
            <span className="pl-4 text-xs">5</span>
            <span className="pr-10 text-xs">Days</span>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-[#222431] text-base font-bold mb-3">
            Casual Leaves
          </h4>
          <div className="flex justify-between bg-[#F1F1F1] py-3 rounded-lg mb-5 hover:bg-[#222431] hover:text-[#FFFFFF]">
            <span className="pl-6 text-base">5</span>
            <span className="pr-12 text-base">Days</span>
          </div>
          <div className="flex justify-between bg-[#F1F1F1] py-3 rounded-lg hover:bg-[#222431] hover:text-[#FFFFFF]">
            <span className="pl-6 text-base">5</span>
            <span className="pr-4 text-base">Half Days</span>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-[#222431] text-base font-bold mb-3">
          Emergency Leaves
          </h4>
          <div className="flex justify-between bg-[#F1F1F1] py-3 rounded-lg hover:bg-[#222431] hover:text-[#FFFFFF]">
            <span className="pl-6 text-base">0</span>
            <span className="pr-12 text-base">Days</span>
          </div>
        </div>        

        <div className="mb-16">
          <h4 className="text-[#222431] text-base font-bold mb-3">
          Short Leaves
          </h4>
          <div className="flex justify-between bg-[#F1F1F1] py-3 rounded-lg hover:bg-[#222431] hover:text-[#FFFFFF]">
            <span className="pl-6 text-base">0</span>
            <span className="pr-12 text-base">Days</span>
          </div>
        </div>

          <div className='flex justify-center '>
            <Button className="p-4" onClick={handleEditLeaveBalance}>
              Edit Leave Balance
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditLeaveBalance;
