import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { EMPLOYEE_TYPE } from '@/constants/select-options';
import { ServerPageModel } from '@/http/contracts';
import { create, get, search } from '@/http/generic-api';
import { useDepartmentsStore, useDesignationOptionsStore, useDialogStore, useAuthStore } from '@/stores';
import { IDepartment } from '@/types/department';
import { IDesignation } from '@/types/designation';
import { IEmployee, IOfficialInfoUpdate, IOfficialInformation } from '@/types/employee';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useEmployeeStore } from './employee-store';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import z from 'zod';
import { removeEmptyKeysValues } from '@/utils/helpers';
import DateYearField from '@/components/common/date-year-picker';
import SearchSelect from '@/components/form/search-select';

interface EditOfficialDetailsProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  employeeType: z.string().min(1, 'Employee Type is required'),
  departmentId: z.string().optional(),
  designationId: z.string().optional(),
  dateOfJoining: z.date().optional(),
  reportingManager: z.string().optional(),
  relievingDate: z.date().optional(),
});

type EditOfficialDetailsInput = z.infer<typeof Schema>;

const EditOfficialDetails: React.FC<EditOfficialDetailsProps> = ({ dialogKey, refetch }) => {
  const { onDialogChange } = useDialogStore();
  const { employee } = useEmployeeStore();
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState<IEmployee[]>([]);
  const { hasPermission } = useUserPermissionsStore();
  const user = useAuthStore((store) => store.user);
  const { entities: designations, setEntities: setDesignaiton, filters } = useDesignationOptionsStore();
  const { entities, setEntities } = useDepartmentsStore();


  const form = useForm<EditOfficialDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      employeeId: '',
      employeeType: '',
      departmentId: '',
      designationId: '',
      dateOfJoining: undefined,
      reportingManager: '',
      relievingDate: undefined,
    },
  });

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
    if (response) {
      const items = 'items' in response ? response.items : response;
      setEmployees(Array.isArray(items) ? items : []);
    }
  };

  const [dataLoaded, setDataLoaded] = useState(false);

  const empOptions = employees.map((user) => ({
    value: user.user?.id,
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

  useEffect(() => {
    const loadInitialData = async () => {
      await Promise.all([fetchDepartment(), fetchEmployee()]);
      setDataLoaded(true);
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    if (employee && dataLoaded) {
      const deptId = employee.department?.id || employee.department?.name || '';

      form.reset({
        employeeId: employee.employeeId || '',
        employeeType: employee.employeeType || '',
        departmentId: deptId,
        designationId: employee.designation?.id || employee.designation?.name || '',
        dateOfJoining: employee.dateOfJoining ? new Date(employee.dateOfJoining) : undefined,
        reportingManager: (typeof employee.reportingManager === 'string' ? employee.reportingManager : employee.reportingManager?.userId || employee.reportingManager?.user?.id || employee.reportingManager?.id) || '',
        relievingDate: employee.relievingDate ? new Date(employee.relievingDate) : undefined,
      });

      if (deptId) {
        fetchDesignation();
      }
    }
  }, [employee, dataLoaded]);

  const onSubmit: SubmitHandler<EditOfficialDetailsInput> = async (values) => {
    const { departmentId, designationId, ...rest } = values;
    const payload = removeEmptyKeysValues({
      userId: employee?.user?.id,
      ...rest,
      departmentId: departmentId,
      designationId: designationId,
      organization: user?.organization?.id as string,
    }) as IOfficialInfoUpdate;

    try {
      if (!hasPermission('profiles', 'createAndUpdate')) {
        return;
      }
      setLoading(true);
      await create<IOfficialInfoUpdate, IOfficialInformation>('profiles/createAndUpdate', payload);
      toast.success('Official details updated successfully');
      if (refetch) {
        await refetch();
      }
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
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

  const departmentId = form.watch('departmentId');

  useEffect(() => {
    if (departmentId && dataLoaded) {
      fetchDesignation();
    }
  }, [departmentId]);


  return (
    <CustomDialog
      title="Edit Official Details"
      className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-4">
            <div className="w-full mt-4 space-y-1">
              <TextField
                label="Employee ID"
                name="employeeId"
                control={form.control}
                placeholder="Enter employee ID"
                isMandatory
              />
              <SelectField
                label="Employee Type"
                name="employeeType"
                control={form.control}
                options={EMPLOYEE_TYPE}
                placeholder="Select employee type"
                isMandatory
              />
              <SearchSelect
                name="departmentId"
                control={form.control}
                items={depOptions || []}
                label="Department"
                placeholder="Select Department"
                onAdd={handleAddDepartment}
              />
              <SearchSelect
                name="designationId"
                disabled={!form.watch('departmentId')}
                control={form.control}
                items={desOption || []}
                label="Designation"
                placeholder="Select Designation"
                onAdd={handleAddDesignation}
              />

              <DateYearField
                isMandatory={true}
                maxYear={new Date().getFullYear()}
                formClass="w-full"
                name="dateOfJoining"
                control={form.control}
                label="Date of Joining"
              />
              <SelectField
                isMandatory={true}
                label="Reporting Manager"
                name="reportingManager"
                control={form.control}
                options={empOptions as any}
                placeholder="Select reporting manager"
              />
              <DateField
                label="Relieving Date"
                name="relievingDate"
                control={form.control}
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

export default EditOfficialDetails;