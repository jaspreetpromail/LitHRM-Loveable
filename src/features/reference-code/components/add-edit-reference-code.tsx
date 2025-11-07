import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { Switch } from '@/components/ui/switch';
import { create, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IReferenceCode, IReferenceCodePayload } from '@/types/referencec-code';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddReferenceCodeProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  refNo: z.string().optional(),
  purpose: z.string().optional(),
  isUsed: z.boolean().optional(),
});

export type AddReferenceCodeInput = z.infer<typeof Schema>;

const AddEditReferenceCode: React.FC<AddReferenceCodeProps> = ({ dialogKey, refetch }) => {
  const { dialogs, onDialogChange, data } = useDialogStore();
  const [loading, setLoading] = useState(false);
  const user = useAuthStore((store) => store.user);
  const isEdit = Boolean(data && Object.keys(data).length);
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm<AddReferenceCodeInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      refNo: '',
      purpose: '',
      isUsed: false,
    },
  });

  const fillForm = (data: any) => {
    form.reset({
      refNo: data?.refNo || '',
      purpose: data?.purpose || '',
      isUsed: data?.isUsed || false,
    });
  };

  useEffect(() => {
    if (data && isEdit) fillForm(data);
  }, [data]);

  useEffect(() => {
    if (!dialogs[dialogKey]) {
      form.reset();
    }
  }, [dialogs[dialogKey]]);

  const onSubmit: SubmitHandler<AddReferenceCodeInput> = async (values) => {
    try {
      setLoading(true);
      const payload: IReferenceCodePayload = {
        refNo: values.refNo || '',
        purpose: values.purpose || '',
        isUsed: values.isUsed ?? false,
        organization: user?.organization?.id || '',
      };

      if (isEdit) {
        if (!hasPermission('referenceCodes', 'update')) {
          return;
        }
        const res = await update<IReferenceCodePayload, IReferenceCode>('referenceCodes', data?.id, payload);
        if (res) {
          toast.success('Reference code updated successfully!');
          refetch?.();
          onDialogChange(dialogKey, false);
        }
      } else {
        if (!hasPermission('referenceCodes', 'create')) {
          return;
        }
        await create<IReferenceCodePayload, IReferenceCode>('referenceCodes', payload);
        toast.success('Reference code created successfully!');
        form.reset();
        refetch?.();
        onDialogChange(dialogKey, false);
      }
    } catch (error) {
      toast.error('Failed to submit reference code');
      console.error('Submit Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset();
      fillForm({});
    };
  }, [dialogs[dialogKey]]);

  const handleUpperCase = (fieldName: keyof AddReferenceCodeInput, value: string) => {
    form.setValue(fieldName, value.toUpperCase() as any, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={isEdit ? 'Edit Reference Code' : 'Add Reference Code'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-2 mb-10">
            <TextField
              name="refNo"
              control={form.control}
              type="text"
              label="Reference Number"
              placeholder="Enter reference number"
              onChange={(e) => handleUpperCase('refNo', e.target.value)}
            />
            <TextField name="purpose" control={form.control} type="text" label="Purpose" placeholder="Enter purpose" />

            <Controller
              name="isUsed"
              control={form.control}
              render={({ field }) => (
                <div className="flex items-center gap-2 pt-2">
                  <Typography variant="table" className="text-black font-medium">
                    Is Used
                  </Typography>
                  <Switch checked={field.value} onCheckedChange={field.onChange} className="h-5 w-10 rounded-full" />
                </div>
              )}
            />
          </div>

          <div className="flex justify-center gap-3">
            <LoadingButton
              disabled={loading}
              isLoading={loading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditReferenceCode;
