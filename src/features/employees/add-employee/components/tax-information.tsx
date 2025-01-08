import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import LoadingButton from '@/components/common/loading-button';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import { Button } from '@/components/ui/button';

const schema = z.object({
  esiNumber: z.string().min(1, 'ESINumber Type is required'),
  pfNo: z.string().min(1, 'PF No Type is required'),
});

export type TaxInformationInput = z.TypeOf<typeof schema>;

const TaxInformation = () => {
  const { taxInfo, setFormData, completeStep } = useAddEmployeeFormStore();

  const form = useForm<TaxInformationInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      esiNumber: taxInfo?.esiNumber || '',
      pfNo: taxInfo?.pfNo || '',
    },
  });

  const onSubmit: SubmitHandler<TaxInformationInput> = async (values) => {
    setFormData({ taxInfo: values, currentStep: EmployeeFormSteps.SetPassword });
    completeStep(EmployeeFormSteps.TaxInfo);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 w-full" noValidate>
        <TextField
          formClass="w-full"
          name="esiNumber"
          type="number"
          control={form.control}
          label="ESINumber"
          placeholder="ESINumber"
        />
        <TextField
          formClass="w-full"
          type="number"
          name="pfNo"
          control={form.control}
          label="PFNo"
          placeholder="PFNo"
        />

        <div className="flex items-center gap-4 justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Continue
          </LoadingButton>
          <Button type="submit" variant={'outline'} className="rounded-sm text-xs font-bold">
            Skip
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default TaxInformation;
