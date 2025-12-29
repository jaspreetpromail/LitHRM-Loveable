import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { VALUE_OPTIONS } from '@/constants/select-options';
import { create } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IAddValue, IValue } from '@/types/value';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddValueProps {
  dialogKey: string;
  fetchAgain: () => void;
}

type AddValueForm = {
  ratingName?: string;
  ratingValue: number;
};

const AddValue: React.FC<AddValueProps> = ({ dialogKey, fetchAgain }) => {
  const { dialogs, onDialogChange } = useDialogStore();
  const user = useAuthStore((s) => s.user);
  const [isEnabled, setIsEnabled] = useState(true);
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const getSchema = (enabled: boolean) =>
    z.object({
      ...(enabled && { ratingName: z.string().min(1, 'Rating name is required') }),
      ratingValue: z.preprocess((val) => Number(val), z.number().min(1, 'Rating value is required')),
    });

  const [schema, setSchema] = useState(getSchema(isEnabled));

  const form = useForm<AddValueForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      ratingName: '',
      ratingValue: 0,
    },
  });

  useEffect(() => {
    setSchema(getSchema(isEnabled));
    form.reset({ ratingName: '', ratingValue: 0 });
  }, [isEnabled, form.reset]);

  const onSubmit: SubmitHandler<AddValueForm> = async (values) => {
    const payload = {
      ratingName: isEnabled ? values.ratingName : undefined,
      ratingValue: values.ratingValue,
      organization: user?.organization?.id as string,
    };

    try {
      if (!hasPermission('ratingValues', 'create')) {
        return;
      }
      setLoading(true);
      const res = await create<IAddValue, IValue>('ratingValues', payload);
      if (res) {
        onDialogChange(dialogKey, false);
        fetchAgain();
        form.reset();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)}>
      <DialogContent className="max-w-[350px] md:max-w-[500px] rounded-md">
        <DialogHeader>
          <div className="flex gap-5">
            <DialogTitle>Add Value</DialogTitle>
            <Switch checked={isEnabled} onCheckedChange={setIsEnabled} />
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row gap-4 w-full">
                <div className="w-full">
                {isEnabled && 
                <TextField name="ratingName" control={form.control} type="text" placeholder="Name" />}
                </div>
                {/* <TextField name="ratingValue" control={form.control} type="number" placeholder="Value" /> */}
                <SelectField
                  isMandatory={true}
                  name="ratingValue"
                  control={form.control}
                  options={VALUE_OPTIONS}
                  placeholder="Value"
                />
              </div>
            </div>
            <div className="flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton
                className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
                isLoading={isLoading}
              >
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
