import LoadingButton from '@/components/common/loading-button';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { useState } from 'react';

interface DeleteAttendanceProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const DeleteAttendance: React.FC<DeleteAttendanceProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
    const [isLoading, setLoading] = useState(false);
    const { hasPermission } = useUserPermissionsStore();

  const deleteAttendance = async () => {
     if (!hasPermission('attendances', 'delete')) {
        return;
      }
    setLoading(true)
    await remove('attendances', data);
    setLoading(false)
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[495px] max-w-[350px] rounded-md">
        <DialogHeader>
          <DialogTitle>Delete Attendance</DialogTitle>
        </DialogHeader>
        <div className="flex items-center gap-2">
          <DialogDescription>Are you sure you really wanna Delete Attendance ?</DialogDescription>
          <LoadingButton onClick={deleteAttendance}isLoading={isLoading}>Yes</LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteAttendance;
