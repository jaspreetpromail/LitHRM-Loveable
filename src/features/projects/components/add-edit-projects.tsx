import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import DateField from '@/components/form/date-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { useDialogStore } from '@/stores';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddProjectsProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  projectName: z.string().min(1, 'Project Name is required'),
  projectCode: z.string().optional(),
  clientName: z.string().optional(),
  startDate: z.union([z.string(), z.date()]).optional(),
  lastUpdated: z.union([z.string(), z.date()]).optional(),
  projectIncharge: z.string().optional(),
  projectMembers: z.string().optional(),
  projectDescription: z.string().optional(),
  documents: z.string().optional(),
  projectStatus: z.enum(['active', 'inactive', 'on hold']),
  priority: z.enum(['low', 'medium', 'high']),
});

export type ProjectDetailsInput = z.TypeOf<typeof Schema>;

const AddEditProjects: React.FC<AddProjectsProps> = ({ dialogKey, fetchAgain }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [loading, setLoading] = useState(false);
  const statusOptions: ProjectDetailsInput['projectStatus'][] = ['active', 'inactive', 'on hold'];
  const priorityOptions: ProjectDetailsInput['priority'][] = ['low', 'medium', 'high'];

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      projectName: '',
      projectCode: '',
      clientName: '',
      startDate: '',
      lastUpdated: '',
      projectIncharge: '',
      projectMembers: '',
      projectDescription: '',
      documents: '',
      projectStatus: 'active',
      priority: 'medium',
    },
  });

  // const onSubmit: SubmitHandler<ProjectDetailsInput> = async (values) => {
  //   const payload = {
  //     startDate: values.startDate,
  //     lastUpdated: values.lastUpdated,
  //     projectStatus: values.projectStatus,
  //     priority: values.priority,
  //   };

  //   // try {
  //   //   setLoading(true);
  //   //   await create<IAddDepartment, IDepartment>('departments', payload);
  //   //   onDialogChange('addDepartment', false);
  //   //   fetchAgain();
  //   // } catch (error) {
  //   //   toast.error('Unable to add department');
  //   // } finally {
  //   //   setLoading(false);
  //   // }
  // };

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  const [formData, setFormData] = useState<Partial<ProjectDetailsInput>>({
    projectStatus: 'active',
    priority: 'medium',
  });

  const updateFormData = (newData: Partial<typeof formData>) => {
    setFormData((prev) => ({ ...prev, ...newData }));
  };

  const membersOptions = [
    { label: 'Jashan', value: 'jashan' },
    { label: 'Balwinder', value: 'balwinder' },
    { label: 'Mohit', value: 'mohit' },
    { label: 'Hardeep', value: 'hardeep' },
    { label: 'Sakshi', value: 'sakshi' },
    { label: 'Rajat', value: 'rajat' },
    { label: 'Karan', value: 'karan' },
    { label: 'Vinay', value: 'vinay' },
    { label: 'Navdeep', value: 'navdeep' },
    { label: 'Tanush', value: 'tanush' },
  ]

  const InchargeOption =[
    { label: 'Mohit', value: 'mohit' },
    { label: 'Jass', value: 'jass' },
    { label: 'Rajat', value: 'rajat' },
    { label: 'Karan', value: 'karan' },
    { label: 'Vinay', value: 'vinay' },
  ]

  return (
    <CustomDialog
      className="max-h-[520px] md:max-h-[90%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
      title={isEditTrue ? 'Edit Project' : 'Add Project'}
    >
      <Form {...form}>
        {/* <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate> */}
        <div className="space-y-1">
          <TextField
            name="projectName"
            control={form.control}
            type="text"
            placeholder="Project name"
            label="Project Name"
            className="w-full mt-4"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            <TextField
              name="projectCode"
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
                disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                formClass="w-full"
                name="startDate"
                control={form.control}
                label="Start Date"
              />
            </div>
            <div className="w-full">
              <DateField
                isMandatory={true}
                disabledDates={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                formClass="w-full"
                name="lastUpdated"
                control={form.control}
                label="Last Updated"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            <div className='w-full'>
              <MultiSelectTags
                name="projectIncharge"
                control={form.control}
                items={InchargeOption}
                placeholder="Project Incharge"
                label="Project Incharge"
                />
            </div>

            <div className='w-full'>
              <MultiSelectTags
                name="projectMembers"
                control={form.control}
                items={membersOptions}
                placeholder="Project Members"
                label="Project Members"
              />
            </div>
          </div>

          <TextField
            name="projectDescription"
            control={form.control}
            type="text"
            placeholder="Project Description"
            label="Project Description"
            className="w-full mt-4"
          />

          <TextField
            name="documents"
            control={form.control}
            type="text"
            placeholder="Documents"
            label="Documents"
            className="w-full mt-4"
          />

          <div className="flex flex-col">
            <Typography variant="small" className='mt-1'>Project Status</Typography>
            <div className="flex border rounded-lg overflow-hidden h-10 mt-1">
              {statusOptions.map((status) => (
                <button
                  key={status}
                  onClick={() => updateFormData({ projectStatus: status })}
                  className={`px-6 py-2 text-xs transition-all w-[100%] ${
                    formData.projectStatus === status
                      ? status === 'active'
                        ? 'bg-green-400 text-white'
                        : status === 'inactive'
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
            <Typography variant="small" className='mt-1'>Priority</Typography>
            <div className="flex border rounded-lg overflow-hidden h-10 mt-1">
              {priorityOptions.map((level) => (
                <button
                  key={level}
                  onClick={() => updateFormData({ priority: level })}
                  className={`px-6 py-2 text-xs transition-all w-[100%] 
                   ${
                     level.toLowerCase() === 'low'
                       ? formData.priority === level
                         ? 'bg-orange-400 text-white'
                         : 'bg-gray-100'
                       : ''
                   } 
                   ${
                     level.toLowerCase() === 'medium'
                       ? formData.priority === level
                         ? 'bg-orange-500 text-white'
                         : 'bg-gray-100'
                       : ''
                   } 
                   ${
                     level.toLowerCase() === 'high'
                       ? formData.priority === level
                         ? 'bg-orange-600 text-white'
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
            className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
          >
            Save
          </LoadingButton>
        </div>
        {/* </form> */}
      </Form>
    </CustomDialog>
  );
};

export default AddEditProjects;
