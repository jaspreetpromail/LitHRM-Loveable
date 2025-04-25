import LoadingButton from '@/components/common/loading-button';
import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import { Typography } from '@/components/common/typography';
import { Button } from '@/components/ui/button';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { create, search } from '@/http/generic-api';
import { useEffect, useState } from 'react';
import { IEmployee, IUpdate } from '@/types/employee';
import { Paths } from '@/constants';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import SelectField from '@/components/form/select-field';
import { ISalaryStructure } from '@/types/leaves';
import { useSalaryStructureStore } from '@/stores';

const schema = z.object({
  salary: z.union([z.string(), z.number()]),
  hra: z.union([z.string(), z.number()]),
  medicalAllowance: z.union([z.string(), z.number()]),
  otherAllowance: z.union([z.string(), z.number()]),
  professionalTax: z.union([z.string(), z.number()]),
  epf: z.union([z.string(), z.number()]),
  esi: z.union([z.string(), z.number()]),
  salaryStructure: z.string().min(1, 'required'),
});

export type SalaryDetailsInput = z.TypeOf<typeof schema>;

const SalaryDetails = () => {
  const { id } = useParams();
  const { salary, setFormData, completeStep, personalInfo, officialInfo, taxInfo, reset } = useAddEmployeeFormStore();
  const [serachParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { entities, filters, setEntities } = useSalaryStructureStore();

  const form = useForm<SalaryDetailsInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      salary: salary?.salary || '',
      hra: salary?.hra || '',
      medicalAllowance: salary?.medicalAllowance || '',
      otherAllowance: salary?.otherAllowance || '',
      professionalTax: salary?.professionalTax || '',
      epf: salary?.epf || '',
      esi: salary?.esi || '',
      salaryStructure: salary?.salaryStructure || '',
    },
  });

  const onSubmit: SubmitHandler<SalaryDetailsInput> = async (values) => {
    setFormData({ salary: values, currentStep: id ? EmployeeFormSteps.SalaryDetails : EmployeeFormSteps.SetPassword });
    completeStep(EmployeeFormSteps.SalaryDetails);

    const update = {
      userId: serachParams.get('userId'),
      ...personalInfo,
      ...officialInfo,
      ...taxInfo,
      phone: String(personalInfo?.phone),
      emergencyContactNumber: String(personalInfo?.emergencyContactNumber),
      salaryInformation: {
        ...removeEmptyKeysValues(values),
      },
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

  const salaryStructureTypes = entities
    ?.map((salaryStructureType) => {
      if (!salaryStructureType?.name || !salaryStructureType?.id) return null;
      return {
        label: salaryStructureType.name,
        value: salaryStructureType.id,
      };
    })
    .filter(Boolean) as { label: string; value: string }[];

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<ISalaryStructure>('salaryStructureTypes', {
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch();
  }, []);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className=" flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4 mb-10">
          <div className="flex justify-between">
            <div>
              <Typography variant="h4">Add Salary Info</Typography>
              <Typography variant="small">Add your salary details below to add employee</Typography>
            </div>
            <div className=" bg-[#058BF7] rounded-lg text-center pt-3 px-3">
              <h3 className="text-[#FFFFFF] text-xs font-bold">INR 65000.00</h3>
              <h4 className="text-[#FFFFFF] text-xs">Gross Salary</h4>
            </div>
          </div>

          <SelectField
            name="salaryStructure"
            control={form.control}
            options={salaryStructureTypes}
            label="salary Structure"
            placeholder="Select Salary Structure"
          />
          <div className="grid grid-cols-2 gap-4 w-full">
            <TextField
              type="number"
              formClass="w-full"
              name="salary"
              control={form.control}
              label="Total Salary"
              placeholder="Total Salary"
            />
            <TextField
              type="number"
              formClass="w-full"
              name="hra"
              control={form.control}
              label="HRA"
              placeholder="HRA"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <TextField
              type="number"
              formClass="w-full"
              name="medicalAllowance"
              control={form.control}
              label="Medical Allowance"
              placeholder="Medical Allowance"
            />
            <TextField
              type="number"
              formClass="w-full"
              name="otherAllowance"
              control={form.control}
              label="Other Allowance"
              placeholder="Other Allowance"
            />
          </div>
          <Typography variant="h4">Deductions</Typography>
          <div className="grid grid-cols-2 gap-4 w-full">
            <TextField
              type="number"
              formClass="w-full"
              name="professionalTax"
              control={form.control}
              label="Professional Tax"
              placeholder="Professional Tax"
            />
            <TextField
              type="number"
              formClass="w-full"
              name="epf"
              control={form.control}
              label="EPF"
              placeholder="EPF"
            />
            <TextField
              type="number"
              formClass="w-full"
              name="esi"
              control={form.control}
              label="ESI"
              placeholder="ESI"
            />
          </div>
        </div>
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

export default SalaryDetails;
