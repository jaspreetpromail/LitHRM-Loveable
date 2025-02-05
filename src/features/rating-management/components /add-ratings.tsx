import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IAddDepartment, IAddRatings, IDepartment, IRatings } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddRatingsProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  departmentId: z.string(),
  designationId: z.string(),
  ratingFactorId: z.string(),
  ratingValueId: z.string(),
});

export type RatingsDetailsInput = z.TypeOf<typeof Schema>;

const AddRatings: React.FC<AddRatingsProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      departmentId: '',
      designationId: '',
      ratingFactorId: '',
      ratingValueId: '',
    },
  });

  const onSubmit: SubmitHandler<RatingsDetailsInput> = async (values) => {
    const payload = {
      departmentId: values.departmentId,
      designationId: values.designationId,
      ratingFactorId: values.ratingFactorId,
      ratingValueId: values.ratingValueId,
    };

    await create<IAddRatings, IRatings>('departmentRatingFactors', payload);
    onDialogChange('addDepartment', false);
    fetchAgain();
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-8">Add Department</h2>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className=" w-full">
                <TextField name="departmentId" control={form.control} type="text" placeholder="select department" />
              </div>
              <div className=" w-full">
                <TextField name="designationId" control={form.control} type="text" placeholder="select designation" />
              </div>
              <div className=" w-full">
                <TextField name="ratingFactorId" control={form.control} type="text" placeholder="select factor" />
              </div>
              <div className=" w-full">
                <TextField name="ratingValueId" control={form.control} type="text" placeholder="select value" />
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

export default AddRatings;
