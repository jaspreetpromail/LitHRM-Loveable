import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores/dialog';
import { ILeave } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface LeaveActionProps {
  dialogKey: string;
  fetchAgain: () => void;
   clearSelection?: () => void;
}
interface ILeaveStatus {
  leaveId: string;
}

const schema = z.object({
  deductions: z.number().or(z.string()).optional(),
  approvalType: z.string().min(1, 'Approval Type is required'),
});

export type LeaveActionInput = z.TypeOf<typeof schema>;

const LeaveAction: React.FC<LeaveActionProps> = ({ dialogKey, fetchAgain, clearSelection}) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState<boolean>(false);

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      deductions: 0,
      approvalType: 'auto',
    },
  });

  const onSubmit: SubmitHandler<LeaveActionInput> = async (values) => {
    try {
      setLoading(true);
      const leaveIds: string[] = data?.leaveIds?.length ? data.leaveIds : data?.leaveId ? [data.leaveId] : [];
      if (leaveIds.length === 0) {
        console.log('No leaveIds provided to LeaveAction dialog');
        return;
      }
      const payload = {
        leaveIds,
        approvalType: values.approvalType,
      };
      const res = await create<any, any>('leaves', payload, data?.path);
      if (res) {
        onDialogChange(dialogKey, false);
        clearSelection?.();
        fetchAgain();
      }
    } catch (error) {
      console.error('error', error);
    } finally {
      setLoading(false);
    }
  };

  const LeaveOptions = [
    { label: 'Auto', value: 'auto' },
    { label: 'Manual', value: 'manual' },
  ];

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="md:max-w-[460px] max-w-[340px] rounded-md">
        <DialogHeader>
          <DialogTitle className="capitalize">{data?.path} Leave</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex gap-2">
              {data?.path !== 'approve' && (
                <>
                  <DialogDescription className="mb-4">
                    Are you sure you really wanna {data?.path} Leave?
                  </DialogDescription>
                  <LoadingButton
                    isLoading={loading}
                    className="bg-primary py-2 px-6 text-white rounded hover:bg-primary"
                  >
                    Yes
                  </LoadingButton>
                </>
              )}
            </div>

            {data?.path === 'approve' && (
              <>
                <div className="space-y-2 mb-4 mt-4">
                  <div className="grid grid-cols-1">
                    <SelectField
                      label="Approve Leave"
                      options={LeaveOptions}
                      name="approvalType"
                      control={form.control}
                      placeholder="Approve Leave"
                    />
                  </div>
                </div>

                <div className="flex justify-center ml-1 gap-3">
                  <LoadingButton
                    isLoading={loading}
                    className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
                  >
                    Save
                  </LoadingButton>
                </div>
              </>
            )}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default LeaveAction;

{
  /* {(data?.path === 'approve' || data?.path === 'edit') && (
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="deductions"
                  type="number"
                  control={form.control}
                  label="Deductions"
                  placeholder="Deductions"
                />
              )} */
}

{
  /* {data?.path === 'edit' && (
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="deductions"
                  type="number"
                  control={form.control}
                  label=" Edit Deductions"
                  placeholder="Deductions"
                />
              )} */
}

// const fetchMultiselectedLeaves = async (values: any) => {
//     try {
//       setLoading(true);
//       const payload = {
//         leaveIds: values.leaveIds,
//         approvalType: values.approvalType,
//       };
//       const res = await create<any, any>('leaves/multi', payload);
//       if (res) {
//         fetch();
//       }
//     } catch (error) {
//       console.error('error', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (data?.leaveIds?.length) {
//       fetchMultiselectedLeaves({
//         leaveIds: data.leaveIds,
//         approvalType: 'auto',
//       });
//     }
//   }, [data?.leaveIds]);
