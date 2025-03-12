import CustomDialog from '@/components/common/dialog';
import LoadingButton from '@/components/common/loading-button';
import { Typography } from '@/components/common/typography';
import FormTextArea from '@/components/form/form-text-area';
import SelectField from '@/components/form/select-field';
import TextField from '@/components/form/text-field';
import { Form } from '@/components/ui/form';
import { create, search } from '@/http/generic-api';
import { useDialogStore, usePoliciesCategoryStore } from '@/stores';
import { IPolicies } from '@/types/leaves';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';

interface AddPolicyProps {
  dialogKey: string;
  refetch?: () => void;
}

const Schema = z.object({
  text: z.string(),
  policyCategoryId: z.string(),
  link: z.string(),  
});

export type PolicyDetailsInput = z.TypeOf<typeof Schema>;

const AddPolicy: React.FC<AddPolicyProps> = ({ dialogKey, refetch }) => {
  const { entities: policiesCategory, setEntities, filters } = usePoliciesCategoryStore();
  const { dialogs, onDialogChange } = useDialogStore();
  const [loading, setLoading] = useState(false);

  const form = useForm<PolicyDetailsInput>({
    resolver: zodResolver(Schema),
    defaultValues: {
      text: '',
      policyCategoryId: '',
      link: '',
    },
  });

  const categoryOptions = policiesCategory.map((item) => ({
    value: item?.id,
    label: item?.name,
  }));

  const fetchPolicyCategory = async () => {
    try {
      setLoading(true);
      const response = await search<IPolicies>('policyCategories', {
        serverPaging: false,
        query: { ...filters },
      });
      if (response) {
        setEntities(response);
      }
    } catch (error) {
      console.error('Error', error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit: SubmitHandler<PolicyDetailsInput> = async (values) => {
    try {
      setLoading(true);
      await create<IPolicies, IPolicies>('policies', values);
      onDialogChange(dialogKey, false);
      if (refetch) refetch();
    } catch (error) {
      console.error('Error adding policy:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicyCategory();
  }, []);

  useEffect(() => {
    return () => form.reset();
  }, [dialogs[dialogKey]]);


  return (
    <CustomDialog dialogKey={dialogKey} className='max-w-[500px]' title="New Policy">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div>
              <Typography variant='table' className="mb-8">Add new policy details below</Typography>
              <div className="my-6">
                <SelectField
                  name="policyCategoryId"
                  control={form.control}
                  options={categoryOptions}
                  placeholder="Select policy type..."
                />
              </div>
              <div className="mb-6">
                <FormTextArea rows={3} name="text" control={form.control} placeholder="Enter policy details..." />
              </div>
              <div className="mb-10">
                <TextField name="link" control={form.control} placeholder="Enter policy link..." />
              </div>
              <div className=" flex justify-center ml-1 gap-3 mt-4">
                <LoadingButton
                  isLoading={loading}
                  className="bg-orange-400 py-2 px-8 text-white font-bold rounded hover:bg-orange-400"
                >
                  Save
                </LoadingButton>
              </div>
            </div>
          </form>
        </Form>
      </CustomDialog>
  );
};

export default AddPolicy;
