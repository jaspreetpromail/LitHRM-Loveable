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
import { IEmployee, ISalaryComponent, IUpdate } from '@/types/employee';
import { Paths } from '@/constants';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import SelectField from '@/components/form/select-field';
import { ISalaryStructure } from '@/types/leaves';
import { useSalaryStructureStore } from '@/stores';

const schema = z.object({
  grossSalary: z.union([z.string(), z.number()]),
  salaryStructure: z.string().min(1, 'required'),
  components: z.array(
    z.object({
      componentName: z.string(),
      componentType: z.string(),
      valueType: z.string(),
      value: z.string(),
      amount: z.string(),
    }),
  ),
});

export type SalaryDetailsInput = z.TypeOf<typeof schema>;

const SalaryDetails = () => {
  const { id } = useParams();
  const { salary, setFormData, completeStep, personalInfo, officialInfo, taxInfo, reset } = useAddEmployeeFormStore();
  const [serachParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { entities, filters, setEntities } = useSalaryStructureStore();
  const [additionComponent, setComponent] = useState<ISalaryComponent[] | null>(null);
  const [deductionComponent, setComponentDeductions] = useState<ISalaryComponent[] | null>(null);

  const form = useForm<SalaryDetailsInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      grossSalary: salary?.grossSalary || '',
      salaryStructure: salary?.salaryStructure || '',
      components: [],
    },
  });

  const onSubmit: SubmitHandler<SalaryDetailsInput> = async (values) => {
    setFormData({
      salary: { ...values, components: deductionComponent || [] },
      currentStep: id ? EmployeeFormSteps.SalaryDetails : EmployeeFormSteps.SetPassword,
    });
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
        components: deductionComponent,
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

  const fetch = async () => {
    try {
      setLoading(true);
      const response = await search<ISalaryStructure>('salaryStructureTypes', {
        serverPaging: false,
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

  const salaryStructureTypes = entities
    ?.map((salaryStructureType) => {
      if (!salaryStructureType?.name || !salaryStructureType?.id) return null;
      return {
        label: salaryStructureType.name,
        value: salaryStructureType.id,
      };
    })
    .filter(Boolean) as { label: string; value: string }[];

  const selectedStructure = entities.find((item) => item.id === form.watch('salaryStructure'));

  const components = (salary: number) => {
    const filteredComponents = selectedStructure?.components?.filter((item) => item.componentType === 'addition') || [];

    const addition = filteredComponents.map((item) => ({
      ...item,
      amount: (Number(item.value) / 100) * salary,
    }));

    setComponent(addition);
  };

  const deductions = (salary: number) => {
    const filteredComponents =
      selectedStructure?.components
        ?.filter((item) => item.componentType === 'subtraction')
        .map((item) => ({
          componentName: item.componentName,
          componentType: item.componentType,
          value: item.value,
          valueType: item.valueType,
          isMandatory: item.isMandatory,
          order: item.order,
        })) || [];

    const deduction = filteredComponents.map((item) => ({
      ...item,
      amount: item.valueType === 'percentage' ? (Number(item.value) / 100) * salary : Number(item.value),
    }));
    setComponentDeductions(deduction);
  };

  const calculate = () => {
    components(Number(form.watch('grossSalary')));
    deductions(Number(form.watch('grossSalary')));
  };

  const netSalary = () => {
    const grossSalary = Number(form.watch('grossSalary')) || 0;
    const totalDeduction = (deductionComponent ?? []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    if (grossSalary === 0) {
      return totalDeduction === 0;
    }
    const salary = grossSalary - totalDeduction;
    return salary.toFixed(2);
  };

  useEffect(() => {
    if (id && form.watch('grossSalary')) {
      calculate();
    }
  }, [id, form.watch('grossSalary')]);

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
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            <SelectField
              name="salaryStructure"
              control={form.control}
              options={salaryStructureTypes}
              label="salary Structure"
              placeholder="Select Salary Structure"
            />
            <div className="flex items-end gap-2">
              <TextField
                type="number"
                formClass="w-full"
                name="grossSalary"
                control={form.control}
                label="Total Salary"
                placeholder="Total Salary"
              />
              <Button
                className="mb-0.5"
                type="button"
                variant={'outline'}
                disabled={!form.watch('grossSalary')}
                onClick={(e) => {
                  e.stopPropagation(), e.preventDefault(), calculate();
                }}
              >
                Calculate
              </Button>
            </div>
          </div>

          {additionComponent && <Typography variant="h4">Additions</Typography>}
          {additionComponent?.map((item, i) => (
            <div key={i + 'e'} className="flex justify-between">
              <Typography variant="body">
                {item.componentName} {item.valueType === 'percentage' ? `(${item.value}%)` : '(fixed)'}{' '}
              </Typography>
              <Typography variant="body">&#8377; {item.amount?.toFixed(2)} </Typography>
            </div>
          ))}
          {deductionComponent && <Typography variant="h4">Deductions</Typography>}
          {deductionComponent?.map((item, i) => (
            <div key={i + 'e'} className="flex justify-between">
              <Typography variant="body">
                {item.componentName} {item.valueType === 'percentage' ? `(${item.value}%)` : '(fixed)'}
              </Typography>
              <Typography variant="body">&#8377; {item.amount?.toFixed(2)} </Typography>
            </div>
          ))}
          {deductionComponent && (
            <div className="flex justify-between">
              <Typography variant="body">Net Amount</Typography>
              <Typography variant="body">&#8377; {netSalary()}</Typography>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default SalaryDetails;
