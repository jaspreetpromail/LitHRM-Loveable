import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';

interface EditProjectsProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const EditProjects: React.FC<EditProjectsProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();

  const EditProjects = async () => {
    onDialogChange(dialogKey, false);
    if (fetchAgain) {
      fetchAgain();
    }
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-8">Edit Projects</h2>
        </DialogHeader>
        <div className="space-y-4">
          <div className="w-full border border-gray-400 rounded-md">
            <input name="editProject" type="text" placeholder="Edit Project" className="py-2 px-3 w-full" />
          </div>
        </div>
        <div className=" flex justify-center ml-1 gap-3 mt-4">
          <LoadingButton
            onClick={EditProjects}
            className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
          >
            Save
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditProjects;
