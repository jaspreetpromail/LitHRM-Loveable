import LoadingButton from '@/components/common/loading-button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { ILeave } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useActionStore } from './toggle-store';
import { Button } from '@/components/ui/button';

interface LeaveActionProps {
  dialogKey: string;
  fetchAgain: () => void;
}
interface ILeaveStatus {
  leaveId: string;
}

const schema = z.object({
  deductions: z.union([z.string(), z.number()]),
});

export type LeaveActionInput = z.TypeOf<typeof schema>;

const LeaveAction: React.FC<LeaveActionProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      deductions: 0,
    },
  });

  const onSubmit: SubmitHandler<LeaveActionInput> = async () => {
    try {
      setLoading(true);
      const res = await create<ILeaveStatus, ILeave>('leaves', { leaveId: data?.leaveId }, data?.path);
      if (res) {
        onDialogChange(dialogKey, false);
        fetchAgain();
      }
    } catch (error) {
      console.error('error', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgain();
  }, []);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[460px] max-w-[340px] rounded-md">
        <DialogHeader>
          <DialogTitle className="capitalize">{data?.path} Leave</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            // className=" flex flex-col justify-between w-full h-3/4"
            // noValidate
          >
            <div
              className="flex gap-2"
              // className={cn(
              //   'flex items-center gap-2',
              //   data?.path === 'approve' || data?.path === 'edit'  ? 'flex-col' : 'flex-row',
              // )}
            >
              <div className="flex items-center gap-2">
                <DialogDescription className="mb-4">
                  Are you sure you really wanna {data?.path} Leave ?
                </DialogDescription>
              </div>
              {/* {(data?.path === 'approve' || data?.path === 'edit') && (
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="deductions"
                  type="number"
                  control={form.control}
                  label="Deductions"
                  placeholder="Deductions"
                />
              )} */}

              {/* {data?.path === 'edit' && (
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="deductions"
                  type="number"
                  control={form.control}
                  label=" Edit Deductions"
                  placeholder="Deductions"
                />
              )} */}

              <LoadingButton isLoading={loading} className="items-center bg-primary py-3 px-6 hover:bg-primary">
                Yes
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default LeaveAction;
