import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';
import { useState } from 'react';

interface SelectProjectProps {
  dialogKey: string;
}

const SelectProject: React.FC<SelectProjectProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const handleSelectProject = async () => {
    onDialogChange(dialogKey, false);
  };

  const [data, setData] = useState({ name: '', description: '' });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setData((prevData) => ({ ...prevData, [name]: value }));
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[600px]">
        <div className="flex gap-10">
        <div className="flex justify-center items-center w-[30%] bg-[#FFF2E4]">
            <img src="/images/select-project-img.png" className="h-[70%]" />
          </div>
          <div className="w-[70%] bg-[#FFFFFF]">
          <DialogHeader>
            <DialogTitle className="text-start mb-3">Select Project</DialogTitle>
          </DialogHeader>
            <p className="text-xs text-[#7c8086] mb-8">Select or Add project details below to continue</p>
            <div className="mb-5">
              <h3 className="text-[#222431] text-xs mb-2">Project Name</h3>
              <input
                type="text"
                placeholder="Project name"
                name="name"
                value={data.name}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-md text-xs text-[#52575D]"
              />
            </div>
            <div className="mb-10">
              <h3 className="text-[#222431] text-xs mb-2">Description</h3>
              <textarea
                placeholder="Add description here"
                name="description"
                value={data.description}
                onChange={handleChange}
                className="w-full h-20 p-3 border border-gray-300 rounded-md text-xs text-[#52575D]"
              />
            </div>
            <div className="flex justify-center mb-2">
              <Button className="w-28" onClick={handleSelectProject}>
                Continue
              </Button>
            </div>
            <Typography variant='small' className='text-gray-400'>*New Project "Politic me" will be created on continuing</Typography>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SelectProject;
