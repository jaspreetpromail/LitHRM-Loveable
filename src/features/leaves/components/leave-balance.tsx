import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';
import EditLeaveBalance from './edit-leave-balance';

interface LeaveBalanceProps {
  dialogKey: string;
}

const LeaveBalance: React.FC<LeaveBalanceProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  // const handleEditLeaveBalance = async () => {
  //   onDialogChange(dialogKey, false);
  // };

  const editLeaveBalance = () => {
    onDialogChange('editleaveBalance', true);
    onDialogChange(dialogKey,false)
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[320px]">
        <DialogHeader>
          <DialogTitle className="mb-4">Leave balance</DialogTitle>
        </DialogHeader>
        <div>
          <div>
            <p className="text-sm mb-1 font-semibold">Leave balance details</p>
            <p className="text-xs mb-4 text-[#797a80]">Leave balance for this current month</p>
          </div>

          <div className="shadow-lg bg-white rounded-sm mb-14">
            <div className="bg-[#F3F3F3] flex justify-between items-center rounded-t-sm mb-2">
              <h4 className="text-[#222431] text-sm font-semibold py-3 px-4">Total Balance</h4>
              <div className="bg-[#dcd9f8] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                <span className="text-[#6E67C2]">10</span>
              </div>
            </div>

            <ul>
              <li className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-[#222431] text-xs py-3 px-4">Casual Leave- Full Day</span>
                </div>
                <div className="bg-gradient-to-b from-[#f8dddd] to-[#f8dfe5] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                  <span className="text-[#FF6586]">8</span>
                </div>
              </li>

              <li className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-[#222431] text-xs py-3 px-4">Casual Leave- Half Day</span>
                </div>
                <div className="bg-[#d7fdf0] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                  <span className="text-[#39CD99]">4</span>
                </div>
              </li>

              <li className="flex justify-between items-center mb-3">
                <div>
                  <span className="text-[#222431] text-xs py-3 px-4">Emergency Leave</span>
                </div>
                <div className="bg-[#cbdcf9] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                  <span className="text-[#1961D5]">0</span>
                </div>
              </li>

              <li className="flex justify-between items-center pb-4">
                <div>
                  <span className="text-[#222431] text-xs py-3 px-4">Short Leave</span>
                </div>
                <div className="bg-[#d6d9dc] h-7 w-7 rounded-sm flex justify-center items-center mr-5">
                  <span className="text-[#52575D]">0</span>
                </div>
              </li>
            </ul>
          </div>

          <div className='flex justify-center '>
            <Button className="p-4" onClick={editLeaveBalance}>
              Leave Balance 
            </Button>
          </div>
        </div>
      </DialogContent>
      <EditLeaveBalance dialogKey='editleaveBalance'/>
    </Dialog>
  );
};

export default LeaveBalance;
