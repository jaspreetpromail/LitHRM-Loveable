import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import SelectField from '@/components/form/select-field';
import { EmployeeFormSteps, useAddEmployeeFormStore } from '../add-employee-form.store';
import { DEPARTMENT, DESIGNATION_OFFICIAL, EMPLOYEE_TYPE, REPORTING_MANAGER_OPTIONS } from '@/constants/select-options';
import { Typography } from '@/components/common/typography';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { current } from 'immer';
import { useDepartmentsStore } from '@/stores';
import { search } from '@/http/generic-api';
import { IDepartment } from '@/types/leaves';
import { useEffect } from 'react';

const schema = z.object({
  employeeType: z.string().min(1, 'Employee Type is required'),
  dateOfJoining: z.union([z.string().min(1, 'Date Of Joining is required'), z.date()]),
  employeeId: z.string().min(1, 'Employee Code is required'),
  designation: z.string().min(1, 'Designation is required'),
  departmentId: z.string().min(1, 'Department is required.'),
  reportingManager: z.string().optional(),
});

export type OfficialInformationInput = z.TypeOf<typeof schema>;

const OfficialInformation = () => {
  const { id } = useParams();

  const { officialInfo, setFormData, completeStep } = useAddEmployeeFormStore();

  const getEmployeeId = () => {
    return 'BC0000';
  };

  const form = useForm<OfficialInformationInput>({
    resolver: zodResolver(schema),
    defaultValues: {
      employeeType: officialInfo?.employeeType || '',
      dateOfJoining: officialInfo?.dateOfJoining || '',
      employeeId: officialInfo?.employeeId || getEmployeeId(),
      designation: officialInfo?.designation || '',
      departmentId: officialInfo?.departmentId || '',
      reportingManager: officialInfo?.reportingManager || '',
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

  if (id) {
    return (
      <div className="flex flex-col justify-between w-full">
        <Typography variant="h4">Employee Official Details</Typography>
        <div className="flex items-center justify-center">
          <Button
            onClick={() => handleContinue()}
            className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400"
          >
            Continue
          </Button>
        </div>
      </div>
    );
  }

  const {
    entities,
    
    setEntities,
   
  } = useDepartmentsStore();

  const fetch = async () => {
    try {
      const response = await search<IDepartment>('departments', {
        serverPaging:false
      });
      if (response) {
        setEntities(response);
        console.log('departments', response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

    const depOptions = entities.map((item)=>(
        {
          label:item.name,
          value:item.id
        }
    ))

  useEffect(() => {
    fetch();
  }, []);



  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between w-full h-3/4" noValidate>
        <div className="space-y-4">
          <Typography variant="h4">Employee Official Details</Typography>
          <div className="grid grid-cols-2 gap-4 w-full">
            <SelectField
              options={EMPLOYEE_TYPE}
              name="employeeType"
              control={form.control}
              label="Employee Type"
              placeholder="Employee Type"
            />
            <TextField
              formClass="w-full"
              name="employeeId"
              control={form.control}
              label="Employee Code"
              placeholder="Employee Code"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <SelectField
              name="designation"
              control={form.control}
              options={DESIGNATION_OFFICIAL}
              label="Designation"
              placeholder="Designation"
            />
            <SelectField
              name="departmentId"
              control={form.control}
              options={depOptions}
              label="Department"
              placeholder="Department"
            />
          </div>

          <div className="grid grid-cols-2 gap-4 w-full">
            <DateField formClass="w-full" name="dateOfJoining" control={form.control} label="Date of Joining" />

            <SelectField
              name="reportingManager"
              control={form.control}
              options={REPORTING_MANAGER_OPTIONS}
              label="Reporting Manager"
              placeholder="Select Reporting Manager"
            />
          </div>
        </div>

        <div className="flex items-center justify-center">
          <LoadingButton className="bg-orange-400 py-3 px-20 text-white font-bold rounded hover:bg-orange-400">
            Continue
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
};

export default OfficialInformation;
