import LoadingButton from '@/components/common/loading-button';
import { SubmitHandler, useForm, useWatch } from 'react-hook-form';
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
import { useEffect, useRef, useState } from 'react';
import { IEmployee, ISalaryComponent, IUpdate } from '@/types/employee';
import { Paths } from '@/constants';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import SelectField from '@/components/form/select-field';
import { ISalaryStructure } from '@/types/leaves';
import { useAuthStore, useSalaryStructureStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';

const schema = z.object({
  grossSalary: z.union([z.string(), z.number()]),
  salaryStructure: z.string(),
  components: z.array(
    z.object({
      isMandatory: z.boolean(),
      order: z.union([z.string(), z.number()]).default(1),
      componentName: z.string(),
      componentType: z.string(),
      valueType: z.string(),
      value: z.union([z.string(), z.number()]),
      amount: z.union([z.string(), z.number()]),
    }),
  ),
});

export type SalaryDetailsInput = z.TypeOf<typeof schema>;

const SalaryDetails = () => {
  const { id } = useParams();
  const { salary, setFormData, completeStep, personalInfo, officialInfo, taxInfo, reset } = useAddEmployeeFormStore();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { entities, filters, setEntities } = useSalaryStructureStore();
  const [additionComponent, setComponent] = useState<ISalaryComponent[] | null>(null);
  const [deductionComponent, setComponentDeductions] = useState<ISalaryComponent[] | null>(null);
  const [avaialivilty, setAvaialivilty] = useState<boolean>(false);
  const user = useAuthStore((store) => store.user);
    const { hasPermission } = useUserPermissionsStore();

  const form = useForm<SalaryDetailsInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      grossSalary: salary?.grossSalary || '',
      salaryStructure: salary?.salaryStructure || '',
      components: salary?.components || [],
    },
  });

  const grossSalary = useWatch({
    control: form.control,
    name: 'grossSalary',
  });

  const onSubmit: SubmitHandler<SalaryDetailsInput> = async (values) => {
    setFormData({
      salary: {
        ...values,
        components: values.components,
      },
      currentStep: id ? EmployeeFormSteps.SalaryDetails : EmployeeFormSteps.SetPassword,
    });
    completeStep(EmployeeFormSteps.SalaryDetails);

    const update = {
      userId: searchParams.get('userId'),
      ...personalInfo,
      ...officialInfo,
      ...taxInfo,
      phone: String(personalInfo?.phone),
      emergencyContactNumber: String(personalInfo?.emergencyContactNumber),
      salaryInformation: {
        ...removeEmptyKeysValues(values),
        components: values.components,
      },
      organization: user?.organization?.id as string,
    };

    const filteredPayload = removeEmptyKeysValues(update as IUpdate);

    try {
       if (!hasPermission('profiles', 'createAndUpdate')) {
        return;
      }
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
       if (!hasPermission('salaryStructureTypes', 'search')) {
        return;
      }
      const response = await search<ISalaryStructure>('salaryStructureTypes', {
        serverPaging: false,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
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
    const filteredComponents = selectedStructure?.components
      ?.filter((item) => item.componentType === 'addition')
      .map((item) => ({
        componentName: item.componentName,
        componentType: item.componentType,
        value: item.value,
        valueType: item.valueType,
        isMandatory: item.isMandatory,
        order: item.order,
      }));

    const addition = filteredComponents?.map((item) => ({
      ...item,
      amount: Math.round((Number(item.value) / 100) * salary * 100) / 100,
    }));

    setComponent(addition || null);
  };

  const deductions = (salary: number) => {
    const filteredComponents = selectedStructure?.components
      ?.filter((item) => item.componentType === 'subtraction')
      .map((item) => ({
        componentName: item.componentName,
        componentType: item.componentType,
        value: item.value,
        valueType: item.valueType,
        isMandatory: item.isMandatory,
        order: item.order,
      }));

    const deduction = filteredComponents?.map((item) => ({
      ...item,
      amount:
        item.valueType === 'percentage'
          ? Math.round((Number(item.value) / 100) * salary * 100) / 100
          : Number(item.value),
    }));
    setComponentDeductions(deduction || null);
  };

  const calculate = () => {
    let salary = Number(form.watch('grossSalary'));
    salary === 0 ? (salary = 0) : salary;
    components(salary);
    deductions(salary);
  };

  useEffect(() => {
    if (additionComponent || deductionComponent) {
      form.setValue('components', [...(additionComponent ?? []), ...(deductionComponent ?? [])]);
    }
  }, [additionComponent, deductionComponent]);

  const netSalary = () => {
    const gross = Number(grossSalary) || 0;
    const totalDeduction = (deductionComponent ?? []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const net = gross - totalDeduction;
    return Math.round(net * 100) / 100;
  };

  const netAmount = () => {
    const grossSalaryValue = Number(grossSalary) || 0;
    const components = form.watch('components') || [];

    const totalDeduction = components
      .filter((component) => component.componentType === 'subtraction')
      .reduce((sum, component) => sum + (Number(component.amount) || 0), 0);

    const net = grossSalaryValue - totalDeduction;

    return Math.round(net * 100) / 100;
  };

  const additions = salary?.components
    ?.map((item, index) => ({ ...item, index }))
    .filter((item) => item.componentType === 'addition');

  const deductionsUpdate = salary?.components
    ?.map((item, index) => ({ ...item, index }))
    .filter((item) => item.componentType === 'subtraction');
  const hasMounted = useRef(false);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      if (!salary?.grossSalary) {
        setAvaialivilty(true);
      }
      return; // Skip on first mount
    }

    if (id && Number(grossSalary) >= 0) {
      calculate();
    }
  }, [id, grossSalary]);

  useEffect(() => {
    fetch();
  }, []);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4 mb-10">
          <div className="flex justify-between">
            <div>
              <Typography variant="h4">Add Salary Info</Typography>
              <Typography variant="small">Add your salary details below to add employee</Typography>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full items-baseline">
            <SelectField
              name="salaryStructure"
              control={form.control}
              options={salaryStructureTypes}
              label="Salary Structure"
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

              {!id && (
                <Button
                  className="mb-0.5"
                  type="button"
                  variant={'outline'}
                  disabled={!grossSalary}
                  onClick={(e) => {
                    e.preventDefault();
                    calculate();
                  }}
                >
                  Calculate
                </Button>
              )}
            </div>
          </div>

          {avaialivilty ? (
            <>
              {additionComponent && <Typography variant="h4">Additions</Typography>}
              {additionComponent?.map((item, i) => (
                <div key={i + 'a'} className="flex justify-between">
                  <Typography variant="body">
                    {item.componentName} {item.valueType === 'percentage' ? `(${item.value}%)` : '(fixed)'}
                  </Typography>
                  <Typography variant="body">&#8377; {Number(item.amount)?.toFixed(2)}</Typography>
                </div>
              ))}
              {deductionComponent && <Typography variant="h4">Deductions</Typography>}
              {deductionComponent?.map((item, i) => (
                <div key={i + 'd'} className="flex justify-between">
                  <Typography variant="body">
                    {item.componentName} {item.valueType === 'percentage' ? `(${item.value}%)` : '(fixed)'}
                  </Typography>
                  <Typography variant="body">&#8377; {Number(item.amount)?.toFixed(2)}</Typography>
                </div>
              ))}
              {deductionComponent && (
                <div className="flex justify-between">
                  <Typography variant="body">Net Amount</Typography>
                  <Typography variant="body">&#8377; {netSalary()}</Typography>
                </div>
              )}
            </>
          ) : (
            <>
              {additions && additions?.length > 0 && <Typography variant="h4">Additions</Typography>}
              {additions?.map((item) => (
                <div key={item.index + 'e'} className="flex justify-between">
                  <Typography variant="body">
                    {item.componentName} {item.valueType === 'percentage' ? `(${item.value}%)` : '(fixed)'}
                  </Typography>
                  <TextField
                    key={item.index}
                    isMandatory={true}
                    name={`components.${item.index}.amount`}
                    control={form.control}
                    type="number"
                    placeholder={`${item.componentName}`}
                  />
                </div>
              ))}
              <Typography variant="h4">Deductions</Typography>
              {deductionsUpdate?.map((item) => (
                <div key={item.index + 'e'} className="flex justify-between">
                  <Typography variant="body">
                    {item.componentName} {item.valueType === 'percentage' ? `(${item.value}%)` : '(fixed)'}
                  </Typography>
                  <TextField
                    key={item.index}
                    isMandatory={true}
                    name={`components.${item.index}.amount`}
                    control={form.control}
                    type="number"
                    placeholder={`${item.componentName}`}
                  />
                </div>
              ))}
              {deductionsUpdate && (
                <div className="flex justify-between">
                  <Typography variant="body">Net Amount</Typography>
                  <Typography variant="body">&#8377; {netAmount()}</Typography>
                </div>
              )}
            </>
          )}
        </div>
        <div className="flex items-center gap-4 justify-center">
          {id ? (
            <LoadingButton
              isLoading={loading}
              className="bg-primary py-3 px-20 text-white font-bold rounded hover:bg-primary"
            >
              Continue
            </LoadingButton>
          ) : (
            <Button className="bg-primary py-3 px-20 text-white font-bold rounded hover:bg-primary">Continue</Button>
          )}
        </div>
      </form>
    </Form>
  );
};

export default SalaryDetails;
