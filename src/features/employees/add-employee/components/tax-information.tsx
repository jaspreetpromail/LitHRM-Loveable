import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create } from '@/http/generic-api';
import { IEmployee, IUpdate } from '@/types/employee';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { AxiosError } from 'axios';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';

const schema = z.object({
  esiNumber: z.union([z.string(), z.number(), z.null()]).transform((val) => (val !== null ? String(val) : val)),
  pfNo: z.union([z.string(), z.number(), z.null()]).transform((val) => (val !== null ? String(val) : val)),
  aadharNumber: z.union([z.string(), z.number(), z.null()]).transform((val) => (val !== null ? String(val) : val)),
  panNumber: z.string().length(10, 'PAN card number must be exactly 10 characters.'),
});

export type TaxInformationInput = z.TypeOf<typeof schema>;

const TaxInformation = () => {
  const { id } = useParams();
  const [serachParams] = useSearchParams();
  const { taxInfo, setFormData, completeStep, personalInfo, officialInfo, reset } = useAddEmployeeFormStore();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
    setFormData({ taxInfo: values, currentStep: id ? EmployeeFormSteps.TaxInfo : EmployeeFormSteps.SetPassword });
    completeStep(EmployeeFormSteps.TaxInfo);

    const update = {
      userId: serachParams.get('userId'),
      ...personalInfo,
      ...officialInfo,
      ...values,
      phone: String(personalInfo?.phone),
      emergencyContactNumber: String(personalInfo?.emergencyContactNumber),
    };

    const filteredPayload = removeEmptyKeysValues(update as IUpdate);

    try {
      if (id) {
        setLoading(true);
        await create<IUpdate, IEmployee>('profiles/createAndUpdate', filteredPayload);
        reset();
        navigate(Paths.EMPLOYEES);
      }
    } catch (error) {
      const errorMessage =
        error instanceof AxiosError
          ? error.response?.data?.message || 'Unable to update Employee'
          : typeof error === 'string'
            ? error
            : 'Something went wrong';

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const { setValue } = form;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4 mb-14">
          <Typography variant="h4">Tax Information</Typography>

          <TextField
            isMandatory={true}
            formClass="w-full"
            name="aadharNumber"
            type="number"
            control={form.control}
            label="Aadhar Number"
            placeholder="Aadhar number"
            maxLength={12}
          />

          <TextField
            isMandatory={true}
            formClass="w-full"
            name="panNumber"
            type="text"
            control={form.control}
            label="PAN Card"
            placeholder="PAN Card number"
            maxLength={10}
            pattern="[A-Z0-9]{10}"
            inputMode="text"
            onInput={(e) => {
              e.currentTarget.value = e.currentTarget.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
            }}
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
          <LoadingButton
            isLoading={loading}
            className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400"
          >
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default TaxInformation;
