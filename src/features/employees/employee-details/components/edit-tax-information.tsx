import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useEmployeeStore } from './employee-store';

interface EditTaxInformationProps {
  dialogKey: string;
  refetch: () => void;
}

const Schema = z.object({
  aadharNumber: z.string().optional(),
  panNumber: z.string().optional(),
  esiNumber: z.string().optional(),
  pfNumber: z.string().optional(),
});

type EditTaxInformationInput = z.infer<typeof Schema>;

const EditTaxInformation: React.FC<EditTaxInformationProps> = ({ dialogKey }) => {
  const { onDialogChange } = useDialogStore();
  const { employee } = useEmployeeStore();
  const [loading, setLoading] = useState(false);

  const form = useForm<EditTaxInformationInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      aadharNumber: '',
      panNumber: '',
      esiNumber: '',
      pfNumber: '',
    },
  });

  useEffect(() => {
    if (employee) {
      form.reset({
        aadharNumber: employee.aadharNumber || '',
        panNumber: employee.panNumber || '',
        esiNumber: employee.esiNumber || '',
        pfNumber: employee.pfNumber || '',
      });
    }
  }, [employee, form]);

  const onSubmit: SubmitHandler<EditTaxInformationInput> = (values) => {
    console.log(values);
    onDialogChange(dialogKey, false);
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
                name="esiNumber"
                control={form.control}
                placeholder="Enter ESI number"
              />
              <TextField
                label="PF Number"
                name="pfNumber"
                control={form.control}
                placeholder="Enter PF number"
              />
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