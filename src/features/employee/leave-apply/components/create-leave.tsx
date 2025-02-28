import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';
import { useState } from 'react';

interface CreateLeaveProps {
  dialogKey: string;
}

const CreateLeave: React.FC<CreateLeaveProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const createLeave = async () => {
    onDialogChange(dialogKey, false);   
  };

  const [data, setData] = useState({ time: '' });

  const handleChange = (e:any) => {
    const { name, value } = e.target;
    setData({ ...data, [name]: value }); 
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent>
        <DialogHeader>
          <h2 className="text-lg font-semibold">Apply for Leave</h2>
        </DialogHeader>
        <div>
           
            <Button className="w-28" onClick={createLeave}>
              Confirm Out
            </Button>
          </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateLeave;
