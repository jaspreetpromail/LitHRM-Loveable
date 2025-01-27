import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader } from "@/components/ui/dialog";
import { useDialogStore } from "@/stores";

  interface SelectProjectProps {
    dialogKey: string; 
  }
  
  const SelectProject: React.FC<SelectProjectProps> = ({ dialogKey }) => {
    const { dialogs, onDialogChange } = useDialogStore();

    const SelectProject = async () => {
        onDialogChange(dialogKey, false);
      };

    return (
        <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
          <DialogContent>
            <DialogHeader>
              <div className='mt-2'>
                <h2 className="text-base font-semibold mb-2">Select Project</h2>
                <p className="text-xs text-[#7c8086] mb-5">Select or Add project details below to continue</p>
                <h3 className="text-[#222431] text-xs">Project Name</h3>
              </div>
            </DialogHeader>
            <div>
                
            <Button className="w-28" onClick={SelectProject}>
              Confirm Out
            </Button>
            </div>
          </DialogContent>
        </Dialog>
      );
    };
    
    export default SelectProject;
    