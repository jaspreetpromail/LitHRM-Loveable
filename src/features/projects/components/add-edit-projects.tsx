import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, search, update } from '@/http/generic-api';
import { useDialogStore, useEmployeeStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee } from '@/types/employee';
import { IProject } from '@/types/project';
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
  code: z.string().optional(),
  clientName: z.string().optional(),
  startDate: z.union([z.date(), z.string()]).optional(),
  endDate: z.union([z.date(), z.string()]).optional(),
  members: z.array(z.string()).optional(),
  incharge: z.string().optional(),
  description: z.string().optional(),
  comments: z.string().optional(),
  status: z.enum(statusOptions).optional(),
  priority: z.enum(priorityOptions).optional(),
});

export type ProjectDetailsInput = z.TypeOf<typeof Schema>;

const AddEditProjects: React.FC<AddProjectsProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const isEdit = !!data?.id;
  const [loading, setLoading] = useState(false);
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const [employeesLoading, setEmployeesLoading] = useState<boolean>(false);
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm<ProjectDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: '',
      clientName: '',
      startDate: '',
      endDate: '',
      incharge: '',
      members: [],
      description: '',
      status: 'Active',
      priority: 'Medium',
    },
  });

  const onSubmit: SubmitHandler<ProjectDetailsInput> = async (values) => {
    const payload: ProjectDetailsInput = {
      ...values,
      members: Array.isArray(values.members) ? values.members : [],
    };

    try {
      if (!hasPermission('projects', 'update')) {
        return;
      }
      setLoading(true);
      if (isEdit) {
        await update<ProjectDetailsInput, IProject>('projects', data.id, payload);
        toast.success('Project updated successfully');
      } else {
        if (!hasPermission('projects', 'create')) {
          return;
        }
        await create<ProjectDetailsInput, IProject>('projects', payload);
        toast.success('Project created successfully');
      }
      form.reset();
      fetchAgain();
      onDialogChange(dialogKey, false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const empOptions = employeeEntities
    .filter((user) => user.status === 'active')
    .map((user) => ({
      value: user.id,
      label: user.designation?.name ? `${user.fullName} / ${user.designation.name}` : user.fullName!,
    }));


  const fetchEmployee = async () => {
    if (employeeEntities.length > 0) return;
    try {
      if (!hasPermission('profiles', 'search')) {
        return;
      }
      setEmployeesLoading(true);
      const response = await search<IEmployee>('profiles', {
        serverPaging: false,
        query: { status: 'active' },
      });
      if (response) {
        setEmployeeEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setEmployeesLoading(false);
    }
  };

  const fillForm = (data: Partial<IProject>) => {
    form.reset({
      name: data.name ?? '',
      code: data.code ?? '',
      clientName: data.clientName ?? '',
      status: (data.status as 'Active' | 'Inactive' | 'Onhold') ?? 'Active',
      startDate: data.startDate ?? new Date().toISOString().split('T')[0],
      endDate: data.endDate ?? '',
      description: data.description ?? '',
      priority: (data.priority as 'Low' | 'Medium' | 'High') ?? 'Medium',
      incharge: data?.incharge?.id ?? undefined,
      members: data?.members?.map((m) => m.id) ?? [],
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
    if (hasPermission('profiles', 'search')) {
      fetchEmployee();
    }
  }, []);

  return (
    <CustomDialog
      className="w-[95vw] max-w-[400px] sm:max-w-[500px] md:max-w-[600px] lg:max-w-[700px] rounded-lg"
      dialogKey={dialogKey}
      title={isEditTrue ? 'Edit Project' : 'Add Project'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="space-y-2 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            <TextField
              name="name"
              control={form.control}
              type="text"
              placeholder="Project name"
              label="Project Name"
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
                  formClass="w-full"
                  name="startDate"
                  control={form.control}
                  label="Start Date"
                />
              </div>
              <div className="w-full">
                <DateField
                  isMandatory={true}
                  formClass="w-full"
                  name="endDate"
                  control={form.control}
                  label="Last Updated"
                />
              </div>
            </div>

            {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4"> */}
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
            {/* </div> */}

            <TextField
              name="description"
              control={form.control}
              type="text"
              placeholder="Project Description"
              label="Project Description"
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
                    className={`px-6 py-2 text-xs transition-all w-[100%] ${form.getValues('status') === status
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
                   ${level.toLowerCase() === 'low'
                        ? form.getValues('priority') === level
                          ? 'bg-red-300 text-white'
                          : 'bg-gray-100'
                        : ''
                      } 
                   ${level.toLowerCase() === 'medium'
                        ? form.getValues('priority') === level
                          ? 'bg-red-400 text-white'
                          : 'bg-gray-100'
                        : ''
                      } 
                   ${level.toLowerCase() === 'high'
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
          <div className=" flex justify-center ml-1 gap-3 mt-8">
            <LoadingButton
              isLoading={loading}
              className="py-2 px-8 text-white font-bold"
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
