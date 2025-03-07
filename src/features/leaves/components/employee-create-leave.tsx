import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectCustomField from '@/components/form/custom-select';
import DateField from '@/components/form/date-field';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { LEAVETYPEOPTIONS } from '@/constants/select-options';
import { create } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { ICreateLeave, ILeave } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface CreateLeaveProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z
  .object({
    fromDate: z.union([z.string().min(1, 'From date is required'), z.date()]),
    toDate: z.union([z.string().min(1, 'To date is required'), z.date()]),
    type: z.string().min(1, 'Leave type is required'),
    subject: z.string().min(1, { message: 'Subject is required' }),
    reason: z.string().min(1, { message: 'Reason is required' }),
  })
  .refine((data) => new Date(data.toDate) >= new Date(data.fromDate), {
    message: 'To date must be after From date',
    path: ['toDate'],
  });

export type CreateLeaveInput = z.TypeOf<typeof Schema>;

const EmployeeCreateLeave: React.FC<CreateLeaveProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const store = useAuthStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      fromDate: '',
      toDate: '',
      type: '',
      subject: '',
      reason: '',
    },
  });

  const onSubmit: SubmitHandler<CreateLeaveInput> = async (values) => {
    const payload = {
      ...values,
      profileId: store?.user?.id,
    };
    await create<ICreateLeave, ILeave>('leaves', payload);
    onDialogChange(dialogKey, false);
    form.reset();
    if (refetch) refetch();
  };

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[380px]">
        <DialogHeader>
          <DialogTitle>
            <Typography variant="body" className="font-semibold mb-6">
              Apply for Leave
            </Typography>
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between space-y-10" noValidate>
            <div className=" space-y-2">
              <div className="flex gap-4">
                <DateField
                  isMandatory={true}
                  disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="fromDate"
                  control={form.control}
                  label="From"
                />
                <DateField
                  isMandatory={true}
                  disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="toDate"
                  control={form.control}
                  label="To"
                />
              </div>

              <div className="w-full">
                <SelectCustomField
                  name="type"
                  control={form.control}
                  options={LEAVETYPEOPTIONS}
                  label="Type of Leave"
                  placeholder="Leave Type"
                />
              </div>

              <div className="w-full">
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="subject"
                  control={form.control}
                  label="Subject"
                  placeholder="Subject"
                />
              </div>
              <div className="w-full">
                <TextField
                  isMandatory={true}
                  formClass="w-full"
                  name="reason"
                  control={form.control}
                  label="Reason"
                  placeholder="Reason"
                />
              </div>
            </div>
            <div className="flex justify-center">
              <LoadingButton className="w-28">Confirm Out</LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EmployeeCreateLeave;
