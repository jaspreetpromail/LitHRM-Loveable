import DateYearField from '@/components/common/date-year-picker';
import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { HOLIDAYS } from '@/constants/select-options';
import { create, update } from '@/http/generic-api';
import { useDialogStore, useHolidaysStore } from '@/stores';
import { IAddHoliday, IEditHoliday } from '@/types/employee';
import { IHoliday } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditEventProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  date: z.union([z.string().min(1, 'Valid From is required'), z.date()]),
  day: z.string(),
  type: z.string(),
  reason: z.string(),
});

export type EventDetailsInput = z.TypeOf<typeof Schema>;

const AddEditEvent: React.FC<AddEditEventProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const { entities, setEntities } = useHolidaysStore();
  const title = data ? 'Edit Event' : 'Add Event';

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      date: '',
      day: '',
      type: '',
      reason: '',
    },
  });

  const onSubmit: SubmitHandler<EventDetailsInput> = async (values) => {
    const payload = {
      date: values.date,
      day: values.day,
      type: values.type,
      reason: values.reason,
    };

    try {
      setLoading(true);
      if (data) {
        const response = await update<IEditHoliday, IHoliday>('holidays', data.id, payload);
        if (response) {
          onDialogChange(dialogKey, false);
          fetchAgain();
          toast.success('Event updated successfully');
          form.reset();
        }
      } else {
        const response = await create<IAddHoliday, IHoliday>('holidays', payload);
        if (response) {
          onDialogChange(dialogKey, false);
          fetchAgain();
          form.reset();
        }
      }
    } catch (error) {
      toast.error('Unable to save event');
    } finally {
      setLoading(false);
    }
  };

  const fillForm = (data: any) => {
    form.reset({
      date: data?.date || '',
      day: data?.day || '',
      reason: data?.reason || '',
      type: data?.type ||''
    });
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset();
      fillForm([]);
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog className="max-w-[500px]" dialogKey={dialogKey} title={title}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="mt-2">
            <DateField isMandatory={true} formClass="w-full" name="date" control={form.control} label="Date" />
            <TextField
              isMandatory={true}
              formClass="w-full"
              name="day"
              type="text"
              control={form.control}
              label="Day"
              placeholder="Day"
            />
            <TextField
              isMandatory={true}
              formClass="w-full"
              name="reason"
              type="text"
              control={form.control}
              label="Reason"
              placeholder="Reason"
            />
            <SelectField
              isMandatory={true}
              name="type"
              control={form.control}
              options={HOLIDAYS}
              label="Type"
              placeholder="Select Type"
            />
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-4">
            <LoadingButton
              isLoading={loading}
              className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditEvent;
