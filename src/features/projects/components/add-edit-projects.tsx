import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, search, update } from '@/http/generic-api';
import { useDialogStore, useEmployeeStore, useProjectsStore } from '@/stores';
import { Employee, IEmployee } from '@/types/employee';
import { Project } from '@/types/project';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddProjectsProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const statusOptions = ['Active', 'Inactive', 'Onhold'] as const;
const priorityOptions = ['Low', 'Medium', 'High'] as const;

const Schema = z.object({
  name: z.string().min(1, 'Project Name is required'),
  code: z.string().min(1, 'Project Code is required'),
  clientName: z.string().min(1, 'Client Name is required'),
  startDate: z.union([z.date(), z.string().min(1, 'Start Date is required')]),
  endDate: z.union([z.date(), z.string().min(1, 'End Date is required')]),
  members: z.array(z.string()).optional(),
  incharge: z.string().optional(),
  description: z.string().min(1, 'Description is required'),
  comments: z.string().min(1, 'Comments are required'),
  status: z.enum(statusOptions, { required_error: 'Status is required' }),
  priority: z.enum(priorityOptions, { required_error: 'Priority is required' }),
});

export type ProjectDetailsInput = z.TypeOf<typeof Schema>;

const AddEditProjects: React.FC<AddProjectsProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const isEdit = !!data?.id;
  const [loading, setLoading] = useState(false);
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const [employeesLoading, setEmployeesLoading] = useState<boolean>(false);

  const form = useForm<ProjectDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      code: '',
      clientName: '',
      startDate: '',
      endDate: '',
      incharge: '',
      members: [],
      description: '',
      comments: '',
      status: 'Active',
      priority: 'Medium',
    },
  });

  const onSubmit: SubmitHandler<ProjectDetailsInput> = async (values) => {
    const payload = {
      name: values.name,
      code: values.code ?? '',
      clientName: values.clientName ?? '',
      startDate: values.startDate ?? '',
      endDate: values.endDate ?? '',
      incharge: values.incharge ?? '',
      members: Array.isArray(values.members) ? values.members : [],
      description: values.description ?? '',
      comments: values.comments ?? '',
      status: values.status,
      priority: values.priority,
    };

    try {
      setLoading(true);
      if (isEdit) {
        await update<ProjectDetailsInput, Project>('projects', data.id, payload);
        toast.success('Project updated successfully');
      } else {
        await create<ProjectDetailsInput, Project>('projects', payload);
        toast.success('Project created successfully');
      }
      form.reset();
      fetchAgain();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error('Failed to save project. Please try again.');
      console.error('Project save error:', error);
    } finally {
      setLoading(false);
    }
  };

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
  }));

  const fetchEmployee = async () => {
    if (employeeEntities.length > 0) return;
    try {
      setEmployeesLoading(true);
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
        query: { status: 'active' },
      });
      if (response) {
        setEmployeeEntities(response);
      }
    } catch (error) {
      toast.error('Error fetching employees');
    } finally {
      setEmployeesLoading(false);
    }
  };

  const fillForm = (data: Partial<any> & { id?: string }) => {
    form.reset({
      ...data,
      incharge: data?.incharge?.id,
      members: data?.members?.map((m: Employee) => m?.id),
    });
  };

  useEffect(() => {
    if (data) {
      fillForm(data);
    }
  }, [data]);

  useEffect(() => {
    return () => {
      form.reset();
      if (!data) {
        fillForm({
          status: 'Active',
          priority: 'Medium',
        });
      }
    };
  }, [dialogs[dialogKey]]);

  useEffect(() => {
    fetchEmployee();
  }, []);

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={isEditTrue ? 'Edit Project' : 'Add Project'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-1">
            <TextField
              name="name"
              control={form.control}
              type="text"
              placeholder="Project name"
              label="Project Name"
              className="w-full mt-4"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <TextField
                name="code"
                control={form.control}
                type="text"
                placeholder="Project code"
                label="Project code"
                className="w-full mt-4"
              />
              <TextField
                name="clientName"
                control={form.control}
                type="text"
                placeholder="Client Name"
                label="Client Name"
                className="w-full mt-4"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <div className="w-full">
                <DateField
                  isMandatory={true}
                  // disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="startDate"
                  control={form.control}
                  label="Start Date"
                />
              </div>
              <div className="w-full">
                <DateField
                  isMandatory={true}
                  // disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  formClass="w-full"
                  name="endDate"
                  control={form.control}
                  label="Last Updated"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
              <div className="w-full">
                <SelectField
                  name="incharge"
                  control={form.control}
                  options={empOptions}
                  placeholder="Project Incharge"
                  label="Project Incharge"
                />
              </div>

              <div className="w-full">
                <MultiSelectTags
                  name="members"
                  control={form.control}
                  items={empOptions}
                  placeholder="Project Members"
                  label="Project Members"
                />
              </div>
            </div>

            <TextField
              name="description"
              control={form.control}
              type="text"
              placeholder="Project Description"
              label="Project Description"
              className="w-full mt-4"
            />

            <TextField
              name="comments"
              control={form.control}
              type="text"
              placeholder="comments"
              label="comments"
              className="w-full mt-4"
            />

            <div className="flex flex-col">
              <Typography variant="small" className="mt-1">
                Project Status
              </Typography>
              <div className="flex border rounded-lg overflow-hidden h-10 mt-1">
                {statusOptions.map((status) => (
                  <button
                    type="button"
                    key={status}
                    onClick={() => form.setValue('status', status, { shouldValidate: true })}
                    className={`px-6 py-2 text-xs transition-all w-[100%] ${
                      form.getValues('status') === status
                        ? status === 'Active'
                          ? 'bg-green-400 text-white'
                          : status === 'Inactive'
                            ? 'bg-gray-400 text-white'
                            : 'bg-yellow-400 text-white'
                        : 'bg-gray-100'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col">
              <Typography variant="small" className="mt-1">
                Priority
              </Typography>
              <div className="flex border rounded-lg overflow-hidden h-10 mt-1">
                {priorityOptions.map((level) => (
                  <button
                    type="button"
                    key={level}
                    onClick={() => form.setValue('priority', level, { shouldValidate: true })}
                    className={`px-6 py-2 text-xs transition-all w-[100%] 
                   ${
                     level.toLowerCase() === 'low'
                       ? form.getValues('priority') === level
                         ? 'bg-red-300 text-white'
                         : 'bg-gray-100'
                       : ''
                   } 
                   ${
                     level.toLowerCase() === 'medium'
                       ? form.getValues('priority') === level
                         ? 'bg-red-400 text-white'
                         : 'bg-gray-100'
                       : ''
                   } 
                   ${
                     level.toLowerCase() === 'high'
                       ? form.getValues('priority') === level
                         ? 'bg-red-500 text-white'
                         : 'bg-gray-100'
                       : ''
                   }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-4">
            <LoadingButton
              isLoading={loading}
              className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
            >
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditProjects;
