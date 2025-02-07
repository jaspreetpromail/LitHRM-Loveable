import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IDepartment, IDesignation, IEditDepartment, IEditDesignation, } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface EditDesignationProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  description: z.string(),
});

export type DesignationDetailsInput = z.TypeOf<typeof Schema>;
// export type DepartmentDetailsInput = z.TypeOf<typeof Schema>;

const EditDesignation: React.FC<EditDesignationProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
console.log(data)
  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      description: data?.description || '',
    },
  });

  const onSubmit: SubmitHandler<DesignationDetailsInput> = async (values) => {
    const payload = {
      description: values.description,
    };
    const id = data?.id;
    await update<IEditDesignation, IDesignation>('designations', id, payload);
    onDialogChange(dialogKey, false);
    fetchAgain();
  };

  // const onSubmit: SubmitHandler<DepartmentDetailsInput> = async (values) => {
  //     const payload = {
  //       name: values.name,
  //     };
  
  //     const id = data.id
  
  //     await update<IEditDepartment, IDepartment>('departments', id, payload);
  //     onDialogChange('editDepartment', false);
  //     fetchAgain()
  //   };

  useEffect(()=>{
    form.setValue('description',data?.description)
  },[data])


  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-[#36393c] mb-8">Edit Designation</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className=" w-full">
                <TextField name="description" control={form.control} type="text" placeholder="Edit designation" />
              </div>
            </div>
            <div className=" flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
                Save
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditDesignation;
