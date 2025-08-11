import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextAreaField from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import TextTagField from '@/components/form/text-tag-field';
import { Form } from '@/components/ui/form';
import { JOBS_STATUS, JOBS_TYPES } from '@/constants/select-options';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDesignationStore, useDialogStore, useJobsStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IJobs } from '@/types/applications';
import { IDesignation } from '@/types/leaves';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm, UseFormReturn } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditJobsProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  designation: z.string().optional(),
  jobType: z.string().optional(),
  skills: z.string().optional(),
  qualification: z.string().optional(),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  experienceRequired: z.string().optional(),
  status: z.string().optional(),
});

type JobFormValues = z.infer<typeof Schema>;

const AddEditJobs: React.FC<AddEditJobsProps> = ({ dialogKey, refetch }) => {
  const form = useForm<JobFormValues>({
    resolver: zodResolver(Schema),
    defaultValues: {
      title: '',
      designation: '',
      jobType: '',
      skills: '',
      qualification: '',
      salaryMin: 0,
      salaryMax: 0,
      experienceRequired: '',
      status: '',
      description: '',
    },
  });

  const user = useAuthStore((store) => store.user);
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [isLoading, setLoading] = useState(false);
  const { entities, setEntities } = useJobsStore();
  const { hasPermission } = useUserPermissionsStore();
  const [loadingDesignations, setLoadingDesignations] = useState<boolean>(false);
  const { entities: designation, pageNo, pageSize, filters, setEntities: setDesignation } = useDesignationStore();

  const onSubmit: SubmitHandler<JobFormValues> = async (value) => {
    const payload: IJobs = {
      title: value.title,
      designation: value.designation,
      jobType: value.jobType,
      skills: value.skills,
      qualification: value.qualification,
      salaryRange: {
        min: value.salaryMin,
        max: value.salaryMax,
      },
      experienceRequired: value.experienceRequired,
      status: value.status,
      description: value.description,
    };

    const cleanedPayload = removeEmptyKeysValues(payload);

    try {
      setLoading(true);
      if (isEditTrue) {
        await update<IJobs, IJobs>('jobs', data?.id, cleanedPayload as IJobs);
      } else {
        await create<IJobs, IJobs>('jobs', cleanedPayload as IJobs);
      }
      if (refetch) refetch();
      onDialogChange(dialogKey, false, {});
    } catch (error) {
      toast.error('Error while saving job');
    } finally {
      setLoading(false);
    }
  };

  const fetchDesignation = async () => {
    try {
      setLoadingDesignations(true);
      const response = await search<IDesignation>('designations', {
        query: { ...filters },
      });
      if (response) {
        setDesignation(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoadingDesignations(false);
    }
  };

  useEffect(() => {
    fetchDesignation();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    if (isEditTrue && data) {
      form.reset({
        title: data.title ?? '',
        designation: data.designation?.id ?? '',
        jobType: data.jobType ?? '',
        skills: data.skills ?? '',
        qualification: data.qualification ?? '',
        salaryMin: data.salaryRange?.min ?? 0,
        salaryMax: data.salaryRange?.max ?? 0,
        experienceRequired: data.experienceRequired ?? '',
        status: data.status ?? '',
        description: data.description ?? '',
      });
    } else {
      form.reset({
        title: '',
        designation: '',
        jobType: '',
        skills: '',
        qualification: '',
        salaryMin: 0,
        salaryMax: 0,
        experienceRequired: '',
        status: '',
        description: '',
      });
    }
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Jobs' : 'Add Jobs'}
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            <TextField
              isMandatory={true}
              formClass="w-full"
              type="text"
              name="title"
              control={form.control}
              label="Title"
              placeholder="Title"
            />
            <SelectField
              name="jobType"
              control={form.control}
              options={JOBS_TYPES}
              label="JobType"
              placeholder="JobType"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            <div>
              <div className="text-xs text-black font-medium mt-2 mb-1">
                Skill
              </div>
              <TextTagField
                name="skills"
                value={form.watch('skills') ?? ''} 
                onChange={(value) => form.setValue('skills', value)}
                placeholder="skills"
                isMandatory={true}
                error={form.formState.errors.skills?.message}
                classname='text-xs'
              />
            </div>
            <TextField
              formClass="w-full"
              type="text"
              name="qualification"
              control={form.control}
              label="Qualification"
              placeholder="Qualification"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            <TextField
              isMandatory
              formClass="w-full"
              type="number"
              name="salaryMin"
              control={form.control}
              label="Min Salary"
              placeholder="Enter min salary"
            />
            <TextField
              formClass="w-full"
              type="number"
              name="salaryMax"
              control={form.control}
              label="MaxSalary"
              placeholder="MaxSalary"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            <TextField
              formClass="w-full"
              type="text"
              name="experienceRequired"
              control={form.control}
              label="Experience"
              placeholder="Experience"
            />
            <SelectField
              name="status"
              control={form.control}
              options={JOBS_STATUS}
              label="Status"
              placeholder="Status"
            />
          </div>
          <TextAreaField
            name="description"
            control={form.control}
            rows={5}
            label="Description"
            placeholder="Description"
          />
          <div className="flex items-center justify-center mt-8">
            <LoadingButton
              isLoading={isLoading}
              className="bg-primary py-3 px-12 text-white font-bold rounded hover:bg-primary"
            >
              {isEditTrue ? 'Update' : 'Submit'}
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditJobs;