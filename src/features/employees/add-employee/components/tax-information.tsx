import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';

const schema = z.object({
  esiNumber: z.string(),
  pfNo: z.string(),
  aadharNumber: z.string().length(12, 'Aadhar number must be exactly 12 digits.'),
  panNumber: z
    .string()
    .length(10, 'PAN card number must be exactly 10 characters.')
});

export type TaxInformationInput = z.TypeOf<typeof schema>;

const TaxInformation = () => {
  const { taxInfo, setFormData, completeStep } = useAddEmployeeFormStore();

  const form = useForm<TaxInformationInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      esiNumber: taxInfo?.esiNumber || '',
      pfNo: taxInfo?.pfNo || '',
      aadharNumber: taxInfo?.aadharNumber || '',
      panNumber: taxInfo?.panNumber || '',
    },
  });

  const onSubmit: SubmitHandler<TaxInformationInput> = async (values) => {
    setFormData({ taxInfo: values, currentStep: EmployeeFormSteps.SetPassword });
    completeStep(EmployeeFormSteps.TaxInfo);
  };

  const { setValue } = form;

  const handlePanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
    setValue('panNumber', value, { shouldValidate: true });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4 mb-14">
          <Typography variant="h4">Tax Information</Typography>

          <Controller
            name="aadharNumber"
            render={({ field }) => (
              <TextField
                {...field}
                isMandatory={true}
                control={form.control}
                formClass="w-full"
                type="text"
                placeholder="Enter your Aadhar number"
                label="Aadhar Number"
                maxLength={12}
              />
            )}
          />

          <Controller
            name="panNumber"
            render={({ field }) => (
              <TextField
                {...field}
                control={form.control}
                isMandatory={true}
                formClass="w-full"
                type="text"
                placeholder="PAN card number"
                label="PAN Card"
                maxLength={10}
             
              />
            )}
          />

          <TextField
            formClass="w-full"
            name="esiNumber"
            type="number"
            control={form.control}
            label="ESI Number"
            placeholder="ESI Number"
          />
          <TextField
            formClass="w-full"
            type="number"
            name="pfNo"
            control={form.control}
            label="PF No"
            placeholder="PF No"
          />
        </div>
        <div className="flex items-center gap-4 justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Continue
          </LoadingButton>
          {/* <Button type="submit" variant={'outline'} className="rounded-sm text-xs font-bold">
            Skip
          </Button> */}
        </div>
      </form>
    </Form>
  );
};

export default TaxInformation;
