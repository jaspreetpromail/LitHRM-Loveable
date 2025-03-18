import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';
import { useState } from 'react';

interface AddProjectsProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const AddAttendance: React.FC<AddProjectsProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const AddProjects = async () => {
    onDialogChange(dialogKey, false);
    if (fetchAgain) {
      fetchAgain();
    }
  };

  const [formData, setFormData] = useState({
    startTime: '',
    endTime: '',
    date: '',
  });

  const updateFormData = (newData: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...newData }));
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px] overflow-auto no-scrollbar">
        <DialogHeader className="items-center">
          <DialogTitle>Add Attendance</DialogTitle>
        </DialogHeader>
        <div>
          <div className='mb-4'>
            <Typography variant="small">
              Employee Id
            </Typography>
            <input
              name="employeeId"
              type="number"
              placeholder="Employee Id"
              className="py-3 px-3 w-[100%] border rounded-lg text-xs"
            />
          </div>

          <div className="flex gap-4 rounded-md mb-4">
            <div className="flex flex-col">
              <Typography variant="small">Start time</Typography>
              <input
                type="time"
                id="startTime"
                value={formData.startTime}
                className="py-3 px-3 w-[220px] rounded-lg text-xs border"
              />
            </div>
            <div className="flex flex-col">
              <Typography variant="small">End Time</Typography>
              <input
                type="time"
                id="endTime"
                value={formData.endTime}
                onChange={(e) => updateFormData({ startTime: e.target.value })}
                className="py-3 px-3 w-[220px] rounded-lg text-xs border"
              />
            </div>
          </div>

          <div className="flex gap-4 rounded-md mb-4">
            <div className="flex flex-col">
              <Typography variant="small">Date</Typography>
              <input
                name="date"
                type="Date"
                placeholder="Date"
                onChange={(e) => updateFormData({ date: e.target.value })}
                className="py-3 px-3 w-[220px] border rounded-lg text-xs"
              />
            </div>
            <div className="flex flex-col">
              <Typography variant="small">Status</Typography>
              <input
                name=""
                type="text"
                placeholder="last Updates"
                className="py-3 px-3 w-[100%] bg-gray-100 rounded-lg text-xs"
              />
            </div>
          </div>

        </div>
        <div className=" flex justify-center ml-1 gap-3">
          <LoadingButton
            onClick={AddProjects}
            className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
          >
            Save
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddAttendance;
