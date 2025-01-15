import { Button } from "@/components/ui/button";
import { DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDialogStore } from "@/stores";
import { Dialog, DialogDescription } from "@radix-ui/react-dialog";

interface ChangePasswordProps {  
    dialogKey: string;
  }

const ChangePassword: React.FC<ChangePasswordProps> = ({ dialogKey }) => {
    const {data, dialogs, onDialogChange}= useDialogStore();

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <div className="items-center">
            <h2 className="text-[#F59E38] text-sm mb-2">Change Password</h2>
          <h2 className="text-[#747272] text-xs">Update your password details below</h2>
          <div>
            
          </div>
          <Button>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
};

export default ChangePassword;
