import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import { Form } from '@/components/ui/form';
import { search, update } from '@/http/generic-api';
import { useDialogStore, useRatingFactorsStore, useValuesStore } from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IValue } from '@/types/value';
import { IEditRating, IRatings } from '@/types/rating-management';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface EditRatingsProps {
  dialogKey: string;
  fetchAgain?: () => void;
}

const Schema = z.object({
  ratingValues: z.array(z.string()),
});

export type RatingsDetailsInput = z.TypeOf<typeof Schema>;

const EditRatings: React.FC<EditRatingsProps> = ({ dialogKey, fetchAgain }) => {
  const { onDialogChange, data } = useDialogStore();
  const { filters } = useRatingFactorsStore();
  const { entities: values, setEntities: setValues } = useValuesStore();
  const valuesOptions = values.map((item) => ({
    value: item?.id?.toString() ?? '',
    label: item?.ratingName ?? 'Unnamed Rating Value',
  }));
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      ratingValues: data?.ratingFactor?.ratingValueIds || [],
    },
  });

  const fetchValues = async () => {
    try {
      if (!hasPermission('ratingValues', 'search')) {
        return;
      }
      setLoading(true)
      const response = await search<IValue>('ratingValues', {
        query: { ...filters },
      });
      setLoading(false)
      if (response) {
        setValues(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

  const onSubmit: SubmitHandler<RatingsDetailsInput> = async (values) => {
    const payload = {
      ratingFactor: {
        ratingFactorId: data?.ratingFactor?.factor?.id,
        ratingValueIds: values.ratingValues,
      },
    };

    const id = data?.id;

    try {
      if (!hasPermission('departmentRatingFactors', 'update')) {
        return;
      }
      setLoading(true);
      await update<IEditRating, IRatings>('departmentRatingFactors', id, payload);
      onDialogChange(dialogKey, false);
      if (fetchAgain) fetchAgain();
      form.reset();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchValues();
  }, []);

  useEffect(() => {
    if (data?.ratingFactor) {
      form.setValue(
        'ratingValues',
        data.ratingFactor.ratingValues.map((item: any) => item?.id),
      );
    }
  }, [data]);

  return (
    <CustomDialog dialogKey={dialogKey} className="max-w-[350px] md:max-w-[500px] rounded-md" title="Edit Value">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
          <div className="w-full mt-8">
            <MultiSelectTags
              name="ratingValues"
              control={form.control}
              items={valuesOptions}
              placeholder="Rating Value"
            />
          </div>
          <div className=" flex justify-center ml-1 gap-3 mt-4">
            <LoadingButton className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary" isLoading={isLoading}>
              Save
            </LoadingButton>
          </div>
        </form>
      </Form>
    </CustomDialog>
  );
};

export default EditRatings;
