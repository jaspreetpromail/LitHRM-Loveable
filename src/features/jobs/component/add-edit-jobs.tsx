import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import TextAreaField from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { JOBS_STATUS, JOBS_TYPES } from '@/constants/select-options';
import { create, search, update } from '@/http/generic-api';
import {
  useAuthStore,
  useDesignationStore,
  useDialogStore,
  useEmployeeStore,
  useJobsStore,
  useLeaveTypeStore,
} from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IEmployee, IJobs } from '@/types/employee';
import { ILeaveType, IRLeaveBalanceFrom } from '@/types/leave-management';
import { IDepartment, IDesignation } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditJobsProps {
  dialogKey: string;
  refetch?: () => void;
}
const Schema = z.object({
  title: z.string().min(1, 'Title is required'),
  designation: z.string().min(1, 'Designation is required'),
  jobType: z.string().min(1, 'Job Type is required'),
  skills: z.string().min(1, 'Skills are required'),
  qualification: z.string().min(1, 'Qualification is required'),
  salaryMin: z.number().min(1, 'Minimum salary is required'),
  salaryMax: z.number().min(1, 'Maximum salary is required'),
  experienceRequired: z.string().min(1, 'Experience is required'),
  status: z.string().min(1, 'Status is required'),
  description: z.string().min(1, 'Description is required'),
});

type JobFormValues = z.infer<typeof Schema>;

const AddEditJobs: React.FC<AddEditJobsProps> = ({ dialogKey, refetch }) => {
  const form = useForm({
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
  // const [requestLoading, setRequestLoading] = useState<boolean>(false);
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

    try {
      setLoading(true);
      if (isEditTrue) {
        await update<IJobs, IJobs>('jobs', data?.id, payload);
      } else {
        await create<IJobs, IJobs>('jobs', payload);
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
        console.log(response)
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoadingDesignations(false);
    }
  };

  const designationOptions = [
    ...(designation?.map((item) => ({ value: item?.id, label: item?.name })) || []),
    { value: 'all', label: 'All' },
  ];

  useEffect(() => {
    fetchDesignation();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    if (isEditTrue && data) {
      const {
        title,
        designation,
        jobType,
        skills,
        qualification,
        salaryRange,
        experienceRequired,
        status,
        description,
      } = data;

      form.reset({
        title: title ?? '',
        designation: designation ?? '',
        jobType: jobType ?? '',
        skills: skills ?? '',
        qualification: qualification ?? '',
        salaryMin: salaryRange?.min ?? 0,
        salaryMax: salaryRange?.max ?? 0,
        experienceRequired: experienceRequired ?? '',
        status: status ?? '',
        description: description ?? '',
      });
    }

    return () => {
      form.reset();
    };
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Jobs' : 'Add Jobs'}
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <TextField
            isMandatory={true}
            formClass="w-full"
            type="text"
            name="title"
            control={form.control}
            label="Title"
            placeholder="Title"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            <SelectField
              disabled={isEditTrue}
              isMandatory={true}
              name="designation"
              control={form.control}
              options={designationOptions}
              label="Designation"
              placeholder="Select Designation"
            />
            <SelectField
              disabled={isEditTrue}
              isMandatory={true}
              name="jobType"
              control={form.control}
              options={JOBS_TYPES}
              label="JobType"
              placeholder="JobType"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 md:gap-4">
            <TextField
              formClass="w-full"
              type="text"
              name="skills"
              control={form.control}
              label="Skills"
              placeholder="Skills"
            />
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
              isMandatory={true}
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
              isMandatory={true}
              formClass="w-full"
              type="text"
              name="experienceRequired"
              control={form.control}
              label="Experience"
              placeholder="Experience"
            />

            <SelectField
              disabled={isEditTrue}
              isMandatory={true}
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
