import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores/dialog';

interface DeleteNoticeRuleProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteNoticeRule: React.FC<DeleteNoticeRuleProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();

//   const deleteDepartment = async () => {
//     await remove('departments', data);
//     onDialogChange(dialogKey, false);
//     fetchAgain();
//   };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Notice Rule</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Notice Rule ?</DialogDescription>
          <Button>Yes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteNoticeRule;
