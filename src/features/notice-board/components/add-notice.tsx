import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { useDialogStore } from '@/stores';
import { useState } from 'react';

interface AddNoticeProps {
  dialogKey: string;
}

const AddNotice: React.FC<AddNoticeProps> = ({ dialogKey }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const AddNotice = async () => {
    onDialogChange(dialogKey, false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <Typography variant="body" className="font-semibold mb-4">
            Add Notice
          </Typography>
        </DialogHeader>
        <div className="grid">
          <Typography variant="small" className="font-semibold mb-2">
            New Notice
          </Typography>
          <Typography variant="small" className="text-[#52575D] mb-6">
            Add description here to add your notice to notice board.
          </Typography>
          <div className="flex flex-col items-center">
            <textarea
              placeholder="description"
              name="description"
              className="peer-focus: w-full bg-gray-100 mb-6 h-20 p-3 rounded-md text-xs text-[#52575D]"
            />
            <div className="w-full">
              <input
                className="w-full bg-gray-100 rounded-md p-3 h-8 text-xs mb-10"
                name="link"
                placeholder="Enter notice link..."
              />
            </div>
          </div>
          <div className="flex items-start gap-2 mb-8">
            <Checkbox />
            <label className="text-xs text-gray-950">Pin this Notice</label>
          </div>
          <div className='flex justify-center'>
            <Button className="w-28" onClick={AddNotice}>
              Add
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddNotice;
