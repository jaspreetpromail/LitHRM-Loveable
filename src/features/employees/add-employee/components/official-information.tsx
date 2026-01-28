import DateYearField from '@/components/common/date-year-picker';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectField from '@/components/form/select-field';
import { Form } from '@/components/ui/form';
import { EMPLOYEE_TYPE } from '@/constants/select-options';
import { create, get, search } from '@/http/generic-api';
import { ServerPageModel } from '@/http/contracts';
import { useDepartmentsStore, useDesignationOptionsStore, useEmployeeStore } from '@/stores';
import { IEmployee } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { z } from 'zod';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import TextField from '@/components/form/text-field';
import { IDepartment } from '@/types/department';
import SearchSelect from '@/components/form/search-select';
import { IDesignation } from '@/types/designation';
import toast from 'react-hot-toast';

const schema = z.object({
  employeeType: z.string().min(1, 'Employee Type is required'),
  dateOfJoining: z.union([z.string().min(1, 'Date Of Joining is required'), z.date()]),
  employeeId: z.string().min(1, 'Employee Code is required'),
  designationId: z.string().min(1, 'Designation is required'),
  departmentId: z.string().min(1, 'Department is required.'),
  reportingManager: z.string().optional(),
  relievingDate: z.union([z.string(), z.date()]).optional(),
});

export type OfficialInformationInput = z.TypeOf<typeof schema>;

const OfficialInformation = () => {
  const { id } = useParams();
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const { officialInfo, setFormData, completeStep } = useAddEmployeeFormStore();

  const form = useForm<OfficialInformationInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeType: officialInfo?.employeeType || '',
      dateOfJoining: officialInfo?.dateOfJoining || '',
      employeeId: officialInfo?.employeeId || '',
      designationId: officialInfo?.designationId || '',
      departmentId: officialInfo?.departmentId || '',
      reportingManager: officialInfo?.reportingManager || '',
      relievingDate: officialInfo?.relievingDate || '',
    },
  });

  const onSubmit: SubmitHandler<OfficialInformationInput> = async (values) => {
    setFormData({ officialInfo: values, currentStep: EmployeeFormSteps.TaxInfo });
    completeStep(EmployeeFormSteps.OfficialInfo);
  };

  const handleContinue = () => {
    setFormData({ currentStep: EmployeeFormSteps.TaxInfo });
    completeStep(EmployeeFormSteps.OfficialInfo);
  };

  const { entities, setEntities } = useDepartmentsStore();
  const { entities: designations, setEntities: setDesignaiton, filters } = useDesignationOptionsStore();

  const fetchDepartment = async () => {
    try {
      const response = await search<IDepartment>('departments', {
        serverPaging: false,
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const fetchDesignation = async () => {
    try {
      const response = await get<ServerPageModel<IDesignation>>('designations', {
        serverPageInput: {
          query: { departmentId: form.watch('departmentId') },
        },
      });
      if (response) {
        setDesignaiton(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const fetchEmployee = async () => {
    const response = await search<IEmployee>('profiles', {
      serverPaging: false,
      query: { status: 'active' },
    });
    if (response) setEmployeeEntities(response);
  };

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
  }));

  const depOptions = entities?.map((item) => ({
    value: item.id,
    label: item?.name,
  }));

  const desOption = designations?.map((item) => ({
    value: item?.id,
    label: item?.name,
  }));

  const departmentId = form.watch('departmentId');

  useEffect(() => {
    fetchDepartment();
    fetchEmployee();

    if (departmentId) {
      fetchDesignation();
    }
  }, [departmentId]);

  useEffect(() => {
    if (id) {
      completeStep(EmployeeFormSteps.OfficialInfo);
    }
  });

  const handleAddDepartment = async (value: string) => {
    try {
      
      const response = await create<any, IDepartment>('departments', { name: value });
      if (response) {
        toast.success(`Department "${value}" created successfully`);
        await fetchDepartment();
        form.setValue('departmentId', response.id);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const handleAddDesignation = async (value: string) => {
    const departmentId = form.watch('departmentId');
    if (!departmentId) {
      toast.error('Please select a department first');
      return;
    }
    try {
      const response = await create<any, IDesignation>('designations', {
        name: value,
        departmentId: departmentId,
      });
      if (response) {
        toast.success(`Designation "${value}" created successfully`);
        await fetchDesignation();
        form.setValue('designationId', response.id);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-2">
          <Typography variant="h4">Employee Official Details</Typography>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            <TextField name="employeeId" control={form.control} label="Employee Id" placeholder="Employee Id" />
            <SelectField
              isMandatory={true}
              options={EMPLOYEE_TYPE}
              name="employeeType"
              control={form.control}
              label="Employee Type"
              placeholder="Employee Type"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            <SearchSelect
              name="departmentId"
              control={form.control}
              items={depOptions || []}
              label="Department *"
              placeholder="Select Department"
              onAdd={handleAddDepartment}
            />
            <SearchSelect
              name="designationId"
              disabled={!form.watch('departmentId')}
              control={form.control}
              items={desOption || []}
              label="Designation *"
              placeholder="Select Designation"
              onAdd={handleAddDesignation}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            <DateYearField
              isMandatory={true}
              maxYear={new Date().getFullYear()}
              formClass="w-full"
              name="dateOfJoining"
              control={form.control}
              label="Date of Joining"
            />

            <SelectField
              name="reportingManager"
              control={form.control}
              options={empOptions}
              label="Reporting Manager (optional)"
              placeholder="Select Reporting Manager"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
            {id && (
              <DateYearField
                isMandatory={false}
                maxYear={new Date().getFullYear() + 1}
                formClass="w-full"
                name="relievingDate"
                control={form.control}
                label="Relieving Date"
              />
            )}
          </div>
        </div>

        <div className="flex items-center justify-center mt-8">
          <LoadingButton className="py-3 px-20 font-bold">
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default OfficialInformation;
