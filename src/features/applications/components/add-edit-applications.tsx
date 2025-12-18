import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { APP_STATUS } from '@/constants/select-options';
import { search, updateForm, upload } from '@/http/generic-api';
import { useDialogStore, useJobsStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IApplicationsType } from '@/types/applications';
import { IJobs } from '@/types/jobs';
import { removeEmptyKeysValues, removeKey } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddEditApplicationsProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  candidateName: z.string().min(1, 'Candidate name is required').optional(),
  email: z.string().email('Invalid email'),
  phone: z.union([
    z.string().length(10, 'Phone number must be exactly 10 digits'),
    z.number().refine((val) => val.toString().length === 10, {
      message: 'Phone number must be exactly 10 digits',
    }),
  ]),
  resumeUrl: z.string().optional(),
  referrerName: z.string().optional(),
  job: z.string().optional(),
  status: z.string().optional(),
});

type ApplicationFormValues = z.infer<typeof Schema>;

const AddEditApplications: React.FC<AddEditApplicationsProps> = ({ dialogKey, refetch }) => {
  const form = useForm<ApplicationFormValues>({
    resolver: zodResolver(Schema),
    defaultValues: {
      candidateName: '',
      email: '',
      phone: undefined,
      resumeUrl: '',
      referrerName: '',
      job: '',
      status: '',
    },
  });

  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const { entities: jobs, pageNo, pageSize, filters, setEntities: setJobs } = useJobsStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File | null>(null);

  const onSubmit: SubmitHandler<ApplicationFormValues> = async (value) => {
    let payload;

    if (files) {
      payload = removeKey(value, ['resumeUrl']);
    } else {
      payload = value;
    }

    const cleanedPayload = removeEmptyKeysValues(payload);

    const formData = new FormData();

    if (files) {
      formData.append('resumeUrl', files);
    }

    Object.keys(cleanedPayload).forEach((key) => {
      const value = cleanedPayload[key as keyof typeof cleanedPayload];

      formData.append(key, value);
    });

    try {
      if (!hasPermission('applications', 'update')) {
        return;
      }
      setLoading(true);
      if (isEditTrue) {
        await updateForm<IApplicationsType, IApplicationsType>('applications', formData as IApplicationsType, data?.id);
        toast.success('Application updated successfully');
      } else {
        if (!hasPermission('applications', 'create')) {
          return;
        }
        await upload<IApplicationsType, IApplicationsType>('applications', formData as IApplicationsType);
        toast.success('Application created successfully');
      }
      if (refetch) refetch();
      onDialogChange(dialogKey, false, {});
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  const jobsOptions = jobs
    .filter((item) => item?.id)
    .map((item) => ({
      value: item.id as string,
      label: item.title || 'Untitled Job',
    }));

  const AppStatus = APP_STATUS.map((opt) => ({
    label: opt.label ?? opt.Label,
    value: opt.value,
  }));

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
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [pageNo, pageSize, filters]);

  useEffect(() => {
    console.log('Dialog data:', data);

    if (isEditTrue && data) {
      form.reset({
        candidateName: data.candidateName ?? '',
        email: data.email ?? '',
        phone: data.phone ?? '',
        resumeUrl: data.resumeUrl ?? '',
        referrerName: data.referrerName ?? '',
        job: data.job?.id ?? '',
        status: data.status ?? '',
      });
      setFiles(null);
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
      setFiles(null);
    }
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Application' : 'Add Application'}
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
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
          <Typography variant="table" className="text-gray-900 mt-4 font-medium">
            Resume URL
          </Typography>

          <div className="border border-gray-300 max-w-[450px] h-10 flex justify-between gap-16 items-center rounded-lg px-4">
            {files?.name || form.watch('resumeUrl') ? (
              <>
                <Typography variant="small" className="text-gray-800 truncate ">
                  {files?.name || form.watch('resumeUrl')}
                </Typography>
                <button
                  type="button"
                  className="text-primary underline text-xs font-medium"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change
                </button>
              </>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex justify-start items-center cursor-pointer"
              >
                <Typography variant="small" className="text-gray-800">
                  Click to select a file
                </Typography>
              </div>
            )}

            <input
              className="hidden"
              type="file"
              ref={fileInputRef}
              onChange={(e) => setFiles(e.target.files && e.target.files[0])}
            />
          </div>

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
