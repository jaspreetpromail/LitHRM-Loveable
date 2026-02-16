import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { Paths } from '@/constants';
import { create, search } from '@/http/generic-api';
import { useAuthStore, useSalaryStructureStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee, ISalaryInformation, IUpdate } from '@/types/employee';
import { ISalaryComponent, ISalaryStructure } from '@/types/salary-structure';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm, useWatch } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';

const schema = z.object({
  grossSalary: z.union([z.string(), z.number()]),
  salaryStructure: z.string().min(1, 'Salary structure is required'),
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
  const { salary, setFormData, completeStep, personalInfo, officialInfo, taxInfo, reset } = useAddEmployeeFormStore();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { entities, filters, setEntities } = useSalaryStructureStore();
  const [additionComponent, setComponent] = useState<ISalaryComponent[]>([]);
  const [deductionComponent, setComponentDeductions] = useState<ISalaryComponent[]>([]);
  const user = useAuthStore((store) => store.user);
  const { hasPermission } = useUserPermissionsStore();
  const { id } = useParams();

  const form = useForm<SalaryDetailsInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      grossSalary: salary?.grossSalary || '',
      salaryStructure:
        typeof salary?.salaryStructure === 'string'
          ? (salary?.salaryStructure as string)
          : (salary?.salaryStructure as ISalaryStructure | undefined)?.id || '',
      components: salary?.components || [],
    },
  });

  const grossSalary = useWatch({
    control: form.control,
    name: 'grossSalary',
  });

  const salaryStructure = useWatch({
    control: form.control,
    name: 'salaryStructure',
  });

  const onSubmit: SubmitHandler<SalaryDetailsInput> = async (values) => {
    const { salaryStructure: selectedStructureId, grossSalary } = values;
    const structureEntity = entities.find((item) => item.id === selectedStructureId);

    const salaryInformation: ISalaryInformation = {
      ...(salary ?? {}),
      grossSalary,
      salaryStructure:
        structureEntity || (typeof salary?.salaryStructure === 'object' ? salary?.salaryStructure : undefined),
      components: [...additionComponent, ...deductionComponent!],
    };

    const salaryStructureIdForPayload =
      selectedStructureId ||
      (typeof salaryInformation.salaryStructure === 'object'
        ? salaryInformation.salaryStructure?.id
        : (salaryInformation.salaryStructure as string | undefined));

    if (!salaryStructureIdForPayload) {
      return;
    }

    setFormData({
      salary: {
        ...salaryInformation,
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
        ...salaryInformation,
        salaryStructure: salaryStructureIdForPayload,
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
      toast.error(error instanceof Error ? error.message : String(error));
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
      toast.error(error instanceof Error ? error.message : String(error));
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

  const selectedStructure = entities.find((item) => item.id === salaryStructure);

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
        amount: 0, 
      }));

    const addition = filteredComponents?.map((item) => ({
      ...item,
      amount: Math.round((Number(item.value) / 100) * salary * 100) / 100,
    }));

    setComponent(addition || []);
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
    setComponentDeductions(deduction || []);
  };

  const calculate = () => {
    let salary = Number(form.watch('grossSalary')) || 0;
    components(salary);
    deductions(salary);
  };

  useEffect(() => {
    if (salaryStructure) {
      calculate();
    }
  }, [salaryStructure, grossSalary]);

  useEffect(() => {
    fetch();
  }, []);

  const netSalary = () => {
    const gross = Number(grossSalary) || 0;
    const totalDeduction = (deductionComponent ?? []).reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const net = gross - totalDeduction;
    return Math.round(net * 100) / 100;
  };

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
            </div>
          </div>

          {/* Show details only for the selected plan */}
          {salaryStructure && selectedStructure && (
            <>
              <Typography variant="body" className="font-semibold">{selectedStructure.name} Details</Typography>

              {additionComponent && additionComponent.length > 0 && (
                <Typography variant="body-small" className="font-semibold">Additions</Typography>
              )}
              {additionComponent?.map((item, i) => (
                <div key={i + 'a'} className="flex justify-between">
                  <Typography variant="body-small">
                    {item.componentName} {item.valueType === 'percentage' ? `(${item.value}%)` : '(fixed)'}
                  </Typography>
                  <Typography variant="body-small">₹ {(Number(item.amount) || 0).toFixed(2)}</Typography>
                </div>
              ))}

              {deductionComponent && deductionComponent.length > 0 && (
                <Typography variant="body-small" className="font-semibold">Deductions</Typography>
              )}
              {deductionComponent?.map((item, i) => (
                <div key={i + 'd'} className="flex justify-between">
                  <Typography variant="body-small">
                    {item.componentName} {item.valueType === 'percentage' ? `(${item.value}%)` : '(fixed)'}
                  </Typography>
                  <Typography variant="body-small">₹ {(Number(item.amount) || 0).toFixed(2)}</Typography>
                </div>
              ))}

              <div className="flex justify-between">
                <Typography variant="body" className='font-semibold'>Net Amount</Typography>
                <Typography variant="body" className='font-semibold'>₹ {netSalary()}</Typography>
              </div>
            </>
          )}
        </div>
        <div className="flex items-center gap-4 justify-center">
          {id ? (
            <LoadingButton isLoading={loading} className="py-3 px-20 font-bold">
              Continue
            </LoadingButton>
          ) : (
            <Button className="bg-primary py-3 px-20 text-white font-bold rounded hover-primary">Continue</Button>
          )}
        </div>
      </form>
    </Form>
  );
};

export default SalaryDetails;
