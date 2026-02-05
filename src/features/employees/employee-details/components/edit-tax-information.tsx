import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { useDialogStore, useAuthStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useFieldArray, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useEmployeeStore } from './employee-store';
import { create } from '@/http/generic-api';
import { IEmployee, IUpdate } from '@/types/employee';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import toast from 'react-hot-toast';

interface EditTaxInformationProps {
  dialogKey: string;
  refetch: () => void;
}

const customFieldSchema = z.object({
  label: z.string(),
  description: z.string().optional(),
});

const Schema = z.object({
  aadharNumber: z.string().optional(),
  panNumber: z.string().optional(),
  esiAccount: z.string().optional(),
  pfAccount: z.string().optional(),
  customFields: z.array(customFieldSchema).optional(),
});

type CustomFieldsRecord = Record<string, string> | undefined;

const toCustomFieldArray = (
  fields?: CustomFieldsRecord | { label: string; description?: string }[]
) => {
  if (!fields) return [];
  if (Array.isArray(fields)) return fields;
  return Object.entries(fields).map(([label, value]) => ({
    label,
    description: value,
  }));
};

type EditTaxInformationInput = z.infer<typeof Schema>;

const EditTaxInformation: React.FC<EditTaxInformationProps> = ({ dialogKey, refetch }) => {
  const { onDialogChange } = useDialogStore();
  const { employee } = useEmployeeStore();
  const [loading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const user = useAuthStore((store) => store.user);


  const form = useForm<EditTaxInformationInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      aadharNumber: '',
      panNumber: '',
      esiAccount: '',
      pfAccount: '',
      customFields: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'customFields',
  });

  useEffect(() => {
    if (employee) {
      form.reset({
        aadharNumber: employee.aadharNumber || '',
        panNumber: employee.panNumber || '',
        esiAccount: employee.esiAccount || '',
        pfAccount: employee.pfAccount || '',
        customFields: toCustomFieldArray(employee.customFields as CustomFieldsRecord | { label: string; description?: string }[]),
      });
    }
  }, [employee, form]);

  const onSubmit: SubmitHandler<EditTaxInformationInput> = async (values) => {
    const { customFields, ...taxInfo } = values;

    const payload = {
      userId: employee?.userId || employee?.id,
      ...taxInfo,
      esiAccount: taxInfo.esiAccount,
      pfAccount: taxInfo.pfAccount,
      customFields: customFields || [],
      organization: user?.organization?.id as string,
    };

    const filteredPayload = removeEmptyKeysValues(payload as any);

    try {
      if (!hasPermission('profiles', 'createAndUpdate')) {
        return;
      }
      setLoading(true);
      await create<any, IEmployee>('profiles/createAndUpdate', filteredPayload);
      toast.success('Tax information updated successfully');
      if (refetch) {
        await refetch();
      }
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <CustomDialog
      title="Edit Tax Information"
      className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-4">
            <div className=" w-full mt-4 space-y-1">
              <TextField
                label="Aadhar Number"
                name="aadharNumber"
                control={form.control}
                placeholder="Enter aadhar number"
              />
              <TextField
                label="PAN Number"
                name="panNumber"
                control={form.control}
                placeholder="Enter pan number"
              />
              <TextField
                label="ESI Number"
                name="esiAccount"
                control={form.control}
                placeholder="Enter ESI number"
              />

              <TextField
                label="PF Number"
                name="pfAccount"
                control={form.control}
                placeholder="Enter PF number"
              />

              {/* Custom Fields Display */}
              <div className="mt-6">
                <div className="space-y-2 mb-6">
                  {fields.map((field, index) => (
                    <div key={field.id} className="relative">
                      <Typography variant="table" className="font-semibold text-gray-700">
                        {form.watch(`customFields.${index}.label`)}
                      </Typography>
                      {form.watch(`customFields.${index}.description`) && (
                        <div className="flex items-center gap-2">
                          <TextField
                            formClass="w-full"
                            name={`customFields.${index}.description`}
                            control={form.control}
                            placeholder="Description"
                            type="text"
                          />
                        </div>
                      )}

                      <Button
                        type="button"
                        onClick={() => remove(index)}
                        variant="ghost"
                        size="sm"
                        className="absolute top-0 right-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-center">
              <LoadingButton
                isLoading={loading}
                className="py-2 px-8 font-bold"
              >
                Save
              </LoadingButton>
            </div>
          </div>
        </form>
      </Form>
    </CustomDialog>

  );
};
export default EditTaxInformation;