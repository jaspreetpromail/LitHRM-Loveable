import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { APP_STATUS, JOBS_TYPES } from '@/constants/select-options';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDesignationStore, useDialogStore, useJobsStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { ApplicationsType, IJobs } from '@/types/applications';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditApplicationsProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  candidateName: z.string().min(1, 'Candidate name is required'),
  email: z.string().email('Invalid email'),
  phone: z.union([
    z.string().length(10, 'Phone number must be exactly 10 digits'),
    z.number().refine((val) => val.toString().length === 10, {
      message: 'Phone number must be exactly 10 digits',
    }),
  ]),
  resumeUrl: z.string().url('Invalid URL').optional(),
  referrerName: z.string().optional(),
  job: z.string().optional(),
  status: z.string().optional(),
});

// export const APP_STATUS = [
//   { label: 'Active', value: 'active' },
//   { label: 'Created', value: 'created' },
//   { label: 'Shortlisted', value: 'shortlisted' },
//   { label: 'Rejected', value: 'rejected' },
// ]

type ApplicationFormValues = z.infer<typeof Schema>;

const AddEditApplications: React.FC<AddEditApplicationsProps> = ({ dialogKey, refetch }) => {
  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(Schema),
    defaultValues: {
      candidateName: '',
      email: '',
      phone: '',
      resumeUrl: '',
      referrerName: '',
      job: '',
      status: '',
    },
  });

  const user = useAuthStore((store) => store.user);
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [isLoading, setLoading] = useState(false);
  const { entities, setEntities } = useJobsStore();
  const { hasPermission } = useUserPermissionsStore();
  const [loadingDesignations, setLoadingDesignations] = useState<boolean>(false);
  const { entities: jobs, pageNo, pageSize, filters, setEntities: setJobs } = useJobsStore();
  const [requestLoading, setRequestLoading] = useState<boolean>(false);

  const onSubmit: SubmitHandler<ApplicationFormValues> = async (value) => {
    const payload: ApplicationsType = {
      candidateName: value.candidateName,
      email: value.email,
      phone: value.phone ? Number(value.phone) : undefined,
      resumeUrl: value.resumeUrl,
      referrerName: value.referrerName,
      job: value.job,
      status: value.status,
    };

    const cleanedPayload = removeEmptyKeysValues(payload);

    try {
      setLoading(true);
      if (isEditTrue) {
        await update<ApplicationsType, ApplicationsType>('applications', data?.id, cleanedPayload);
      } else {
        await create<ApplicationsType, ApplicationsType>('applications', cleanedPayload);
      }
      if (refetch) refetch();
      onDialogChange(dialogKey, false, {});
    } catch (error) {
      toast.error('Error while saving application');
    } finally {
      setLoading(false);
    }
  };

  const fetchJobs = async () => {
    try {
      if (!hasPermission('jobs', 'search')) {
        return;
      }
      const response = await search<IJobs>('jobs', {
        query: { ...filters },
      });
      if (response) {
        setJobs(response);
      }
    } catch (error) {
      console.error('Error', error);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [pageNo, pageSize, filters]);

  const jobsOptions = jobs.map((item) => ({
    value: item?.id,
    label: item?.title || 'Untitled Job',
  }));
  
  const AppStatus = APP_STATUS.map((opt) => ({
    label: opt.label ?? opt.Label,
    value: opt.value,
  }));

  useEffect(() => {
    if (isEditTrue && data) {
      form.reset({
        candidateName: data.candidateName ?? '',
        email: data.email ?? '',
        phone: data.phone ?? '',
        resumeUrl: data.resumeUrl ?? '',
        referrerName: data.referrerName ?? '',
        job: data.job ?? '',
        status: data.status ?? '',
      });
    } else {
      form.reset({
        candidateName: '',
        email: '',
        phone: '',
        resumeUrl: '',
        referrerName: '',
        job: '',
        status: '',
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
          <TextField
            isMandatory={true}
            formClass="w-full"
            type="text"
            name="candidateName"
            control={form.control}
            label="Candidate Name"
            placeholder="Candidate Name"
          />
          <TextField
            isMandatory={true}
            formClass="w-full"
            type="email"
            name="email"
            control={form.control}
            label="Email"
            placeholder="Enter Email"
          />
          <TextField
            isMandatory={true}
            formClass="w-full"
            name="phone"
            type="number"
            control={form.control}
            label="Contact Number"
            placeholder="Contact number"
            maxLength={10}
          />
          <TextField
            isMandatory={true}
            formClass="w-full"
            type="text"
            name="referrerName"
            control={form.control}
            label="Referrer Name"
            placeholder="Referrer Name"
          />
          <SelectField name="job" control={form.control} options={jobsOptions} label="Job" placeholder="Job" />
          <SelectField name="status" control={form.control} options={AppStatus} label="Status" placeholder="Status" />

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

export default AddEditApplications;
