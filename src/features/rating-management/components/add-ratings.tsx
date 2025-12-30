import LoadingButton from '@/components/common/loading-button';
import SelectField from '@/components/form/select-field';
import MultiSelectTags from '@/components/form/tags-input/select-tag';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { ServerPageModel } from '@/http/contracts';
import { create, get, search } from '@/http/generic-api';
import {
  useAuthStore,
  useDepartmentsStore,
  useDesignationOptionsStore,
  useDialogStore,
  useLoadingStore,
  useRatingFactorsStore,
  useValuesStore,
} from '@/stores';
import { useUserPermissionsStore } from '@/stores/user-permissions';
import { IDepartment } from '@/types/department';
import { IDesignation } from '@/types/designation';
import { IRatingFactor } from '@/types/rating-factor';
import { IAddRatings, IRatings } from '@/types/rating-management';
import { IValue } from '@/types/value';
import cn from '@/utils/cn';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';

interface AddRatingsProps {
  dialogKey: string;
  fetchAgain: () => void;
}

const Schema = z.object({
  departmentId: z.string(),
  designationId: z.string(),
  ratingFactorId: z.array(z.string()),
  ratingValues: z.array(z.string()),
});

export type RatingsDetailsInput = z.TypeOf<typeof Schema>;

const AddRatings: React.FC<AddRatingsProps> = ({ dialogKey, fetchAgain }) => {
  const user = useAuthStore((s) => s.user);
  const [loading] = useState<boolean>(false);
  const { dialogs, onDialogChange } = useDialogStore();
  const { setRequestLoading } = useLoadingStore();
  const { entities: factors, filters, setEntities } = useRatingFactorsStore();
  const { entities: values, setEntities: setValues } = useValuesStore();
  const { entities: designation, setEntities: setDesignation } = useDesignationOptionsStore();
  const { entities: department, setEntities: setDepartment } = useDepartmentsStore();
  const [isLoading, setLoading] = useState(false);
  const { hasPermission } = useUserPermissionsStore();

  const factorsOptions = factors.map((item) => ({ value: item?.id, label: item?.name }));
  const valuesOptions = values.map((item) => ({
    value: item?.id?.toString() ?? '',
    label: item?.ratingName ?? 'Unnamed Rating Value',
  }));
  const depOptions = department?.map((item) => ({ value: item?.id, label: item?.name }));
  const desOption = designation?.map((item) => ({ value: item.id, label: item?.name }));

  const form = useForm({
    resolver: zodResolver(Schema),
    defaultValues: {
      departmentId: '',
      designationId: '',
      ratingFactorId: [],
      ratingValues: [],
    },
  });

  const fetchDepartment = async () => {
    try {
       if (!hasPermission('departments', 'search')) {
        return;
      }
      setLoading(true);
      setRequestLoading(false);
      const response = await search<IDepartment>('departments', {
        serverPaging: false,
        query: { ...filters },
      });
      if (response) {
        setDepartment(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);  
    }
  };

  const fetchFactors = async () => {
    try {
       if (!hasPermission('departmentRatingFactors', 'getFactors')) {
        return;
      }
      setLoading(true);
      const response = await search<IRatingFactor>('departmentRatingFactors/get/factors', {
        serverPaging: false,
        query: { designationId: form.watch('designationId'), ...filters },
      });
      setLoading(false);
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    }
  };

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

  const fetchDesignation = async () => {
    try {
        if (!hasPermission('designations', 'get')) {
        return;
      }
      setLoading(true);
      const response = await get<ServerPageModel<IDesignation>>('designations', {
        serverPageInput: {
          serverPaging: false,
          query: { departmentId: form.watch('departmentId') },
        },
      });
      if (response) {
        setDesignation(response);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setLoading(false);
    }
  };

 const onSubmit: SubmitHandler<RatingsDetailsInput> = async (values) => {
  const payload = {
    departmentId: values.departmentId,
    designationId: values.designationId,
    ratingFactorIds: [...values.ratingFactorId],
    ratingValueIds: [...values.ratingValues],
    organization: user?.organization?.id as string,
  };

  try {
    if (!hasPermission('departmentRatingFactors', 'create')) {
        return;
      }
    setLoading(true);
    const r = await create<IAddRatings, IRatings>('departmentRatingFactors', payload);
    if (r) {
      onDialogChange(dialogKey, false);
      form.reset();
      fetchAgain();
    }
  } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
  } finally {
    setLoading(false);
  }
};

  const departmentId = form.watch('departmentId');

  useEffect(() => {
    fetchDepartment();
  }, []);

  useEffect(() => {
    if (departmentId) {
      fetchDesignation();
      fetchValues();
    }
  }, [departmentId]);

  const designationId = form.watch('designationId');

  useEffect(() => {
    if (designationId) {
      fetchFactors();
    }
  }, [designationId]);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);

  return (
    <Dialog open={dialogs[dialogKey]} onOpenChange={(value) => onDialogChange(dialogKey, value)} modal>
      <DialogContent
        className="max-w-[350px] md:max-w-[500px] rounded-md"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <h2 className="text-base font-semibold text-[#36393c] mb-8">Add Rating</h2>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col justify-between" noValidate>
            <div className="space-y-4">
              <div className=" w-full">
                <SelectField
                  isMandatory={true}
                  name="departmentId"
                  control={form.control}
                  options={depOptions}
                  placeholder="Department"
                />
              </div>
              <div className="w-full">
                {loading ? (
                  <LoadingSkeleton />
                ) : (
                  <SelectField
                    isMandatory={true}
                    name="designationId"
                    disabled={!form.watch('departmentId')}
                    control={form.control}
                    options={desOption}
                    placeholder="Designation"
                  />
                )}
              </div>
              <div className="w-full">
                <MultiSelectTags
                  disabled={!form.watch('departmentId')}
                  name="ratingFactorId"
                  control={form.control} 
                  items={factorsOptions}
                  placeholder="Rating Factor"
                />
              </div>
              <div className="w-full">
                <MultiSelectTags
                  name="ratingValues"
                  disabled={!form.watch('departmentId')}
                  control={form.control}
                  items={valuesOptions}
                  placeholder="Rating Value"
                />
              </div>
            </div>
            <div className=" flex justify-center ml-1 gap-3 mt-4">
              <LoadingButton
                className="bg-primary py-2 px-8 text-white font-bold rounded hover:bg-primary"
                isLoading={isLoading}
              >
                Save
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddRatings;

export function LoadingSkeleton({ className }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('animate-pulse rounded-md bg-gray-500/10 w-full h-10', className)} />;
}
