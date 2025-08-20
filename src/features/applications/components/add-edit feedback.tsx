import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextAreaField from '@/components/form/form-text-area';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useAuthStore, useDialogStore, useRoundStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { InterviewRounds } from '@/types/applications';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';
import FeedbackRating from './feedback-rating';

interface AddEditFeedbackProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  feedback: z.string().optional(),
  rating: z.number().min(1, 'is required'),
});

type FeedbackFormValues = z.infer<typeof Schema>;

const AddEditFeedback: React.FC<AddEditFeedbackProps> = ({ dialogKey, refetch }) => {
  const user = useAuthStore((store) => store.user);
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const { entities: rounds, pageNo, pageSize, filters, setEntities: setrounds } = useRoundStore();
  const [files, setFiles] = useState<File | null>(null);
  const { id } = useParams();
  const isMarkedDone = data?.markDone === true;

  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(Schema),
    defaultValues: {
      feedback: '',
      rating: 0,
    },
  });

  const onSubmit: SubmitHandler<FeedbackFormValues> = async (value) => {
    const payload = {
      ...value,
      markDone: true,
    };
    const cleanedPayload = removeEmptyKeysValues(payload);
    try {
      if (!hasPermission('applications', 'update')) {
        return;
      }
      setLoading(true);
      const applicationId = id as string;
      if (isEditTrue && data?.id) {
        await update<InterviewRounds, InterviewRounds>(
          `applications/${applicationId}`,
          data.id,
          cleanedPayload as InterviewRounds,
        );
      }

      if (refetch) refetch();
      onDialogChange(dialogKey, false, {});
    } catch (error) {
      toast.error('Error while saving feedback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    console.log('Dialog data:', data);

    if (isEditTrue && data) {
      form.reset({
        feedback: data.feedback ?? '',
        rating: data.rating ?? 0,
      });
      setFiles(null);
    } else {
      form.reset({
        feedback: '',
        rating: 0,
      });
      setFiles(null);
    }
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={isEditTrue ? 'Feedback' : 'Feedback'}
      className="max-h-[520px] md:max-h-[100%] max-w-[500px] overflow-auto no-scrollbar"
      dialogKey={dialogKey}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <div className="space-y-4">
            <div className="space-y-1 pt-2">
              <Typography variant="table" className="font-medium text-black">
                Rating
              </Typography>
              <FeedbackRating
                control={form.control}
                name="rating"
                readOnly={isMarkedDone}
                value={form.watch('rating')}
              />
            </div>
            <TextAreaField
              name="feedback"
              control={form.control}
              rows={5}
              label="Feedback"
              placeholder="Feedback"
              disabled={isMarkedDone}
              className={isMarkedDone ? 'cursor-not-allowed' : ''}
            />
          </div>

          <div className="flex items-center justify-center mt-4">
            {!isMarkedDone && (
              <LoadingButton
                isLoading={isLoading}
                className="bg-primary py-3 px-12 text-white font-bold rounded hover:bg-primary"
              >
                {isEditTrue ? 'Update' : 'Submit'}
              </LoadingButton>
            )}
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditFeedback;
