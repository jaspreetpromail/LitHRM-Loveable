import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import DateField from '@/components/form/date-field';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { ROUND_STATUS } from '@/constants/select-options';
import { create, search, update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useEmployeeStore, useRoundStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { InterviewRoundsResponse } from '@/types/applications';
import { IEmployee } from '@/types/employee';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';

interface AddEditRoundsProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  interviewer: z.string().min(1, 'Employee is required'),
  roundName: z.string().min(1, 'round name is required').optional(),
  type: z.string().optional(),
  scheduledAt: z
    .union([z.string(), z.date()])
    .refine((val) => val !== '' && val !== null, {
      message: 'Date is required',
    })
    .refine((val) => typeof val === 'string' || val instanceof Date, {
      message: 'Date must be a valid string or date',
    }),
  status: z.string().optional(),
});

type RoundsFormValues = z.infer<typeof Schema>;

const AddEditRounds: React.FC<AddEditRoundsProps> = ({ dialogKey, refetch }) => {
  const user = useAuthStore((store) => store.user);
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const { entities: rounds, pageNo, pageSize, filters, setEntities: setrounds } = useRoundStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File | null>(null);
  const { id } = useParams();
  const { entities: employeeEntities, setEntities: setEmployeeEntities } = useEmployeeStore();
  const [employeesLoading, setEmployeesLoading] = useState<boolean>(false);

  const form = useForm<RoundsFormValues>({
    resolver: zodResolver(Schema),
    defaultValues: {
      roundName: '',
      type: '',
      interviewer: '',
      scheduledAt: '',
      status: '',
    },
  });

  const onSubmit: SubmitHandler<RoundsFormValues> = async (value) => {
    const payload = {
      ...value,
    };

    const cleanedPayload = removeEmptyKeysValues(payload);

    try {
      if (!hasPermission('applications', 'update')) {
        return;
      }
      setLoading(true);
      const applicationId = id as string;
      if (isEditTrue && data?.id) {
        await update<InterviewRoundsResponse, InterviewRoundsResponse>(
          `applications/${applicationId}/${data.id}`,
          data.id,
          cleanedPayload as InterviewRoundsResponse,
        );
      } else {
        if (!hasPermission('applications', 'create')) {
          return;
        }
        await create<InterviewRoundsResponse, InterviewRoundsResponse>(
          `applications/${applicationId}/createRound`,
          cleanedPayload as InterviewRoundsResponse,
        );
      }

      if (refetch) refetch();
      onDialogChange(dialogKey, false, {});
    } catch (error) {
      toast.error('Error while saving round');
    } finally {
      setLoading(false);
    }
  };

  const empOptions = employeeEntities.map((user) => ({
    value: user.id,
    label: user.fullName!,
  }));

  const fetchEmployee = async () => {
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
      toast.error('Error fetching employees');
    } finally {
      setEmployeesLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, []);

  useEffect(() => {
    console.log('Dialog data:', data);

    if (isEditTrue && data) {
      form.reset({
        roundName: data.roundName ?? '',
        type: data.type ?? '',
        interviewer: data.interviewer ?? '',
        scheduledAt: data.scheduledAt ?? '',
        status: data.status ?? '',
      });
      setFiles(null);
    } else {
      form.reset({
        roundName: '',
        type: '',
        interviewer: '',
        scheduledAt: '',
        status: '',
      });
      setFiles(null);
    }
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Edit Interview Round' : 'Add Interview Round'}
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <SelectField
            isMandatory={true}
            name="interviewer"
            control={form.control}
            options={empOptions}
            label="Interviewer"
            placeholder="Select an Interviewer"
          />
          <TextField
            isMandatory={true}
            formClass="w-full"
            type="text"
            name="roundName"
            control={form.control}
            label="Round Name"
            placeholder="Round Name"
          />
          <TextField
            isMandatory={true}
            formClass="w-full"
            type="text"
            name="type"
            control={form.control}
            label="Type"
            placeholder="Type"
          />
          <DateField
            showOutSide={false}
            isMandatory={true}
            formClass="w-full"
            name="scheduledAt"
            control={form.control}
            label="Scheduled At"
          />
          <SelectField
            isMandatory={true}
            name="status"
            control={form.control}
            options={ROUND_STATUS}
            label="status"
            placeholder="status"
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

export default AddEditRounds;
