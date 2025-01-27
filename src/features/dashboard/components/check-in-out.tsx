import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { remove } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useState } from 'react';

interface CheckInOutProps {
  dialogKey: string;
}

const CheckInOut: React.FC<CheckInOutProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const CheckInOut = async () => {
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
          <h2 className="text-base font-semibold text-[#52575D]">Out-Time</h2>
        </DialogHeader>
        <div>
          <h2 className="text-sm text-[#52575D] mb-7">Confirm your out-time below.</h2>
            <h4 className="text-xs text-[#52575D] mb-2">Current Time</h4>
            <div className="flex flex-col items-center">
            <input
              type="time"
              placeholder="time"
              name="time"
              value={data.time}
              onChange={handleChange}
              className="w-[250px] bg-[#F1F1F1] p-2 rounded text-xs text-[#52575D] mb-14"
            />
            <Button className="w-28" onClick={CheckInOut}>
              Confirm Out
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CheckInOut;
