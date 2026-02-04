import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import {
  DEPARTMENT,
  DESIGNATION_OFFICIAL,
  EMPLOYEE_TYPE,
} from '@/constants/select-options';
import { useDepartmentsStore, useDesignationOptionsStore, useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useEmployeeStore } from './employee-store';
import { get, search } from '@/http/generic-api';
import { IEmployee } from '@/types/employee';
import toast from 'react-hot-toast';
import { IDepartment } from '@/types/department';
import { ServerPageModel } from '@/http/contracts';
import { IDesignation } from '@/types/designation';

interface EditOfficialDetailsProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  employeeId: z.string().min(1, 'Employee ID is required'),
  employeeType: z.string().min(1, 'Employee Type is required'),
  department: z.string().optional(),
  designation: z.string().optional(),
  joiningDate: z.date().optional(),
  reportingManager: z.string().optional(),
  relievingDate: z.date().optional(),
});

type EditOfficialDetailsInput = z.infer<typeof Schema>;

const EditOfficialDetails: React.FC<EditOfficialDetailsProps> = ({ dialogKey }) => {
  const { onDialogChange } = useDialogStore();
  const { employee } = useEmployeeStore();
  const [loading, setLoading] = useState(false);
  const [employees, setEmployees] = useState<IEmployee[]>([]);

  const { entities: departments, setEntities: setDepartments } = useDepartmentsStore();
  const { entities: designations, setEntities: setDesignations } = useDesignationOptionsStore();

  const form = useForm<EditOfficialDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      employeeId: '',
      employeeType: '', 
      department: '',
      designation: '',
      joiningDate: undefined,
      reportingManager: '',
      relievingDate: undefined,
    },
  });

  const departmentId = form.watch('department');

  const fetchDepartments = async () => {
    try {
      const response = await search<IDepartment>('departments', {
        serverPaging: false,
      });
      if (response) {
        const items = (response as any).items || (Array.isArray(response) ? response : []);
        setDepartments({
          items: items,
        } as any);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const fetchDesignations = async () => {
    if (!departmentId) {
      return;
    }
    try {
      const response = await get<ServerPageModel<IDesignation>>('designations', {
        serverPageInput: {
          query: { departmentId: departmentId },
        },
      });
      if (response) {
        const data = response as any;
        if (data.items) {
          setDesignations(data);
        } else if (Array.isArray(data)) {
          setDesignations({
            items: data,
          } as any);
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const fetchEmployees = async () => {
    try {
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
        query: { status: 'active' },
      });
      if (response) {
        const data = (response as any).items || (Array.isArray(response) ? response : []);
        if (Array.isArray(data)) {
          setEmployees(data);
        }
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchDesignations();
  }, [departmentId]);

  useEffect(() => {
    if (employee) {
      form.reset({
        employeeId: employee.employeeId || '',
        employeeType: employee.employeeType || '',
        department: employee.department?.id || employee.department?.name || '',
        designation: employee.designation?.id || employee.designation?.name || '',
        joiningDate: employee.joiningDate ? new Date(employee.joiningDate) : employee.dateOfJoining ? new Date(employee.dateOfJoining) : undefined,
        reportingManager: employee.reportingManager?.id || employee.reportingManager?.name || '',
        relievingDate: employee.relievingDate ? new Date(employee.relievingDate) : undefined,
      });
    }
  }, [employee, form]);

  const onSubmit: SubmitHandler<EditOfficialDetailsInput> = (values) => {
    console.log(values);
    onDialogChange(dialogKey, false);
  };

  const depOptions = (departments || []).map((item) => ({
    value: item.id || '',
    label: item.name || '',
  }));

  const desOptions = (designations || []).map((item) => ({
    value: item.id || '',
    label: item.name || '',
  }));

  const empOptions = employees.map((user) => ({
    value: user.id || '',
    label: user.fullName || '',
  }));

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
              <SelectField
                label="Department"
                name="department"
                control={form.control}
                options={depOptions}
                placeholder="Select department"
              />
              <SelectField
                label="Designation"
                name="designation"
                control={form.control}
                options={desOptions}
                placeholder="Select designation"
              />
              <DateField
                label="Date of Joining"
                name="joiningDate"
                control={form.control}
              />
              <SelectField
                label="Reporting Manager"
                name="reportingManager"
                control={form.control}
                options={empOptions}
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