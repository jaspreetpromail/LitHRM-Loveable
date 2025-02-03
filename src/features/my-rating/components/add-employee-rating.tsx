import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IAddDepartment, IDepartment } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddEmployeeRatingProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const AddEmployeeRating: React.FC<AddEmployeeRatingProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const addEmployeeRating = async () => {
    onDialogChange(dialogKey, false);
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <div className="text-base font-semibold text-[#36393c]"></div>
        </DialogHeader>
        <h2 className="text-sm font-semibold">Add Employee Rating</h2>
        <h4 className="text-xs text-[#222431]">Search Employee ID below to add rating.</h4>
        <div className="flex flex-col items-center">
          <LoadingButton
            onClick={addEmployeeRating}
            className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
          >
            Save
          </LoadingButton>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AddEmployeeRating;
