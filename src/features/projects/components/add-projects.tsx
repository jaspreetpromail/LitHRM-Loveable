import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';
import { useState } from 'react';

interface AddProjectsProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const AddProjects: React.FC<AddProjectsProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const status = ['active', 'inactive', 'on hold'];
  const priorities = ['low', 'Medium', 'High'];

  const AddProjects = async () => {
    onDialogChange(dialogKey, false);
    if (fetchAgain) {
      fetchAgain();
    }
  };

  const [formData, setFormData] = useState({
    startDate: '',
    lastUpdated: '',
    projectStatus: 'active',
    priority: 'medium',
  });

  const updateFormData = (newData: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...newData }));
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px] h-[95%] overflow-auto no-scrollbar">
        <DialogHeader className="items-center">
          <DialogTitle>CREATE PROJECT</DialogTitle>
        </DialogHeader>
        <h2 className="body-small">Create New Project</h2>
        <div className="space-y-4 mb-8">
          <div className="flex flex-col">
            <Typography variant="small">PROJECT NAME</Typography>
            <input
              name="projectName"
              type="text"
              placeholder="Project Name"
              className="py-3 px-3 w-[100%] bg-gray-100 rounded-lg text-xs"
            />
          </div>

          <div className="flex gap-4 rounded-md">
            <div className="flex flex-col">
              <Typography variant="small">PROJECT CODE</Typography>
              <input
                name="projectCode"
                type="number"
                placeholder="Project Code"
                className="py-3 px-3 w-[100%] bg-gray-100 rounded-lg text-xs"
              />
            </div>
            <div className="flex flex-col">
              <Typography variant="small">CLIENT NAME</Typography>
              <input
                name="clientName"
                type="text"
                placeholder="Client Name"
                className="py-3 px-3 w-[100%] bg-gray-100 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex gap-4 rounded-md">
            <div className="flex flex-col">
              <Typography variant="small">Start Date</Typography>
              <input
                type="date"
                id="startDate"
                value={formData.startDate}
                onChange={(e) => updateFormData({ startDate: e.target.value })}
                className="py-3 px-3 w-[220px] rounded-lg text-xs bg-gray-100"
              />
            </div>
            <div className="flex flex-col">
              <Typography variant="small">Last Updated</Typography>
              <input
                type="date"
                id="lastUpdated"
                value={formData.lastUpdated}
                onChange={(e) => updateFormData({ lastUpdated: e.target.value })}
                className="py-3 px-3 w-[220px] rounded-lg text-xs bg-gray-100"
              />
            </div>
          </div>

          <div className="flex gap-4 rounded-md">
            <div className="flex flex-col">
              <Typography variant="small">PROJECT DESCRIPTION </Typography>
              <input
                name="projectDescription"
                type="text"
                placeholder="Project Description"
                className="py-3 px-3 w-[100%] bg-gray-100 rounded-lg text-xs"
              />
            </div>
            <div className="flex flex-col">
              <Typography variant="small">LAST UPDATES</Typography>
              <input
                name="lastUpdates"
                type="text"
                placeholder="last Updates"
                className="py-3 px-3 w-[100%] bg-gray-100 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex flex-col">
            <Typography variant="small">PROJECT INCHARGE</Typography>
            <input
              name="projectIncharge"
              type="text"
              placeholder="Project Incharge"
              className="py-3 px-3 w-[100%] bg-gray-100 rounded-lg text-xs"
            />
          </div>

          <div className="flex flex-col">
            <Typography variant="small">DOCUMENTS</Typography>
            <input
              name="documents"
              type="text"
              placeholder="Documents"
              className="py-3 px-3 w-[100%] bg-gray-100 rounded-lg text-xs"
            />
          </div>

          <div className="flex flex-col">
            <Typography variant="small">PROJECT MEMBERS </Typography>
            <input
              name="projectMembers"
              type="text"
              placeholder="Project Members"
              className="py-3 px-3 w-[100%] bg-gray-100 rounded-lg text-xs"
            />
          </div>

          <div className="flex flex-col">
            <Typography variant="small">Project Status</Typography>
            <div className="flex border rounded-lg overflow-hidden h-10">
              {status.map((status) => (
                <button
                  key={status}
                  onClick={() => updateFormData({ projectStatus: status })}
                  className={`px-6 py-2 text-xs transition-all w-[100%] ${
                    formData.projectStatus === status
                      ? status === 'active'
                        ? 'bg-green-500 text-white'
                        : status === 'inactive'
                          ? 'bg-gray-400 text-white'
                          : 'bg-yellow-500 text-white'
                      : 'bg-gray-100'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <Typography variant="small">Priority</Typography>
            <div className="flex border rounded-lg overflow-hidden h-10">
              {priorities.map((level) => (
                 <button
                 key={level}
                 onClick={() => updateFormData({ priority: level })}
                 className={`px-6 py-2 text-xs transition-all w-[100%] 
                   ${level.toLowerCase() === 'low' 
                     ? formData.priority === level 
                       ? 'bg-orange-400 text-white' 
                       : 'bg-gray-100' 
                     : ''} 
                   ${level.toLowerCase() === 'medium' 
                     ? formData.priority === level 
                       ? 'bg-orange-500 text-white' 
                       : 'bg-gray-100' 
                     : ''} 
                   ${level.toLowerCase() === 'high' 
                     ? formData.priority === level 
                       ? 'bg-orange-600 text-white' 
                       : 'bg-gray-100' 
                     : ''}`}
               >
                 {level}
               </button>
               
         
              ))}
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

export default AddProjects;
