import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import TextAreaField from '@/components/form/form-text-area';
import { Form } from '@/components/ui/form';
import { update } from '@/http/generic-api';
import { useDialogStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { removeEmptyKeysValues } from '@/utils/helpers';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { Controller, SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { z } from 'zod';
import FeedbackRating from './feedback-rating';
import { Checkbox } from '@/components/ui/checkbox';
import { IInterviewRounds } from '@/types/applications';

interface AddEditFeedbackProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  feedback: z.string().optional(),
  rating: z.number().min(1, { message: 'Rating is required' }),
  markDone: z.boolean().default(false),
});

type FeedbackFormValues = z.infer<typeof Schema>;

const AddEditFeedback: React.FC<AddEditFeedbackProps> = ({ dialogKey, refetch }) => {
  const { data, dialogs, onDialogChange } = useDialogStore();
  const isEditTrue = Object.keys(data || {}).length > 0 ? true : false;
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();
  const { id } = useParams();
  const isMarkedDone = data?.markDone || false;

  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(Schema),
    defaultValues: {
      feedback: '',
      rating: 0,
      markDone: false,
    },
  });

  const onSubmit: SubmitHandler<FeedbackFormValues> = async (value) => {
    const payload = {
      ...value,
      status: 'completed',
    };
    const cleanedPayload = removeEmptyKeysValues(payload);

    try {
      if (!hasPermission('applications', 'giveFeedbackOfRound')) {
        return;
      }
      setLoading(true);
      const applicationId = id as string;

      if (isEditTrue && data?.id) {
        await update<IInterviewRounds, IInterviewRounds>(
          'applications',
          `${applicationId}/giveFeedback/${data.id}`,
          cleanedPayload as IInterviewRounds,
        );
      }

      if (refetch) refetch();
      onDialogChange(dialogKey, false, {});
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEditTrue && data) {
      form.reset({
        feedback: data.feedback ?? '',
        rating: data.rating ?? 0,
        markDone: data.markDone ?? false,
      });
    } else {
      form.reset({
        feedback: '',
        rating: 0,
        markDone: false,
      });
    }
  }, [dialogs[dialogKey]]);

  return (
    <CustomDialog
      title={'Feedback'}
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

            <Controller
              name="markDone"
              control={form.control}
              render={({ field }) => (
                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox
                    id="markDone"
                    checked={field.value}
                    onCheckedChange={(checked) => field.onChange(checked)}
                    disabled={isMarkedDone}
                  />
                  <label htmlFor="markDone" className={`text-sm font-medium ${isMarkedDone ? 'text-gray-400' : ''}`}>
                    Mark Done
                  </label>
                </div>
              )}
            />
          </div>

          <div className="flex items-center justify-center mt-4">
            {!isMarkedDone && (
              <LoadingButton
                isLoading={isLoading}
                className="bg-primary py-3 px-12 text-white font-bold rounded hover:bg-primary"
              >
                Save
              </LoadingButton>
            )}
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default AddEditFeedback;
