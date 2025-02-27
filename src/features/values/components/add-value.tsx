import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { create } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { IAddValue, IValue } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddValueProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const AddValue: React.FC<AddValueProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const [isEnabled, setIsEnabled] = useState(truef);

  const getSchema = (enabled: boolean) =>
    z.object({
      ...(enabled && { ratingName: z.string().min(1, 'Rating name is required') }),
      ratingValue: z.preprocess((val) => Number(val), z.number().min(1, 'Rating value is required')),
    });

  const [schema, setSchema] = useState(getSchema(isEnabled));

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      ratingName: '',
      ratingValue: '',
    },
  });

  useEffect(() => {
    setSchema(getSchema(isEnabled));
    form.reset({ ratingName: '', ratingValue: '' });
  }, [isEnabled, form.reset]);

  const onSubmit: SubmitHandler<any> = async (values) => {
    const payload = {
      ratingName: isEnabled ? values.ratingName : undefined,
      ratingValue: values.ratingValue,
    };

    await create<IAddValue, IValue>('ratingValues', payload);
    onDialogChange(dialogKey, false);
    fetchAgain();
    form.reset()
  };

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <div className="flex gap-5">
            <DialogTitle>Add Value</DialogTitle>
            <Switch checked={isEnabled} onCheckedChange={setIsEnabled} />
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className="flex gap-4 w-full">
                {isEnabled && (
                  <TextField
                    name="ratingName"
                    control={form.control}
                    type="text"
                    placeholder="name"
                  />
                )}
                <TextField
                  name="ratingValue"
                  control={form.control}
                  type="number"
                  placeholder="value"
                />
              </div>
            </div>
            <div className="flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton  className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400">
                Save
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddValue;
